import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaService } from '../prisma.service';
import { generateProductId } from './utils/generate-product-id';
import { R2Service } from '../r2/r2.service';

@Injectable()
export class ProductsService {
  constructor(
    private prisma: PrismaService,
    private r2Service: R2Service,
  ) {}

  async createProduct(
    productDto: CreateProductDto,
    image: Express.Multer.File,
    userId: number,
  ) {
    const imageUrl = await this.r2Service.uploadImage(image);

    return await this.prisma.product.create({
      data: {
        user: {
          connect: {
            id: userId,
          },
        },

        publicId: generateProductId(),

        title: productDto.title,
        description: productDto.description,
        price: productDto.price,

        imageUrl: imageUrl,

        category: productDto.category,
        productType: productDto.productType,
      },
    });
  }

  async findAllProducts(userId: number) {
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

  async findOne(publicId: string) {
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

  async update(id: number, updateProductDto: UpdateProductDto) {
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

  async remove(id: number) {
    return this.prisma.product.delete({
      where: {
        id,
      },
    });
  }

  async getProductsByUser(userId: number) {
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
}
