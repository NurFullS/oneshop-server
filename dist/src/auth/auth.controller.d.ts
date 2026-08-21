import type { Response } from 'express';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { AuthDto } from './dto/auth.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
interface AuthenticatedRequest extends Request {
    user: {
        id: number;
    };
}
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    googleLogin(res: Response): void;
    googleCallback(code: string, state: string, req: Request, res: Response): Promise<void>;
    login(loginDto: LoginDto, res: Response): Promise<{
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
    updateMe(req: any, dto: UpdateProfileDto): Promise<{
        id: number;
        email: string;
        username: string | null;
        phone: string | null;
    }>;
    refresh(req: Request, res: Response): Promise<{
        user: {
            id: number;
            email: string;
            username: string | null;
            phone: string | null;
        };
    }>;
    register(dto: AuthDto, res: Response): Promise<{
        user: {
            id: number;
            email: string;
            username: string | null;
            phone: string | null;
        };
    }>;
    private setAuthCookies;
    private statesMatch;
    logout(res: Response): {
        message: string;
    };
    getMe(req: AuthenticatedRequest): Promise<{
        id: number;
        email: string;
        username: string | null;
        phone: string | null;
    }>;
}
export {};
