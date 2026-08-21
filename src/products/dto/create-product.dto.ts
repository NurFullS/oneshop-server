import { Category, ProductType } from "@prisma/client";

export class CreateProductDto {
    id!: number;
    publicId!: string;
    title!: string;
    description!: string;
    price!: string;
    imageUrl!: string;
    category!: Category;
    productType!: ProductType;
    userId!: number;
}
