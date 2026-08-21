import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthDto } from './dto/auth.dto';
import { PrismaService } from '../prisma.service';
import { hash, verify } from 'argon2';
import { JwtService } from '@nestjs/jwt';
import { Prisma, Users } from '@prisma/client';
import { LoginDto } from './dto/login.dto';
import { randomBytes } from 'node:crypto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto);

    const tokens = await this.issueTokens(Number(user!.id));

    return { user: this.returnUserFields(user!), ...tokens };
  }

  async getAllUsers() {
    return this.prisma.users.findMany();
  }

  async updateMe(userId: number, dto: UpdateProfileDto) {
    const user = await this.prisma.users.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (dto.email && dto.email !== user.email) {
      const emailExists = await this.prisma.users.findUnique({
        where: {
          email: dto.email,
        },
      });

      if (emailExists) {
        throw new BadRequestException('User with this email already exists');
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

  async getNewTokens(refreshToken: string) {
    try {
      const result = await this.jwt.verifyAsync(refreshToken);

      if (!result?.id) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const user = await this.prisma.users.findUnique({
        where: {
          id: Number(result.id),
        },
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      const tokens = await this.issueTokens(user.id);

      return {
        user: this.returnUserFields(user),
        ...tokens,
      };
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async register(dto: AuthDto) {
    const oldUser = await this.prisma.users.findUnique({
      where: {
        email: dto.email,
      },
    });

    if (oldUser) throw new BadRequestException('User alreadt exists');

    const user = await this.prisma.users.create({
      data: {
        email: dto.email,
        username: dto.username,
        phone: dto.phone,
        password: await hash(dto.password),
      },
    });

    const tokens = await this.issueTokens(Number(user.id));

    return { user: this.returnUserFields(user), ...tokens };
  }

  async updatePaymentQr(
    userId: number,
    qrCodeUrl: string,
  ) {
    const user =
      await this.prisma.users.findUnique({
        where: {
          id: userId,
        },
      });

    if (!user) {
      throw new NotFoundException(
        'Пользователь не найден',
      );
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

  async loginWithGoogle(profile: { id: string; email: string; name?: string }) {
    const accounts = await this.prisma.$queryRaw<{ userId: number }[]>(
      Prisma.sql`SELECT "userId" FROM "OAuthAccount" WHERE "provider" = 'google' AND "providerId" = ${profile.id} LIMIT 1`,
    );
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

  async getMeData(userId: number) {
    const user = await this.prisma.users.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.returnUserFields(user);
  }

  private async issueTokens(userId: number | undefined) {
    const data = { id: userId };

    const accessToken = this.jwt.sign(data, {
      expiresIn: '1h',
    });
    const refreshToken = this.jwt.sign(data, {
      expiresIn: '7d',
    });

    return { accessToken, refreshToken };
  }

  private returnUserFields(user: Users) {
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      phone: user.phone,
      paymentQrUrl: user.paymentQrUrl,
    };
  }

  private async validateUser(loginDto: LoginDto) {
    const user = await this.prisma.users.findUnique({
      where: {
        email: loginDto.email,
      },
    });

    if (!user) throw new NotFoundException('User not found');

    const isValid = await verify(user.password, loginDto.password);

    if (!isValid) throw new UnauthorizedException('Invalid password');

    return user;
  }
}
