"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const node_crypto_1 = require("node:crypto");
const auth_service_1 = require("./auth.service");
const auth_dto_1 = require("./dto/auth.dto");
const login_dto_1 = require("./dto/login.dto");
const passport_1 = require("@nestjs/passport");
const update_profile_dto_1 = require("./dto/update-profile.dto");
const r2_service_1 = require("../r2/r2.service");
const platform_express_1 = require("@nestjs/platform-express");
let AuthController = class AuthController {
    authService;
    r2Service;
    constructor(authService, r2Service) {
        this.authService = authService;
        this.r2Service = r2Service;
    }
    googleLogin(res) {
        const clientId = process.env.GOOGLE_CLIENT_ID;
        const callbackUrl = process.env.GOOGLE_CALLBACK_URL;
        if (!clientId || !callbackUrl) {
            throw new common_1.UnauthorizedException('Google OAuth is not configured');
        }
        const state = (0, node_crypto_1.randomBytes)(32).toString('hex');
        res.cookie('google_oauth_state', state, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 10 * 60 * 1000,
        });
        const authorizationUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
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
    async googleCallback(code, state, req, res) {
        const savedState = req.cookies.google_oauth_state;
        if (!code || !this.statesMatch(savedState, state)) {
            throw new common_1.UnauthorizedException('Invalid Google OAuth state');
        }
        res.clearCookie('google_oauth_state');
        const callbackUrl = process.env.GOOGLE_CALLBACK_URL;
        const clientId = process.env.GOOGLE_CLIENT_ID;
        const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
        if (!callbackUrl || !clientId || !clientSecret) {
            throw new common_1.UnauthorizedException('Google OAuth is not configured');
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
            throw new common_1.UnauthorizedException('Google token exchange failed');
        const token = (await tokenResponse.json());
        if (!token.access_token)
            throw new common_1.UnauthorizedException('Google did not return an access token');
        const profileResponse = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
            headers: { Authorization: `Bearer ${token.access_token}` },
        });
        if (!profileResponse.ok)
            throw new common_1.UnauthorizedException('Unable to load Google profile');
        const profile = (await profileResponse.json());
        if (!profile.sub || !profile.email || profile.email_verified !== true) {
            throw new common_1.UnauthorizedException('Google account must have a verified email');
        }
        const result = await this.authService.loginWithGoogle({
            id: profile.sub,
            email: profile.email,
            name: profile.name,
        });
        this.setAuthCookies(res, result);
        return res.redirect(`${process.env.CLIENT_URL}/`);
    }
    async login(loginDto, res) {
        const result = await this.authService.login(loginDto);
        this.setAuthCookies(res, result);
        return {
            user: result.user,
        };
    }
    async getAllUsers() {
        return this.authService.getAllUsers();
    }
    async updateMe(req, dto) {
        return this.authService.updateMe(req.user.id, dto);
    }
    async refresh(req, res) {
        const refreshToken = req.cookies.refresh_token;
        const result = await this.authService.getNewTokens(refreshToken);
        this.setAuthCookies(res, result);
        return {
            user: result.user,
        };
    }
    async register(dto, res) {
        const result = await this.authService.register(dto);
        this.setAuthCookies(res, result);
        return {
            user: result.user,
        };
    }
    setAuthCookies(res, result) {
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
    statesMatch(savedState, receivedState) {
        if (typeof savedState !== 'string' || typeof receivedState !== 'string')
            return false;
        const saved = Buffer.from(savedState);
        const received = Buffer.from(receivedState);
        return saved.length === received.length && (0, node_crypto_1.timingSafeEqual)(saved, received);
    }
    logout(res) {
        res.clearCookie('access_token');
        res.clearCookie('refresh_token');
        return {
            message: 'Logged out',
        };
    }
    async getMe(req) {
        return this.authService.getMeData(req.user.id);
    }
    async uploadPaymentQr(file, req) {
        if (!req.user) {
            throw new common_1.BadRequestException('Пользователь не авторизован');
        }
        if (!file) {
            throw new common_1.BadRequestException('QR-код не загружен');
        }
        if (!file.mimetype.startsWith('image/')) {
            throw new common_1.BadRequestException('QR-код должен быть изображением');
        }
        const user = req.user;
        const qrCodeUrl = await this.r2Service.uploadImage(file);
        return this.authService.updatePaymentQr(user.id, qrCodeUrl);
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, common_1.Get)('google'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "googleLogin", null);
__decorate([
    (0, common_1.Get)('google/callback'),
    __param(0, (0, common_1.Query)('code')),
    __param(1, (0, common_1.Query)('state')),
    __param(2, (0, common_1.Req)()),
    __param(3, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "googleCallback", null);
__decorate([
    (0, common_1.UsePipes)(new common_1.ValidationPipe()),
    (0, common_1.HttpCode)(200),
    (0, common_1.Post)('login'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [login_dto_1.LoginDto, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    (0, common_1.Get)("/all-users"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "getAllUsers", null);
__decorate([
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)("jwt")),
    (0, common_1.Patch)("/me"),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, update_profile_dto_1.UpdateProfileDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "updateMe", null);
__decorate([
    (0, common_1.UsePipes)(new common_1.ValidationPipe()),
    (0, common_1.HttpCode)(200),
    (0, common_1.Post)('refresh'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "refresh", null);
__decorate([
    (0, common_1.UsePipes)(new common_1.ValidationPipe()),
    (0, common_1.HttpCode)(200),
    (0, common_1.Post)('register'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [auth_dto_1.AuthDto, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "register", null);
__decorate([
    (0, common_1.Post)('logout'),
    __param(0, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AuthController.prototype, "logout", null);
__decorate([
    (0, common_1.Get)('me'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "getMe", null);
__decorate([
    (0, common_1.Post)('payment-qr'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "uploadPaymentQr", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)('auth'),
    __metadata("design:paramtypes", [auth_service_1.AuthService, r2_service_1.R2Service])
], AuthController);
//# sourceMappingURL=auth.controller.js.map