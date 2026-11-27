import { BadRequestException, Injectable, NotFoundException, OnModuleInit } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { FormType } from "./entities/form-type.entity";
import { FormField } from "./entities/form-field.entity";

/** 코드에서 쓰는 폼 종류. 없으면 서버 시작 때 만듭니다(이름은 어드민에서 바꿀 수 있음). */
const SYSTEM_FORM_TYPES: Array<Pick<FormType, "key" | "name" | "kind" | "displayOrder"> & { description: string }> = [
  { key: "new-member", name: "문의 신청", kind: "fields", displayOrder: 10, description: "새가족 페이지 문의 신청" },
  { key: "prayer", name: "기도 요청", kind: "prayer", displayOrder: 20, description: "플로팅 버튼 '고민이 있나요?' 기도의 집" },
  { key: "consultation", name: "온라인 상담", kind: "fields", displayOrder: 30, description: "가나안 온라인 상담 (보관 페이지)" },
  { key: "registration", name: "온라인 등록", kind: "fields", displayOrder: 40, description: "가나안 온라인 등록 (보관 페이지)" },
];

const KEY_PATTERN = /^[a-z0-9][a-z0-9-]{1,48}$/;

@Injectable()
export class FormTypesService implements OnModuleInit {
  constructor(
    @InjectRepository(FormType) private readonly repo: Repository<FormType>,
    @InjectRepository(FormField) private readonly fieldRepo: Repository<FormField>,
  ) {}

  async onModuleInit() {
    for (const seed of SYSTEM_FORM_TYPES) {
      const existing = await this.repo.findOne({ where: { key: seed.key } });
      if (!existing) {
        await this.repo.save(this.repo.create({ ...seed, isSystem: 1, status: "active", churchId: null }));
      }
    }
  }

  findAll(activeOnly = false) {
    return this.repo.find({
      where: activeOnly ? { status: "active" } : {},
      order: { displayOrder: "ASC", id: "ASC" },
    });
  }

  async findByKey(key: string) {
    return this.repo.findOne({ where: { key } });
  }

  async create(data: { key?: string; name?: string; description?: string | null }) {
    const key = (data.key ?? "").trim();
    const name = (data.name ?? "").trim();
    if (!KEY_PATTERN.test(key)) {
      throw new BadRequestException("폼 키는 영문 소문자·숫자·하이픈 2~49자로 입력해 주세요");
    }
    if (!name) throw new BadRequestException("폼 이름을 입력해 주세요");
    if (await this.repo.findOne({ where: { key } })) {
      throw new BadRequestException("이미 있는 폼 키입니다");
    }
    const last = await this.repo.find({ order: { displayOrder: "DESC" }, take: 1 });
    return this.repo.save(
      this.repo.create({
        key,
        name,
        description: data.description ?? null,
        kind: "fields",
        isSystem: 0,
        status: "active",
        displayOrder: (last[0]?.displayOrder ?? 0) + 10,
        churchId: null,
      }),
    );
  }

  async update(id: number, data: Partial<Pick<FormType, "name" | "description" | "status" | "displayOrder">>) {
    const row = await this.repo.findOne({ where: { id } });
    if (!row) throw new NotFoundException("폼 종류를 찾을 수 없습니다");
    Object.assign(row, {
      ...(data.name !== undefined && { name: String(data.name).trim() || row.name }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.status !== undefined && { status: data.status === "inactive" ? "inactive" : "active" }),
      ...(data.displayOrder !== undefined && { displayOrder: Number(data.displayOrder) || 0 }),
    });
    return this.repo.save(row);
  }

  /** 직접 추가한 폼만 삭제. 항목은 같이 지우고, 신청 내역은 남깁니다(신청 내역에서는 키로 보임). */
  async remove(id: number) {
    const row = await this.repo.findOne({ where: { id } });
    if (!row) throw new NotFoundException("폼 종류를 찾을 수 없습니다");
    if (row.isSystem) throw new BadRequestException("기본 폼은 삭제할 수 없습니다. 사용 안 함으로 바꿔 주세요");
    await this.fieldRepo.delete({ formType: row.key });
    await this.repo.delete(id);
  }
}
