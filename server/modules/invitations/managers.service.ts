import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, IsNull, MoreThan, Repository } from "typeorm";
import { Inject } from "@nestjs/common";
import { randomBytes } from "crypto";
import { Invitation } from "./entities/invitation.entity";
import { ChurchAdmin } from "../churches/entities/church-admin.entity";
import { User } from "../users/entities/user.entity";

const INVITE_DAYS = 7;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * 교회 어드민 "관리자" 메뉴: 초대 링크 만들기 → (카톡 전달) → Google 로그인 후 수락하면 자동으로 편집자 권한.
 * 소유자 1명 + 편집자. 슈퍼어드민 화면을 거치지 않습니다. 근거: 2차 결정 Q8, 3차 결정 5-5
 */
@Injectable()
export class ManagersService {
  constructor(
    @InjectRepository(Invitation) private readonly invitationRepo: Repository<Invitation>,
    @InjectRepository(ChurchAdmin) private readonly churchAdminRepo: Repository<ChurchAdmin>,
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    @Inject(DataSource) private readonly dataSource: DataSource,
  ) {}

  /** 로그인한 사용자가 관리하는 교회와 그 안에서의 권한. 슈퍼어드민은 첫 번째 교회를 소유자 권한으로 봅니다. */
  async context(user: User): Promise<{ churchId: number; role: "owner" | "editor" }> {
    const link = await this.churchAdminRepo.findOne({ where: { userId: user.id }, order: { id: "ASC" } });
    if (user.role === "super_admin") {
      return { churchId: link?.churchId ?? 1, role: "owner" };
    }
    if (!link) throw new ForbiddenException("관리하는 교회가 없습니다");
    return { churchId: link.churchId, role: link.role };
  }

  private async requireOwner(user: User) {
    const ctx = await this.context(user);
    if (ctx.role !== "owner") throw new ForbiddenException("소유자만 할 수 있습니다");
    return ctx;
  }

  async overview(user: User) {
    const ctx = await this.context(user);
    const admins = await this.dataSource.query(
      `SELECT ca.id, ca.userId, ca.role, ca.createdAt, u.name, u.email, u.lastSignedIn
         FROM church_admins ca JOIN users u ON u.id = ca.userId
        WHERE ca.churchId = ?
        ORDER BY ca.role = 'owner' DESC, ca.id ASC`,
      [ctx.churchId],
    );
    const invites =
      ctx.role === "owner"
        ? await this.invitationRepo.find({
            where: { churchId: ctx.churchId, usedAt: IsNull(), expiresAt: MoreThan(new Date()) },
            order: { createdAt: "DESC" },
          })
        : [];
    return {
      churchId: ctx.churchId,
      myRole: ctx.role,
      myUserId: user.id,
      admins,
      invites: invites.map((i) => ({
        id: i.id,
        email: i.email,
        expiresAt: i.expiresAt,
        createdAt: i.createdAt,
        invitePath: `/admin/invite?token=${i.token}`,
      })),
    };
  }

  async createInvite(user: User, rawEmail: string) {
    const ctx = await this.requireOwner(user);
    const email = String(rawEmail ?? "").trim().toLowerCase();
    if (!EMAIL_PATTERN.test(email)) throw new BadRequestException("이메일을 확인해 주세요");

    const already = await this.dataSource.query(
      `SELECT ca.id FROM church_admins ca JOIN users u ON u.id = ca.userId WHERE ca.churchId = ? AND LOWER(u.email) = ?`,
      [ctx.churchId, email],
    );
    if (already.length) throw new BadRequestException("이미 관리자로 등록된 이메일입니다");

    // 같은 이메일의 대기 중 초대는 새 링크로 바꿉니다
    await this.invitationRepo.delete({ churchId: ctx.churchId, email, usedAt: IsNull() });
    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + INVITE_DAYS * 24 * 60 * 60 * 1000);
    const inv = await this.invitationRepo.save(
      this.invitationRepo.create({ churchId: ctx.churchId, email, token, expiresAt, usedAt: null }),
    );
    return { id: inv.id, email, expiresAt, invitePath: `/admin/invite?token=${token}` };
  }

  async cancelInvite(user: User, id: number) {
    const ctx = await this.requireOwner(user);
    await this.invitationRepo.delete({ id, churchId: ctx.churchId, usedAt: IsNull() });
    return { success: true };
  }

  /** 편집자 내보내기. 다른 교회 관리 권한도 없으면 일반 사용자로 돌립니다(어드민 접근 즉시 차단). */
  async removeAdmin(user: User, churchAdminId: number) {
    const ctx = await this.requireOwner(user);
    const row = await this.churchAdminRepo.findOne({ where: { id: churchAdminId, churchId: ctx.churchId } });
    if (!row) throw new NotFoundException("관리자를 찾을 수 없습니다");
    if (row.role === "owner") throw new BadRequestException("소유자는 내보낼 수 없습니다. 먼저 소유자를 넘겨 주세요");
    if (row.userId === user.id) throw new BadRequestException("자기 자신은 내보낼 수 없습니다");
    await this.churchAdminRepo.delete(row.id);
    const remaining = await this.churchAdminRepo.count({ where: { userId: row.userId } });
    if (remaining === 0) {
      await this.userRepo.update({ id: row.userId, role: "church_admin" as any }, { role: "user" as any });
    }
    return { success: true };
  }

  /** 소유자 넘기기: 대상은 소유자, 기존 소유자는 편집자가 됩니다. */
  async transferOwner(user: User, churchAdminId: number) {
    const ctx = await this.requireOwner(user);
    const target = await this.churchAdminRepo.findOne({ where: { id: churchAdminId, churchId: ctx.churchId } });
    if (!target) throw new NotFoundException("관리자를 찾을 수 없습니다");
    if (target.role === "owner") return { success: true };
    await this.dataSource.transaction(async (em) => {
      await em.update(ChurchAdmin, { churchId: ctx.churchId, role: "owner" }, { role: "editor" });
      await em.update(ChurchAdmin, { id: target.id }, { role: "owner" });
    });
    return { success: true };
  }
}
