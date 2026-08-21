import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PrismaService } from '../prisma.service';
import { JwtStrategy } from './jwt.strategy';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { getJwtConfig } from '../config/jwt.config';
import { PassportModule } from '@nestjs/passport';
import { R2Module } from '../r2/r2.module';
import { R2Service } from '../r2/r2.service';

@Module({
  controllers: [
    AuthController
  ],

  providers: [
    AuthService,
    PrismaService,
    JwtStrategy,
    R2Service
  ],

  imports: [
    ConfigModule,

    PassportModule.register({
      defaultStrategy: 'jwt',
    }),

    JwtModule.registerAsync({
      imports: [ConfigModule, R2Module],
      inject: [ConfigService],
      useFactory: getJwtConfig,
    }),
  ],

  exports: [
    JwtStrategy,
    PassportModule,
  ],
})
export class AuthModule {}