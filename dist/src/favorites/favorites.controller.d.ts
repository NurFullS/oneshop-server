import { FavoritesService } from './favorites.service';
export declare class FavoritesController {
    private readonly favoritesService;
    constructor(favoritesService: FavoritesService);
    addFavorite(req: any, productId: number): Promise<{
        id: number;
        createdAt: Date;
        userId: number;
        productId: number;
    }>;
    removeFavorite(req: any, productId: number): Promise<{
        id: number;
        createdAt: Date;
        userId: number;
        productId: number;
    }>;
    getFavorites(req: any): Promise<({
        product: {
            id: number;
            createdAt: Date;
            publicId: string;
            title: string;
            description: string | null;
            imageUrl: string | null;
            category: import("@prisma/client").$Enums.Category;
            productType: import("@prisma/client").$Enums.ProductType;
            price: string;
            userId: number;
        };
    } & {
        id: number;
        createdAt: Date;
        userId: number;
        productId: number;
    })[]>;
}
