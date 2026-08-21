import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaService } from '../prisma.service';
import { R2Service } from '../r2/r2.service';
export declare class ProductsService {
    private prisma;
    private r2Service;
    constructor(prisma: PrismaService, r2Service: R2Service);
    createProduct(productDto: CreateProductDto, image: Express.Multer.File, userId: number): Promise<{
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
    findAllProducts(userId: number): Promise<{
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
    update(id: number, updateProductDto: UpdateProductDto): Promise<{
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
    remove(id: number): Promise<{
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
    getProductsByUser(userId: number): Promise<({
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
