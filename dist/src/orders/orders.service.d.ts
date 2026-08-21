import { PrismaService } from '../prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { PaymentDetailsDto } from './dto/payment-details.dto';
export declare class OrdersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createOrder(customerId: number, dto: CreateOrderDto): Promise<any[]>;
    getCustomerOrders(customerId: number): Promise<({
        paymentDetails: {
            id: string;
            createdAt: Date;
            bankName: string | null;
            cardNumber: string | null;
            phoneNumber: string | null;
            recipientName: string | null;
            comment: string | null;
            updatedAt: Date;
            orderId: string;
        } | null;
        paymentProof: {
            id: string;
            createdAt: Date;
            imageUrl: string;
            orderId: string;
        } | null;
        items: ({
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
            id: string;
            price: number;
            productId: number;
            quantity: number;
            orderId: string;
        })[];
        seller: {
            email: string;
            username: string | null;
            phone: string | null;
            password: string;
            id: number;
            createdAt: Date;
        };
    } & {
        phone: string | null;
        id: string;
        createdAt: Date;
        shippingAddress: string | null;
        sellerId: number;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalPrice: number;
        updatedAt: Date;
        customerId: number;
    })[]>;
    getSellerOrders(sellerId: number): Promise<({
        paymentDetails: {
            id: string;
            createdAt: Date;
            bankName: string | null;
            cardNumber: string | null;
            phoneNumber: string | null;
            recipientName: string | null;
            comment: string | null;
            updatedAt: Date;
            orderId: string;
        } | null;
        paymentProof: {
            id: string;
            createdAt: Date;
            imageUrl: string;
            orderId: string;
        } | null;
        items: ({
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
            id: string;
            price: number;
            productId: number;
            quantity: number;
            orderId: string;
        })[];
        customer: {
            email: string;
            username: string | null;
            phone: string | null;
            password: string;
            id: number;
            createdAt: Date;
        };
    } & {
        phone: string | null;
        id: string;
        createdAt: Date;
        shippingAddress: string | null;
        sellerId: number;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalPrice: number;
        updatedAt: Date;
        customerId: number;
    })[]>;
    getOrderById(orderId: string, userId: number): Promise<{
        paymentDetails: {
            id: string;
            createdAt: Date;
            bankName: string | null;
            cardNumber: string | null;
            phoneNumber: string | null;
            recipientName: string | null;
            comment: string | null;
            updatedAt: Date;
            orderId: string;
        } | null;
        paymentProof: {
            id: string;
            createdAt: Date;
            imageUrl: string;
            orderId: string;
        } | null;
        items: ({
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
            id: string;
            price: number;
            productId: number;
            quantity: number;
            orderId: string;
        })[];
        customer: {
            email: string;
            username: string | null;
            phone: string | null;
            password: string;
            id: number;
            createdAt: Date;
        };
        seller: {
            email: string;
            username: string | null;
            phone: string | null;
            password: string;
            id: number;
            createdAt: Date;
        };
    } & {
        phone: string | null;
        id: string;
        createdAt: Date;
        shippingAddress: string | null;
        sellerId: number;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalPrice: number;
        updatedAt: Date;
        customerId: number;
    }>;
    sendPaymentDetails(orderId: string, sellerId: number, dto: PaymentDetailsDto): Promise<{
        paymentDetails: {
            id: string;
            createdAt: Date;
            bankName: string | null;
            cardNumber: string | null;
            phoneNumber: string | null;
            recipientName: string | null;
            comment: string | null;
            updatedAt: Date;
            orderId: string;
        } | null;
    } & {
        phone: string | null;
        id: string;
        createdAt: Date;
        shippingAddress: string | null;
        sellerId: number;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalPrice: number;
        updatedAt: Date;
        customerId: number;
    }>;
    uploadPaymentProof(orderId: string, userId: number, imageUrl: string): Promise<{
        paymentDetails: {
            id: string;
            createdAt: Date;
            bankName: string | null;
            cardNumber: string | null;
            phoneNumber: string | null;
            recipientName: string | null;
            comment: string | null;
            updatedAt: Date;
            orderId: string;
        } | null;
        paymentProof: {
            id: string;
            createdAt: Date;
            imageUrl: string;
            orderId: string;
        } | null;
        items: ({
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
            id: string;
            price: number;
            productId: number;
            quantity: number;
            orderId: string;
        })[];
    } & {
        phone: string | null;
        id: string;
        createdAt: Date;
        shippingAddress: string | null;
        sellerId: number;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalPrice: number;
        updatedAt: Date;
        customerId: number;
    }>;
    confirmPayment(orderId: number, sellerId: number): Promise<{
        phone: string | null;
        id: string;
        createdAt: Date;
        shippingAddress: string | null;
        sellerId: number;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalPrice: number;
        updatedAt: Date;
        customerId: number;
    }>;
    shipOrder(orderId: number, sellerId: number): Promise<{
        phone: string | null;
        id: string;
        createdAt: Date;
        shippingAddress: string | null;
        sellerId: number;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalPrice: number;
        updatedAt: Date;
        customerId: number;
    }>;
    markAsDelivered(orderId: number, customerId: number): Promise<{
        phone: string | null;
        id: string;
        createdAt: Date;
        shippingAddress: string | null;
        sellerId: number;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalPrice: number;
        updatedAt: Date;
        customerId: number;
    }>;
    cancelOrder(orderId: number, userId: number): Promise<{
        phone: string | null;
        id: string;
        createdAt: Date;
        shippingAddress: string | null;
        sellerId: number;
        status: import("@prisma/client").$Enums.OrderStatus;
        totalPrice: number;
        updatedAt: Date;
        customerId: number;
    }>;
}
