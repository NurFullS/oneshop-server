import type { Response, Request } from 'express';
import { AuthService } from './auth.service';
import { AuthDto } from './dto/auth.dto';
import { LoginDto } from './dto/login.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    googleLogin(res: Response): void;
    googleCallback(code: string, state: string, req: Request, res: Response): Promise<{
        user: {
            id: number;
            email: string;
            username: string | null;
            phone: string | null;
        };
    }>;
    login(loginDto: LoginDto, res: Response): Promise<{
        user: {
            id: number;
            email: string;
            username: string | null;
            phone: string | null;
        };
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
}
