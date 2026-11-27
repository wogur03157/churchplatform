import { CanActivate, ExecutionContext, Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { UNAUTHED_ERR_MSG } from "@shared/const";
import { AuthService } from "../auth.service";

/** 로그인만 확인합니다(역할 무관). 초대 수락처럼 아직 관리자가 아닌 사용자가 쓰는 API용. */
@Injectable()
export class LoginGuard implements CanActivate {
  constructor(@Inject(AuthService) private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = await this.authService.authenticateRequest(request);
    if (!user) throw new UnauthorizedException(UNAUTHED_ERR_MSG);
    request.user = user;
    return true;
  }
}
