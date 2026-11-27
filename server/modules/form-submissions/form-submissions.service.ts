import { BadRequestException, Inject, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { FormTypesService } from "../form-fields/form-types.service";
import { FormSubmission } from "./entities/form-submission.entity";

const MAX_FIELDS = 40;
const MAX_VALUE_LENGTH = 5000;

@Injectable()
export class FormSubmissionsService {
  constructor(
    @InjectRepository(FormSubmission) private readonly repo: Repository<FormSubmission>,
    @Inject(FormTypesService) private readonly formTypes: FormTypesService,
  ) {}

  async findAll(formType?: string): Promise<FormSubmission[]> {
    const all = await this.repo.find({ order: { submittedAt: "DESC" } });
    if (!formType) return all;
    // new-member는 formType이 null인 기존 데이터도 포함
    if (formType === "new-member") {
      return all.filter((s) => !s.formType || s.formType === "new-member");
    }
    return all.filter((s) => s.formType === formType);
  }

  /** 사용 중인 폼 종류만 받고, 값은 문자열로 정리해서 저장합니다. */
  async create(data: { formType?: string; fieldData?: Record<string, unknown> }): Promise<FormSubmission> {
    const formType = String(data.formType ?? "new-member");
    const type = await this.formTypes.findByKey(formType);
    if (!type || type.status !== "active") {
      throw new BadRequestException("지금은 받을 수 없는 신청입니다");
    }
    const entries = Object.entries(data.fieldData ?? {}).slice(0, MAX_FIELDS);
    if (entries.length === 0) throw new BadRequestException("입력한 내용이 없습니다");
    const fieldData: Record<string, string> = {};
    for (const [key, value] of entries) {
      fieldData[String(key).slice(0, 100)] = String(value ?? "").slice(0, MAX_VALUE_LENGTH);
    }
    return this.repo.save(this.repo.create({ formType, fieldData }));
  }
}
