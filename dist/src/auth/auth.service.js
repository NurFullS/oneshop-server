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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const argon2_1 = require("argon2");
const jwt_1 = require("@nestjs/jwt");
const client_1 = require("@prisma/client");
const node_crypto_1 = require("node:crypto");
let AuthService = class AuthService {
    prisma;
    jwt;
    constructor(prisma, jwt) {
        this.prisma = prisma;
        this.jwt = jwt;
    }
    async login(loginDto) {
        const user = await this.validateUser(loginDto);
        const tokens = await this.issueTokens(Number(user.id));
        return { user: this.returnUserFields(user), ...tokens };
    }
    async getAllUsers() {
        return this.prisma.users.findMany();
    }
    async updateMe(userId, dto) {
        const user = await this.prisma.users.findUnique({
            where: {
                id: userId,
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (dto.email && dto.email !== user.email) {
            const emailExists = await this.prisma.users.findUnique({
                where: {
                    email: dto.email,
                },
            });
            if (emailExists) {
                throw new common_1.BadRequestException('User with this email already exists');
            }
        }
        const updatedUser = await this.prisma.users.update({
            where: {
                id: userId,
            },
            data: {
                ...(dto.username !== undefined && {
                    username: dto.username,
                }),
                ...(dto.email !== undefined && {
                    email: dto.email,
                }),
                ...(dto.phone !== undefined && {
                    phone: dto.phone,
                }),
            },
        });
        return this.returnUserFields(updatedUser);
    }
    async getNewTokens(refreshToken) {
        try {
            const result = await this.jwt.verifyAsync(refreshToken);
            if (!result?.id) {
                throw new common_1.UnauthorizedException('Invalid refresh token');
            }
            const user = await this.prisma.users.findUnique({
                where: {
                    id: Number(result.id),
                },
            });
            if (!user) {
                throw new common_1.UnauthorizedException('User not found');
            }
            const tokens = await this.issueTokens(user.id);
            return {
                user: this.returnUserFields(user),
                ...tokens,
            };
        }
        catch {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
    }
    async register(dto) {
        const oldUser = await this.prisma.users.findUnique({
            where: {
                email: dto.email,
            },
        });
        if (oldUser)
            throw new common_1.BadRequestException('User alreadt exists');
        const user = await this.prisma.users.create({
            data: {
                email: dto.email,
                username: dto.username,
                phone: dto.phone,
                password: await (0, argon2_1.hash)(dto.password),
            },
        });
        const tokens = await this.issueTokens(Number(user.id));
        return { user: this.returnUserFields(user), ...tokens };
    }
    async updatePaymentQr(userId, qrCodeUrl) {
        const user = await this.prisma.users.findUnique({
            where: {
                id: userId,
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('Пользователь не найден');
        }
        return this.prisma.users.update({
            where: {
                id: userId,
            },
            data: {
                paymentQrUrl: qrCodeUrl,
            },
            select: {
                id: true,
                email: true,
                username: true,
                phone: true,
                paymentQrUrl: true,
            },
        });
    }
    async loginWithGoogle(profile) {
        const accounts = await this.prisma.$queryRaw(client_1.Prisma.sql `SELECT "userId" FROM "OAuthAccount" WHERE "provider" = 'google' AND "providerId" = ${profile.id} LIMIT 1`);
        let user = accounts[0]
            ? await this.prisma.users.findUnique({
                where: { id: accounts[0].userId },
            })
            : null;
        if (!user) {
            user = await this.prisma.users.findUnique({
                where: { email: profile.email },
            });
            if (!user) {
                user = await this.prisma.users.create({
                    data: {
                        email: profile.email,
                        username: profile.name,
                        password: await (0, argon2_1.hash)((0, node_crypto_1.randomBytes)(32).toString('hex')),
                        phone: null,
                    },
                });
            }
            await this.prisma.$executeRaw(client_1.Prisma.sql `INSERT INTO "OAuthAccount" ("provider", "providerId", "userId", "createdAt") VALUES ('google', ${profile.id}, ${user.id}, NOW())`);
        }
        const tokens = await this.issueTokens(Number(user?.id));
        return { user: this.returnUserFields(user), ...tokens };
    }
    async getMeData(userId) {
        const user = await this.prisma.users.findUnique({
            where: {
                id: userId,
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return this.returnUserFields(user);
    }
    async issueTokens(userId) {
        const data = { id: userId };
        const accessToken = this.jwt.sign(data, {
            expiresIn: '1h',
        });
        const refreshToken = this.jwt.sign(data, {
            expiresIn: '7d',
        });
        return { accessToken, refreshToken };
    }
    returnUserFields(user) {
        return {
            id: user.id,
            email: user.email,
            username: user.username,
            phone: user.phone,
            paymentQrUrl: user.paymentQrUrl,
        };
    }
    async validateUser(loginDto) {
        const user = await this.prisma.users.findUnique({
            where: {
                email: loginDto.email,
            },
        });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        const isValid = await (0, argon2_1.verify)(user.password, loginDto.password);
        if (!isValid)
            throw new common_1.UnauthorizedException('Invalid password');
        return user;
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map