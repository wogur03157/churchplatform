import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { randomBytes } from "crypto";
import { Invitation } from "./entities/invitation.entity";
import { ChurchAdmin } from "../churches/entities/church-admin.entity";
import { User } from "../users/entities/user.entity";

@Injectable()
export class InvitationsService {
  constructor(
    @InjectRepository(Invitation)
    private readonly invitationRepo: Repository<Invitation>,
    @InjectRepository(ChurchAdmin)
    private readonly churchAdminRepo: Repository<ChurchAdmin>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async createInvite(churchId: number, email: string): Promise<{ token: string; inviteUrl: string }> {
    const token = randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await this.invitationRepo.save({ churchId, email, token, expiresAt, usedAt: null });
    const inviteUrl = `/admin/invite?token=${token}`;
    // TODO: 실제 이메일 발송 (현재는 콘솔 로그)
    console.log(`[Invitations] 초대 메일 → ${email} : ${inviteUrl}`);
    return { token, inviteUrl };
  }

  async findByToken(token: string) {
    const inv = await this.invitationRepo.findOne({ where: { token } });
    if (!inv) return null;
    const [church] = await this.invitationRepo.manager.query("SELECT name FROM churches WHERE id = ?", [inv.churchId]);
    return {
      valid: !inv.usedAt && new Date() < inv.expiresAt,
      email: inv.email,
      churchId: inv.churchId,
      churchName: church?.name ?? null,
      expiresAt: inv.expiresAt,
      used: !!inv.usedAt,
    };
  }

  /**
   * 초대 수락: 로그인한 Google 계정 이메일이 초대 이메일과 같아야 합니다.
   * 수락하면 그 교회의 편집자로 등록되고, 일반 사용자면 church_admin으로 올라갑니다.
   */
  async accept(token: string, user: User): Promise<{ success: boolean; message?: string }> {
    const inv = await this.invitationRepo.findOne({ where: { token } });
    if (!inv) return { success: false, message: "유효하지 않은 초대입니다" };
    if (inv.usedAt) return { success: false, message: "이미 사용된 초대입니다" };
    if (new Date() > inv.expiresAt) return { success: false, message: "만료된 초대입니다" };
    if ((user.email ?? "").toLowerCase() !== inv.email.toLowerCase()) {
      return {
        success: false,
        message: `초대받은 이메일(${inv.email})로 로그인해 주세요. 지금 로그인한 계정: ${user.email ?? "알 수 없음"}`,
      };
    }

    const existing = await this.churchAdminRepo.findOne({ where: { churchId: inv.churchId, userId: user.id } });
    if (!existing) {
      await this.churchAdminRepo.save(this.churchAdminRepo.create({ churchId: inv.churchId, userId: user.id, role: "editor" }));
    }
    if (user.role === "user") {
      await this.userRepo.update({ id: user.id }, { role: "church_admin" as any });
    }
    await this.invitationRepo.update({ id: inv.id }, { usedAt: new Date() });
    return { success: true };
  }
}
