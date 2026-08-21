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
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const client_1 = require("@prisma/client");
let OrdersService = class OrdersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createOrder(customerId, dto) {
        if (!dto.items || dto.items.length === 0) {
            throw new common_1.BadRequestException('Корзина пуста');
        }
        const productIds = dto.items.map((item) => item.productId);
        const products = await this.prisma.product.findMany({
            where: {
                id: {
                    in: productIds,
                },
            },
        });
        if (products.length !== productIds.length) {
            throw new common_1.BadRequestException('Один или несколько товаров не найдены');
        }
        const productsById = new Map(products.map((product) => [
            product.id,
            product,
        ]));
        const groupedBySeller = new Map();
        for (const item of dto.items) {
            const product = productsById.get(item.productId);
            if (!product) {
                throw new common_1.BadRequestException(`Товар ${item.productId} не найден`);
            }
            const sellerId = product.userId;
            if (!sellerId) {
                throw new common_1.BadRequestException(`У товара ${product.id} не указан продавец`);
            }
            if (!groupedBySeller.has(sellerId)) {
                groupedBySeller.set(sellerId, []);
            }
            groupedBySeller
                .get(sellerId)
                .push(item);
        }
        const orders = [];
        for (const [sellerId, items,] of groupedBySeller) {
            let totalPrice = 0;
            const orderItems = items.map((item) => {
                const product = productsById.get(item.productId);
                const itemTotal = Number(product.price) *
                    item.quantity;
                totalPrice += itemTotal;
                return {
                    productId: product.id,
                    quantity: item.quantity,
                    price: Number(product.price),
                };
            });
            const order = await this.prisma.order.create({
                data: {
                    customerId,
                    sellerId,
                    totalPrice,
                    shippingAddress: dto.shippingAddress,
                    phone: dto.phone,
                    status: client_1.OrderStatus.PENDING_PAYMENT,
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
    async getCustomerOrders(customerId) {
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
    async getSellerOrders(sellerId) {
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
    async getOrderById(orderId, userId) {
        const order = await this.prisma.order.findUnique({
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
            throw new common_1.NotFoundException('Заказ не найден');
        }
        if (order.customerId !== userId &&
            order.sellerId !== userId) {
            throw new common_1.ForbiddenException('Нет доступа к этому заказу');
        }
        return order;
    }
    async sendPaymentDetails(orderId, sellerId, dto) {
        const order = await this.prisma.order.findUnique({
            where: {
                id: orderId,
            },
        });
        if (!order) {
            throw new common_1.NotFoundException('Заказ не найден');
        }
        if (order.sellerId !== sellerId) {
            throw new common_1.ForbiddenException('Вы не являетесь продавцом этого заказа');
        }
        if (order.status !==
            client_1.OrderStatus.PENDING_PAYMENT) {
            throw new common_1.BadRequestException('Нельзя отправить реквизиты на этом этапе');
        }
        const seller = await this.prisma.users.findUnique({
            where: {
                id: sellerId,
            },
            select: {
                id: true,
                paymentQrUrl: true,
            },
        });
        if (!seller) {
            throw new common_1.NotFoundException('Продавец не найден');
        }
        if (!seller.paymentQrUrl) {
            throw new common_1.BadRequestException('Продавец ещё не добавил QR-код для оплаты');
        }
        return this.prisma.order.update({
            where: {
                id: orderId,
            },
            data: {
                status: client_1.OrderStatus.PAYMENT_DETAILS_SENT,
                paymentDetails: {
                    create: {
                        bankName: dto.bankName,
                        qrCodeUrl: seller.paymentQrUrl,
                        phoneNumber: dto.phoneNumber,
                        recipientName: dto.recipientName,
                        comment: dto.comment,
                    },
                },
            },
            include: {
                paymentDetails: true,
            },
        });
    }
    async uploadPaymentProof(orderId, userId, imageUrl) {
        const order = await this.prisma.order.findUnique({
            where: {
                id: orderId,
            },
        });
        if (!order) {
            throw new common_1.NotFoundException('Заказ не найден');
        }
        if (order.customerId !== userId) {
            throw new common_1.ForbiddenException('Вы не можете загрузить чек для этого заказа');
        }
        if (order.status !==
            client_1.OrderStatus.PAYMENT_DETAILS_SENT) {
            throw new common_1.BadRequestException('Сейчас нельзя загрузить чек');
        }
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
                status: client_1.OrderStatus.PAYMENT_PROOF_SENT,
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
    async confirmPayment(orderId, sellerId) {
        const order = await this.prisma.order.findUnique({
            where: {
                id: orderId,
            },
        });
        if (!order) {
            throw new common_1.NotFoundException('Заказ не найден');
        }
        if (order.sellerId !== sellerId) {
            throw new common_1.ForbiddenException('Это не ваш заказ');
        }
        if (order.status !==
            client_1.OrderStatus.PAYMENT_PROOF_SENT) {
            throw new common_1.BadRequestException('Чек ещё не отправлен');
        }
        return this.prisma.order.update({
            where: {
                id: orderId,
            },
            data: {
                status: client_1.OrderStatus.PAYMENT_CONFIRMED,
            },
            include: {
                paymentDetails: true,
                paymentProof: true,
            },
        });
    }
    async shipOrder(orderId, sellerId) {
        const order = await this.prisma.order.findUnique({
            where: {
                id: orderId,
            },
        });
        if (!order) {
            throw new common_1.NotFoundException('Заказ не найден');
        }
        if (order.sellerId !== sellerId) {
            throw new common_1.ForbiddenException('Это не ваш заказ');
        }
        if (order.status !==
            client_1.OrderStatus.PAYMENT_CONFIRMED) {
            throw new common_1.BadRequestException('Сначала необходимо подтвердить оплату');
        }
        return this.prisma.order.update({
            where: {
                id: orderId,
            },
            data: {
                status: client_1.OrderStatus.SHIPPED,
            },
        });
    }
    async markAsDelivered(orderId, customerId) {
        const order = await this.prisma.order.findUnique({
            where: {
                id: orderId,
            },
        });
        if (!order) {
            throw new common_1.NotFoundException('Заказ не найден');
        }
        if (order.customerId !== customerId) {
            throw new common_1.ForbiddenException('Это не ваш заказ');
        }
        if (order.status !==
            client_1.OrderStatus.SHIPPED) {
            throw new common_1.BadRequestException('Заказ ещё не отправлен');
        }
        return this.prisma.order.update({
            where: {
                id: orderId,
            },
            data: {
                status: client_1.OrderStatus.DELIVERED,
            },
        });
    }
    async cancelOrder(orderId, userId) {
        const order = await this.prisma.order.findUnique({
            where: {
                id: orderId,
            },
        });
        if (!order) {
            throw new common_1.NotFoundException('Заказ не найден');
        }
        if (order.customerId !== userId &&
            order.sellerId !== userId) {
            throw new common_1.ForbiddenException('Нет доступа');
        }
        const nonCancelableStatuses = [
            client_1.OrderStatus.PAYMENT_CONFIRMED,
            client_1.OrderStatus.SHIPPED,
            client_1.OrderStatus.DELIVERED,
        ];
        if (nonCancelableStatuses.includes(order.status)) {
            throw new common_1.BadRequestException('Этот заказ уже нельзя отменить');
        }
        return this.prisma.order.update({
            where: {
                id: orderId,
            },
            data: {
                status: client_1.OrderStatus.CANCELLED,
            },
        });
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map