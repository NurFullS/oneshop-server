import { PrismaService } from '../prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { PaymentDetailsDto } from './dto/payment-details.dto';
export declare class OrdersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createOrder(customerId: number, dto: CreateOrderDto): Promise<any[]>;
    getCustomerOrders(customerId: number): Promise<({
        seller: {
            id: number;
            phone: string | null;
            paymentQrUrl: string | null;
            createdAt: Date;
            email: string;
            password: string;
            username: string | null;
        };
        items: ({
            product: {
                id: number;
                createdAt: Date;
                price: string;
                publicId: string;
                title: string;
                description: string | null;
                imageUrl: string | null;
                category: import("@prisma/client").$Enums.Category;
                productType: import("@prisma/client").$Enums.ProductType;
                userId: number;
            };
        } & {
            id: string;
            quantity: number;
            price: number;
            orderId: string;
            productId: number;
        })[];
        paymentDetails: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            orderId: string;
            bankName: string | null;
            qrCodeUrl: string | null;
            phoneNumber: string | null;
            recipientName: string | null;
            comment: string | null;
        } | null;
        paymentProof: {
            id: string;
            createdAt: Date;
            orderId: string;
            imageUrl: string;
        } | null;
    } & {
        id: string;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalPrice: number;
        shippingAddress: string | null;
        phone: string | null;
        paymentQrUrl: string | null;
        customerId: number;
        sellerId: number;
        createdAt: Date;
        updatedAt: Date;
    })[]>;
    getSellerOrders(sellerId: number): Promise<({
        customer: {
            id: number;
            phone: string | null;
            paymentQrUrl: string | null;
            createdAt: Date;
            email: string;
            password: string;
            username: string | null;
        };
        items: ({
            product: {
                id: number;
                createdAt: Date;
                price: string;
                publicId: string;
                title: string;
                description: string | null;
                imageUrl: string | null;
                category: import("@prisma/client").$Enums.Category;
                productType: import("@prisma/client").$Enums.ProductType;
                userId: number;
            };
        } & {
            id: string;
            quantity: number;
            price: number;
            orderId: string;
            productId: number;
        })[];
        paymentDetails: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            orderId: string;
            bankName: string | null;
            qrCodeUrl: string | null;
            phoneNumber: string | null;
            recipientName: string | null;
            comment: string | null;
        } | null;
        paymentProof: {
            id: string;
            createdAt: Date;
            orderId: string;
            imageUrl: string;
        } | null;
    } & {
        id: string;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalPrice: number;
        shippingAddress: string | null;
        phone: string | null;
        paymentQrUrl: string | null;
        customerId: number;
        sellerId: number;
        createdAt: Date;
        updatedAt: Date;
    })[]>;
    getOrderById(orderId: string, userId: number): Promise<{
        customer: {
            id: number;
            phone: string | null;
            paymentQrUrl: string | null;
            createdAt: Date;
            email: string;
            password: string;
            username: string | null;
        };
        seller: {
            id: number;
            phone: string | null;
            paymentQrUrl: string | null;
            createdAt: Date;
            email: string;
            password: string;
            username: string | null;
        };
        items: ({
            product: {
                id: number;
                createdAt: Date;
                price: string;
                publicId: string;
                title: string;
                description: string | null;
                imageUrl: string | null;
                category: import("@prisma/client").$Enums.Category;
                productType: import("@prisma/client").$Enums.ProductType;
                userId: number;
            };
        } & {
            id: string;
            quantity: number;
            price: number;
            orderId: string;
            productId: number;
        })[];
        paymentDetails: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            orderId: string;
            bankName: string | null;
            qrCodeUrl: string | null;
            phoneNumber: string | null;
            recipientName: string | null;
            comment: string | null;
        } | null;
        paymentProof: {
            id: string;
            createdAt: Date;
            orderId: string;
            imageUrl: string;
        } | null;
    } & {
        id: string;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalPrice: number;
        shippingAddress: string | null;
        phone: string | null;
        paymentQrUrl: string | null;
        customerId: number;
        sellerId: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    sendPaymentDetails(orderId: string, sellerId: number, dto: PaymentDetailsDto): Promise<{
        paymentDetails: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            orderId: string;
            bankName: string | null;
            qrCodeUrl: string | null;
            phoneNumber: string | null;
            recipientName: string | null;
            comment: string | null;
        } | null;
    } & {
        id: string;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalPrice: number;
        shippingAddress: string | null;
        phone: string | null;
        paymentQrUrl: string | null;
        customerId: number;
        sellerId: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    uploadPaymentProof(orderId: string, userId: number, imageUrl: string): Promise<{
        items: ({
            product: {
                id: number;
                createdAt: Date;
                price: string;
                publicId: string;
                title: string;
                description: string | null;
                imageUrl: string | null;
                category: import("@prisma/client").$Enums.Category;
                productType: import("@prisma/client").$Enums.ProductType;
                userId: number;
            };
        } & {
            id: string;
            quantity: number;
            price: number;
            orderId: string;
            productId: number;
        })[];
        paymentDetails: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            orderId: string;
            bankName: string | null;
            qrCodeUrl: string | null;
            phoneNumber: string | null;
            recipientName: string | null;
            comment: string | null;
        } | null;
        paymentProof: {
            id: string;
            createdAt: Date;
            orderId: string;
            imageUrl: string;
        } | null;
    } & {
        id: string;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalPrice: number;
        shippingAddress: string | null;
        phone: string | null;
        paymentQrUrl: string | null;
        customerId: number;
        sellerId: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    confirmPayment(orderId: string, sellerId: number): Promise<{
        paymentDetails: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            orderId: string;
            bankName: string | null;
            qrCodeUrl: string | null;
            phoneNumber: string | null;
            recipientName: string | null;
            comment: string | null;
        } | null;
        paymentProof: {
            id: string;
            createdAt: Date;
            orderId: string;
            imageUrl: string;
        } | null;
    } & {
        id: string;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalPrice: number;
        shippingAddress: string | null;
        phone: string | null;
        paymentQrUrl: string | null;
        customerId: number;
        sellerId: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    shipOrder(orderId: string, sellerId: number): Promise<{
        id: string;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalPrice: number;
        shippingAddress: string | null;
        phone: string | null;
        paymentQrUrl: string | null;
        customerId: number;
        sellerId: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    markAsDelivered(orderId: string, customerId: number): Promise<{
        id: string;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalPrice: number;
        shippingAddress: string | null;
        phone: string | null;
        paymentQrUrl: string | null;
        customerId: number;
        sellerId: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    cancelOrder(orderId: string, userId: number): Promise<{
        id: string;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalPrice: number;
        shippingAddress: string | null;
        phone: string | null;
        paymentQrUrl: string | null;
        customerId: number;
        sellerId: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
