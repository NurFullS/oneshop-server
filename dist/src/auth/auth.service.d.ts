import { AuthDto } from './dto/auth.dto';
import { PrismaService } from '../prisma.service';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
export declare class AuthService {
    private prisma;
    private jwt;
    constructor(prisma: PrismaService, jwt: JwtService);
    login(loginDto: LoginDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: number;
            email: string;
            username: string | null;
            phone: string | null;
        };
    }>;
    getAllUsers(): Promise<{
        email: string;
        username: string | null;
        phone: string | null;
        password: string;
        id: number;
        createdAt: Date;
    }[]>;
    updateMe(userId: number, dto: UpdateProfileDto): Promise<{
        id: number;
        email: string;
        username: string | null;
        phone: string | null;
    }>;
    getNewTokens(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: number;
            email: string;
            username: string | null;
            phone: string | null;
        };
    }>;
    register(dto: AuthDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: number;
            email: string;
            username: string | null;
            phone: string | null;
        };
    }>;
    loginWithGoogle(profile: {
        id: string;
        email: string;
        name?: string;
    }): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: number;
            email: string;
            username: string | null;
            phone: string | null;
        };
    }>;
    getMeData(userId: number): Promise<{
        id: number;
        email: string;
        username: string | null;
        phone: string | null;
    }>;
    private issueTokens;
    private returnUserFields;
    private validateUser;
}
