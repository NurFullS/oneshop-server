import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class FavoritesService {
  constructor(private readonly prisma: PrismaService) {}

  async addFavorite(userId: number, productId: number) {
    const product = await this.prisma.product.findUnique({
      where: {
        id: productId,
      },
    });

    if (!product) {
      throw new NotFoundException('Товар не найден');
    }

    const existingFavorite = await this.prisma.favorites.findUnique({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
    });

    if (existingFavorite) {
      throw new ConflictException(
        'Товар уже находится в избранном',
      );
    }

    return this.prisma.favorites.create({
      data: {
        userId,
        productId,
      },
    });
  }

  // Удалить из избранного
  async removeFavorite(userId: number, productId: number) {
    const favorite = await this.prisma.favorites.findUnique({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
    });

    if (!favorite) {
      throw new NotFoundException(
        'Товар отсутствует в избранном',
      );
    }

    return this.prisma.favorites.delete({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
    });
  }

  // Получить избранные товары пользователя
  async getFavorites(userId: number) {
    return this.prisma.favorites.findMany({
      where: {
        userId,
      },
      include: {
        product: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}