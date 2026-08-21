import { PrismaService } from '../prisma.service';
export declare class FavoritesService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    addFavorite(userId: number, productId: number): Promise<{
        createdAt: Date;
        id: number;
        userId: number;
        productId: number;
    }>;
    removeFavorite(userId: number, productId: number): Promise<{
        createdAt: Date;
        id: number;
        userId: number;
        productId: number;
    }>;
    getFavorites(userId: number): Promise<({
        product: {
            createdAt: Date;
            id: number;
            userId: number;
            publicId: string;
            title: string;
            description: string | null;
            imageUrl: string | null;
            category: import("@prisma/client").$Enums.Category;
            productType: import("@prisma/client").$Enums.ProductType;
            price: string;
        };
    } & {
        createdAt: Date;
        id: number;
        userId: number;
        productId: number;
    })[]>;
}
