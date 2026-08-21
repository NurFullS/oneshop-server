import {
  Controller,
  Post,
  Body,
  UsePipes,
  ValidationPipe,
  HttpCode,
  Res,
  Req,
  Get,
  Query,
  UnauthorizedException,
  UseGuards,
  Patch,
  BadRequestException,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import type { Response } from 'express';
import type { Request } from 'express';
import { randomBytes, timingSafeEqual } from 'node:crypto';

import { AuthService } from './auth.service';
import { AuthDto } from './dto/auth.dto';
import { LoginDto } from './dto/login.dto';
import { AuthGuard } from '@nestjs/passport';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { R2Service } from '../r2/r2.service';
import { FileInterceptor } from '@nestjs/platform-express';

interface AuthenticatedRequest extends Request {
    user: {
        id: number;
    };
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService, private readonly r2Service: R2Service) {}

  @Get('google')
  googleLogin(@Res() res: Response) {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const callbackUrl = process.env.GOOGLE_CALLBACK_URL;
    if (!clientId || !callbackUrl) {
      throw new UnauthorizedException('Google OAuth is not configured');
    }


    const state = randomBytes(32).toString('hex');
    res.cookie('google_oauth_state', state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 10 * 60 * 1000,
    });

    const authorizationUrl = new URL(
      'https://accounts.google.com/o/oauth2/v2/auth',
    );
    authorizationUrl.search = new URLSearchParams({
      client_id: clientId,
      redirect_uri: callbackUrl,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      access_type: 'online',
      prompt: 'select_account',
    }).toString();

    return res.redirect(authorizationUrl.toString());
  }

  @Get('google/callback')
  async googleCallback(
    @Query('code') code: string,
    @Query('state') state: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const savedState = req.cookies.google_oauth_state;
    if (!code || !this.statesMatch(savedState, state)) {
      throw new UnauthorizedException('Invalid Google OAuth state');
    }
    res.clearCookie('google_oauth_state');

    const callbackUrl = process.env.GOOGLE_CALLBACK_URL;
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    if (!callbackUrl || !clientId || !clientSecret) {
      throw new UnauthorizedException('Google OAuth is not configured');
    }

    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: callbackUrl,
        grant_type: 'authorization_code',
      }),
    });
    if (!tokenResponse.ok)
      throw new UnauthorizedException('Google token exchange failed');

    const token = (await tokenResponse.json()) as { access_token?: string };
    if (!token.access_token)
      throw new UnauthorizedException('Google did not return an access token');

    const profileResponse = await fetch(
      'https://openidconnect.googleapis.com/v1/userinfo',
      {
        headers: { Authorization: `Bearer ${token.access_token}` },
      },
    );
    if (!profileResponse.ok)
      throw new UnauthorizedException('Unable to load Google profile');

    const profile = (await profileResponse.json()) as {
      sub?: string;
      email?: string;
      email_verified?: boolean;
      name?: string;
    };
    if (!profile.sub || !profile.email || profile.email_verified !== true) {
      throw new UnauthorizedException(
        'Google account must have a verified email',
      );
    }

    const result = await this.authService.loginWithGoogle({
      id: profile.sub,
      email: profile.email,
      name: profile.name,
    });
    this.setAuthCookies(res, result);
    return res.redirect(
    `${process.env.CLIENT_URL}/`,
  );
  }

  @UsePipes(new ValidationPipe())
  @HttpCode(200)
  @Post('login')
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(loginDto);

    this.setAuthCookies(res, result);

    return {
      user: result.user,
    };
  }

  @Get("/all-users")
  async getAllUsers() {
    return this.authService.getAllUsers();
  }

  @UseGuards(AuthGuard("jwt"))
  @Patch("/me")
  async updateMe(@Req() req, @Body() dto: UpdateProfileDto,) {
    return this.authService.updateMe(req.user.id, dto)
  }

  @UsePipes(new ValidationPipe())
  @HttpCode(200)
  @Post('refresh')
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = req.cookies.refresh_token;

    const result = await this.authService.getNewTokens(refreshToken);

    this.setAuthCookies(res, result);

    return {
      user: result.user,
    };
  }

  @UsePipes(new ValidationPipe())
  @HttpCode(200)
  @Post('register')
  async register(
    @Body() dto: AuthDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.register(dto);

    this.setAuthCookies(res, result);

    return {
      user: result.user,
    };
  }

  private setAuthCookies(
    res: Response,
    result: { accessToken: string; refreshToken: string },
  ) {
    const secure = process.env.NODE_ENV === 'production';
    res.cookie('access_token', result.accessToken, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      maxAge: 60 * 60 * 1000,
    });
    res.cookie('refresh_token', result.refreshToken, {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }

  private statesMatch(savedState: unknown, receivedState: unknown) {
    if (typeof savedState !== 'string' || typeof receivedState !== 'string')
      return false;
    const saved = Buffer.from(savedState);
    const received = Buffer.from(receivedState);
    return saved.length === received.length && timingSafeEqual(saved, received);
  }

  @Post('logout')
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('access_token');
    res.clearCookie('refresh_token');

    return {
      message: 'Logged out',
    };
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  async getMe(@Req() req: AuthenticatedRequest) {
    return this.authService.getMeData(req.user.id);
  }

  @Post('payment-qr')
  @UseGuards(AuthGuard('jwt'))
  @UseInterceptors(
    FileInterceptor('file'),
  )
  async uploadPaymentQr(
    @UploadedFile() file: Express.Multer.File,
    @Req() req: Request,
  ) {
    if (!req.user) {
      throw new BadRequestException(
        'Пользователь не авторизован',
      );
    }

    if (!file) {
      throw new BadRequestException(
        'QR-код не загружен',
      );
    }

    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestException(
        'QR-код должен быть изображением',
      );
    }

    const user = req.user as {
      id: number;
    };

    const qrCodeUrl =
      await this.r2Service.uploadImage(
        file,
      );

    return this.authService.updatePaymentQr(
      user.id,
      qrCodeUrl,
    );
  }
}
