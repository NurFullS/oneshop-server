import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma.service';

import { CreateOrderDto } from './dto/create-order.dto';
import { PaymentDetailsDto } from './dto/payment-details.dto';

import { OrderStatus } from '@prisma/client';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  // ============================================
  // CLIENT
  // Создание заказа
  // ============================================

  async createOrder(
    customerId: number,
    dto: CreateOrderDto,
  ) {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException(
        'Корзина пуста',
      );
    }

    const productIds = dto.items.map(
      (item) => item.productId,
    );

    const products =
      await this.prisma.product.findMany({
        where: {
          id: {
            in: productIds,
          },
        },
      });

    if (products.length !== productIds.length) {
      throw new BadRequestException(
        'Один или несколько товаров не найдены',
      );
    }

    /*
     * Разделяем товары по продавцам.
     *
     * Например:
     *
     * Product A -> Seller 1
     * Product B -> Seller 1
     * Product C -> Seller 2
     *
     * Получим:
     *
     * Seller 1 -> Order #1
     * Seller 2 -> Order #2
     */

    const productsById = new Map(
      products.map((product) => [
        product.id,
        product,
      ]),
    );

    const groupedBySeller =
      new Map<number, typeof dto.items>();

    for (const item of dto.items) {
      const product =
        productsById.get(item.productId);

      if (!product) {
        throw new BadRequestException(
          `Товар ${item.productId} не найден`,
        );
      }

      const sellerId = product.userId;

      if (!sellerId) {
        throw new BadRequestException(
          `У товара ${product.id} не указан продавец`,
        );
      }

      if (!groupedBySeller.has(sellerId)) {
        groupedBySeller.set(
          sellerId,
          [],
        );
      }

      groupedBySeller
        .get(sellerId)!
        .push(item);
    }

    const orders: any[] = [];

    for (const [
      sellerId,
      items,
    ] of groupedBySeller) {
      let totalPrice = 0;

      const orderItems = items.map(
        (item) => {
          const product =
            productsById.get(
              item.productId,
            )!;

          const itemTotal =
            Number(product.price) *
            item.quantity;

          totalPrice += itemTotal;

          return {
            productId: product.id,
            quantity: item.quantity,
            price: Number(product.price),
          };
        },
      );

      const order =
        await this.prisma.order.create({
          data: {
            customerId,
            sellerId,

            totalPrice,

            shippingAddress:
              dto.shippingAddress,

            phone: dto.phone,

            status:
              OrderStatus.PENDING_PAYMENT,

            items: {
              create: orderItems,
            },
          },

          include: {
            items: {
              include: {
                product: true,
              },
            },

            seller: true,
          },
        });

      orders.push(order);
    }

    return orders;
  }

  // ============================================
  // CLIENT
  // Мои заказы
  // ============================================

  async getCustomerOrders(
    customerId: number,
  ) {
    return this.prisma.order.findMany({
      where: {
        customerId,
      },

      include: {
        items: {
          include: {
            product: true,
          },
        },

        seller: true,

        paymentDetails: true,
        paymentProof: true,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // ============================================
  // SELLER
  // Заказы продавца
  // ============================================

  async getSellerOrders(
    sellerId: number,
  ) {
    return this.prisma.order.findMany({
      where: {
        sellerId,
      },

      include: {
        items: {
          include: {
            product: true,
          },
        },

        customer: true,

        paymentDetails: true,
        paymentProof: true,
      },

      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // ============================================
  // CLIENT / SELLER
  // Получить конкретный заказ
  // ============================================

  async getOrderById(
    orderId: string,
    userId: number,
  ) {
    const order =
      await this.prisma.order.findUnique({
        where: {
          id: orderId,
        },

        include: {
          items: {
            include: {
              product: true,
            },
          },

          customer: true,
          seller: true,

          paymentDetails: true,
          paymentProof: true,
        },
      });

    if (!order) {
      throw new NotFoundException(
        'Заказ не найден',
      );
    }

    if (
      order.customerId !== userId &&
      order.sellerId !== userId
    ) {
      throw new ForbiddenException(
        'Нет доступа к этому заказу',
      );
    }

    return order;
  }

  // ============================================
  // SELLER
  // Отправить реквизиты
  // ============================================

  async sendPaymentDetails(
    orderId: string,
    sellerId: number,
    dto: PaymentDetailsDto,
  ) {
    const order =
      await this.prisma.order.findUnique({
        where: {
          id: orderId,
        },
      });

    if (!order) {
      throw new NotFoundException(
        'Заказ не найден',
      );
    }

    if (order.sellerId !== sellerId) {
      throw new ForbiddenException(
        'Вы не являетесь продавцом этого заказа',
      );
    }

    if (
      order.status !==
        OrderStatus.PENDING_PAYMENT
    ) {
      throw new BadRequestException(
        'Нельзя отправить реквизиты на этом этапе',
      );
    }

    return this.prisma.order.update({
      where: {
        id: orderId,
      },

      data: {
        status:
          OrderStatus.PAYMENT_DETAILS_SENT,

        paymentDetails: {
          create: {
            bankName:
              dto.bankName,

            cardNumber:
              dto.cardNumber,

            phoneNumber:
              dto.phoneNumber,

            recipientName:
              dto.recipientName,

            comment:
              dto.comment,
          },
        },
      },

      include: {
        paymentDetails: true,
      },
    });
  }

  // ============================================
  // CLIENT
  // Загрузить чек
  // ============================================

  async uploadPaymentProof(
  orderId: string,
  userId: number,
  imageUrl: string,
) {
  const order = await this.prisma.order.findUnique({
    where: {
      id: orderId,
    },
  });

  if (!order) {
    throw new NotFoundException('Заказ не найден');
  }

  if (order.customerId !== userId) {
    throw new ForbiddenException(
      'Вы не можете загрузить чек для этого заказа',
    );
  }

  if (order.status !== OrderStatus.PAYMENT_DETAILS_SENT) {
    throw new BadRequestException(
      'Сейчас нельзя загрузить чек',
    );
  }

  const paymentProof =
    await this.prisma.paymentProof.upsert({
      where: {
        orderId,
      },
      create: {
        orderId,
        imageUrl,
      },
      update: {
        imageUrl,
      },
    });

  return this.prisma.order.update({
    where: {
      id: orderId,
    },
    data: {
      status: OrderStatus.PAYMENT_PROOF_SENT,
    },
    include: {
      items: {
        include: {
          product: true,
        },
      },
      paymentDetails: true,
      paymentProof: true,
    },
  });
}

  // ============================================
  // SELLER
  // Подтвердить оплату
  // ============================================

  async confirmPayment(
    orderId: number,
    sellerId: number,
  ) {
    const order =
      await this.prisma.order.findUnique({
        where: {
          id: orderId,
        },
      });

    if (!order) {
      throw new NotFoundException(
        'Заказ не найден',
      );
    }

    if (order.sellerId !== sellerId) {
      throw new ForbiddenException(
        'Это не ваш заказ',
      );
    }

    if (
      order.status !==
        OrderStatus.PAYMENT_PROOF_SENT
    ) {
      throw new BadRequestException(
        'Чек ещё не отправлен',
      );
    }

    return this.prisma.order.update({
      where: {
        id: orderId,
      },

      data: {
        status:
          OrderStatus.PAYMENT_CONFIRMED,
      },
    });
  }

  // ============================================
  // SELLER
  // Отправить товар
  // ============================================

  async shipOrder(
    orderId: number,
    sellerId: number,
  ) {
    const order =
      await this.prisma.order.findUnique({
        where: {
          id: orderId,
        },
      });

    if (!order) {
      throw new NotFoundException(
        'Заказ не найден',
      );
    }

    if (order.sellerId !== sellerId) {
      throw new ForbiddenException(
        'Это не ваш заказ',
      );
    }

    if (
      order.status !==
        OrderStatus.PAYMENT_CONFIRMED
    ) {
      throw new BadRequestException(
        'Сначала необходимо подтвердить оплату',
      );
    }

    return this.prisma.order.update({
      where: {
        id: orderId,
      },

      data: {
        status:
          OrderStatus.SHIPPED,
      },
    });
  }

  // ============================================
  // CLIENT
  // Подтвердить получение
  // ============================================

  async markAsDelivered(
    orderId: number,
    customerId: number,
  ) {
    const order =
      await this.prisma.order.findUnique({
        where: {
          id: orderId,
        },
      });

    if (!order) {
      throw new NotFoundException(
        'Заказ не найден',
      );
    }

    if (order.customerId !== customerId) {
      throw new ForbiddenException(
        'Это не ваш заказ',
      );
    }

    if (
      order.status !==
        OrderStatus.SHIPPED
    ) {
      throw new BadRequestException(
        'Заказ ещё не отправлен',
      );
    }

    return this.prisma.order.update({
      where: {
        id: orderId,
      },

      data: {
        status:
          OrderStatus.DELIVERED,
      },
    });
  }

  // ============================================
  // CLIENT / SELLER
  // Отмена
  // ============================================

  async cancelOrder(
    orderId: number,
    userId: number,
  ) {
    const order =
      await this.prisma.order.findUnique({
        where: {
          id: orderId,
        },
      });

    if (!order) {
      throw new NotFoundException(
        'Заказ не найден',
      );
    }

    if (
      order.customerId !== userId &&
      order.sellerId !== userId
    ) {
      throw new ForbiddenException(
        'Нет доступа',
      );
    }

    const nonCancelableStatuses: OrderStatus[] = [
      OrderStatus.PAYMENT_CONFIRMED,
      OrderStatus.SHIPPED,
      OrderStatus.DELIVERED,
    ];

    if (
      nonCancelableStatuses.includes(
        order.status,
      )
    ) {
      throw new BadRequestException(
        'Этот заказ уже нельзя отменить',
      );
    }

    return this.prisma.order.update({
      where: {
        id: orderId,
      },

      data: {
        status:
          OrderStatus.CANCELLED,
      },
    });
  }
}