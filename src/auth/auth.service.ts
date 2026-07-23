import { BadRequestException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { AuthDto } from './dto/auth.dto';
import { PrismaService } from '../prisma.service';
import { hash, verify } from 'argon2';
import { JwtService } from '@nestjs/jwt';
import { Prisma, Users } from '@prisma/client';
import { LoginDto } from './dto/login.dto';
import { randomBytes } from 'node:crypto';

@Injectable()
export class AuthService {

    constructor(private prisma: PrismaService, private jwt: JwtService) {}

    async login(loginDto: LoginDto) {
        const user = await this.validateUser(loginDto)

        const tokens = await this.issueTokens(Number(user!.id))

        return { user: this.returnUserFields(user!), ...tokens }
    }

    async getNewTokens(refreshToken: string) {
        const result = await this.jwt.verifyAsync(refreshToken)
        if (!result) throw new UnauthorizedException('Invalid refresh token')

        const user = await this.prisma.users.findUnique({
            where: {
                id: result.id,
            }
        })

      const tokens = await this.issueTokens(Number(user?.id))

        return { user: this.returnUserFields(user!), ...tokens }
    }

    async register(dto: AuthDto) {
        const oldUser = await this.prisma.users.findUnique({
            where: {
                email: dto.email
            }
        })

        if (oldUser) throw new BadRequestException("User alreadt exists")

        const user = await this.prisma.users.create({
            data: {
                email: dto.email,
                username: dto.username,
                phone: dto.phone,
                password: await hash(dto.password)
            }
        })

        const tokens = await this.issueTokens(Number(user.id))

        return { user: this.returnUserFields(user), ...tokens }
    }

    async loginWithGoogle(profile: {
        id: string;
        email: string;
        name?: string;
    }) {
        const accounts = await this.prisma.$queryRaw<{ userId: number }[]>(
            Prisma.sql`SELECT "userId" FROM "OAuthAccount" WHERE "provider" = 'google' AND "providerId" = ${profile.id} LIMIT 1`,
        );
        let user = accounts[0]
            ? await this.prisma.users.findUnique({ where: { id: accounts[0].userId } })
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
                        // OAuth-only users cannot sign in with a password until one is set.
                        password: await hash(randomBytes(32).toString('hex')),
                        phone: null,
                    },
                });
            }

            await this.prisma.$executeRaw(
                Prisma.sql`INSERT INTO "OAuthAccount" ("provider", "providerId", "userId", "createdAt") VALUES ('google', ${profile.id}, ${user.id}, NOW())`,
            );
        }

        const tokens = await this.issueTokens(Number(user?.id));
        return { user: this.returnUserFields(user), ...tokens };
    }

    private async issueTokens(userId: number | undefined) {
        const data = { id: userId }

        const accessToken = this.jwt.sign(data, {
            expiresIn: '1h'
        })
        const refreshToken = this.jwt.sign(data, {
            expiresIn: '7d'
        })

        return { accessToken, refreshToken }
    }

    private returnUserFields(user: Users) {
        return {
            id: user.id,
            email: user.email,
            username: user.username,
            phone: user.phone
        }
    }

    private async validateUser(loginDto: LoginDto) {
        const user = await this.prisma.users.findUnique({
            where: {
                email: loginDto.email
            }
        })

        if(!user) throw new NotFoundException('User not found')

        const isValid = await verify(user.password, loginDto.password)

        if (!isValid) throw new UnauthorizedException('Invalid password')

        return user;
    }
}
