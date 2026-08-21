import type { Request } from 'express';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { PaymentDetailsDto } from './dto/payment-details.dto';
import { R2Service } from '../r2/r2.service';
export declare class OrdersController {
    private readonly ordersService;
    private readonly r2Service;
    constructor(ordersService: OrdersService, r2Service: R2Service);
    createOrder(req: Request, dto: CreateOrderDto): Promise<any[]>;
    getMyOrders(req: Request): Promise<({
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
    getSellerOrders(req: Request): Promise<({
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
    getOrder(orderId: string, req: Request): Promise<{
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
    sendPaymentDetails(orderId: string, dto: PaymentDetailsDto, req: Request): Promise<{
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
    uploadPaymentProof(orderId: string, file: Express.Multer.File, req: Request): Promise<{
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
    confirmPayment(orderId: string, req: Request): Promise<{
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
    shipOrder(orderId: string, req: Request): Promise<{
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
    markAsDelivered(orderId: string, req: Request): Promise<{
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
    cancelOrder(orderId: string, req: Request): Promise<{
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
