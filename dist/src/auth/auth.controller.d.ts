import type { Response } from 'express';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { AuthDto } from './dto/auth.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { R2Service } from '../r2/r2.service';
interface AuthenticatedRequest extends Request {
    user: {
        id: number;
    };
}
export declare class AuthController {
    private readonly authService;
    private readonly r2Service;
    constructor(authService: AuthService, r2Service: R2Service);
    googleLogin(res: Response): void;
    googleCallback(code: string, state: string, req: Request, res: Response): Promise<void>;
    login(loginDto: LoginDto, res: Response): Promise<{
        user: {
            id: number;
            email: string;
            username: string | null;
            phone: string | null;
            paymentQrUrl: string | null;
        };
    }>;
    getAllUsers(): Promise<{
        id: number;
        email: string;
        password: string;
        username: string | null;
        phone: string | null;
        paymentQrUrl: string | null;
        createdAt: Date;
    }[]>;
    updateMe(req: any, dto: UpdateProfileDto): Promise<{
        id: number;
        email: string;
        username: string | null;
        phone: string | null;
        paymentQrUrl: string | null;
    }>;
    refresh(req: Request, res: Response): Promise<{
        user: {
            id: number;
            email: string;
            username: string | null;
            phone: string | null;
            paymentQrUrl: string | null;
        };
    }>;
    register(dto: AuthDto, res: Response): Promise<{
        user: {
            id: number;
            email: string;
            username: string | null;
            phone: string | null;
            paymentQrUrl: string | null;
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
        paymentQrUrl: string | null;
    }>;
    uploadPaymentQr(file: Express.Multer.File, req: Request): Promise<{
        id: number;
        email: string;
        username: string | null;
        phone: string | null;
        paymentQrUrl: string | null;
    }>;
}
export {};
