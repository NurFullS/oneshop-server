"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const generate_product_id_1 = require("./utils/generate-product-id");
const r2_service_1 = require("../r2/r2.service");
let ProductsService = class ProductsService {
    prisma;
    r2Service;
    constructor(prisma, r2Service) {
        this.prisma = prisma;
        this.r2Service = r2Service;
    }
    async createProduct(productDto, image, userId) {
        const imageUrl = await this.r2Service.uploadImage(image);
        return await this.prisma.product.create({
            data: {
                user: {
                    connect: {
                        id: userId,
                    },
                },
                publicId: (0, generate_product_id_1.generateProductId)(),
                title: productDto.title,
                description: productDto.description,
                price: productDto.price,
                imageUrl: imageUrl,
                category: productDto.category,
                productType: productDto.productType,
            },
        });
    }
    async findAllProducts(userId) {
        const products = await this.prisma.product.findMany({
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                    },
                },
                favorites: {
                    where: {
                        userId,
                    },
                },
            },
        });
        return products.map(({ favorites, ...product }) => ({
            ...product,
            isFavorite: favorites.length > 0,
        }));
    }
    async findOne(publicId) {
        return this.prisma.product.findUnique({
            where: {
                publicId,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                    },
                },
            },
        });
    }
    async update(id, updateProductDto) {
        return this.prisma.product.update({
            where: {
                id,
            },
            data: {
                title: updateProductDto.title,
                description: updateProductDto.description,
                price: updateProductDto.price,
                imageUrl: updateProductDto.imageUrl,
                category: updateProductDto.category,
                productType: updateProductDto.productType,
            },
        });
    }
    async remove(id) {
        return this.prisma.product.delete({
            where: {
                id,
            },
        });
    }
    async getProductsByUser(userId) {
        return this.prisma.product.findMany({
            where: {
                userId,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        username: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        r2_service_1.R2Service])
], ProductsService);
//# sourceMappingURL=products.service.js.map