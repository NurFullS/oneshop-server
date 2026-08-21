import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    create(createProductDto: CreateProductDto, image: Express.Multer.File, req: any): Promise<{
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
    }>;
    findAll(req: any): Promise<{
        isFavorite: boolean;
        user: {
            username: string | null;
            id: number;
        };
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
    }[]>;
    findOne(publicId: string): Promise<({
        user: {
            username: string | null;
            id: number;
        };
    } & {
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
    }) | null>;
    update(id: string, updateProductDto: UpdateProductDto): Promise<{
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
    }>;
    remove(id: string): Promise<{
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
    }>;
    getProductsByUser(req: any): Promise<({
        user: {
            username: string | null;
            id: number;
        };
    } & {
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
    })[]>;
}
