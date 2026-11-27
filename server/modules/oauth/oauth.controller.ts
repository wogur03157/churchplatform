import { Controller, Get, Inject, Query, Req, Res } from "@nestjs/common";
import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import type { Request, Response } from "express";
import { AuthService } from "../auth/auth.service";

const RETURN_TO_COOKIE = "oauth_return_to";

/** 로그인 후 돌아갈 주소. 같은 사이트 안의 경로만 허용합니다(외부 주소로 보내기 방지). */
function safeReturnTo(value: unknown): string | null {
  if (typeof value !== "string") return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  return value.slice(0, 500);
}

@Controller("oauth")
export class OAuthController {
  constructor(
    @Inject(AuthService)
    private readonly authService: AuthService
  ) {}

  @Get("google")
  googleLogin(@Req() req: Request, @Res() res: Response, @Query("returnTo") returnTo?: string) {
    // 초대 링크처럼 로그인 후 원래 페이지로 돌아와야 하는 경우 (예: /admin/invite?token=...)
    const target = safeReturnTo(returnTo);
    if (target) {
      res.cookie(RETURN_TO_COOKIE, target, {
        ...this.authService.getSessionCookieOptions(req),
        maxAge: 10 * 60 * 1000,
      });
    }

    const callbackUrl =
      process.env.OAUTH_CALLBACK_URL ??
      `${req.protocol}://${req.headers.host}/api/oauth/callback`;

    const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    url.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID ?? "");
    url.searchParams.set("redirect_uri", callbackUrl);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", "openid email profile");
    url.searchParams.set("access_type", "online");

    res.redirect(302, url.toString());
  }

  @Get("callback")
  async callback(
    @Query("code") code: string,
    @Req() req: Request,
    @Res() res: Response
  ) {
    if (!code) {
      res.status(400).json({ error: "code is required" });
      return;
    }

    try {
      const tokenResponse = await this.authService.exchangeCodeForToken(code);
      const userInfo = await this.authService.getUserInfo(
        tokenResponse.accessToken
      );

      if (!userInfo.openId) {
        res.status(400).json({ error: "openId missing from user info" });
        return;
      }

      await this.authService.upsertUser({
        openId: userInfo.openId,
        name: userInfo.name || null,
        email: userInfo.email ?? null,
        loginMethod: userInfo.loginMethod ?? null,
        lastSignedIn: new Date(),
      });

      const sessionToken = await this.authService.createSessionToken(
        userInfo.openId,
        userInfo.name || ""
      );

      const cookieOptions = this.authService.getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, {
        ...cookieOptions,
        maxAge: ONE_YEAR_MS,
      });

      const cookieHeader = req.headers.cookie ?? "";
      const match = cookieHeader.match(new RegExp(`(?:^|; )${RETURN_TO_COOKIE}=([^;]*)`));
      const returnTo = match ? safeReturnTo(decodeURIComponent(match[1])) : null;
      res.clearCookie(RETURN_TO_COOKIE, { ...cookieOptions, maxAge: -1 });
      res.redirect(302, returnTo ?? "/");
    } catch (error) {
      console.error("[OAuth] Callback failed", error);
      res.status(500).json({ error: "OAuth callback failed" });
    }
  }
}
