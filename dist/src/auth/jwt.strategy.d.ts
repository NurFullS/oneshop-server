import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma.service';
import { Strategy } from 'passport-jwt';
import { Users } from '@prisma/client';
declare const JwtStrategy_base: new (...args: [opt: import("passport-jwt").StrategyOptionsWithRequest] | [opt: import("passport-jwt").StrategyOptionsWithoutRequest]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class JwtStrategy extends JwtStrategy_base {
    private configService;
    private prisma;
    constructor(configService: ConfigService, prisma: PrismaService);
    validate({ id }: Pick<Users, 'id'>): Promise<{
        email: string;
        username: string | null;
        phone: string | null;
        password: string;
        id: number;
        paymentQrUrl: string | null;
        createdAt: Date;
    } | null>;
}
export {};
