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
    getSellerOrders(req: Request): Promise<({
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
    getOrder(orderId: string, req: Request): Promise<{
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
    sendPaymentDetails(orderId: string, dto: PaymentDetailsDto, req: Request): Promise<{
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
    uploadPaymentProof(orderId: string, file: Express.Multer.File, req: Request): Promise<{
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
    confirmPayment(orderId: any, req: Request): Promise<{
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
    shipOrder(orderId: any, req: Request): Promise<{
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
    markAsDelivered(orderId: any, req: Request): Promise<{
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
    cancelOrder(orderId: any, req: Request): Promise<{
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
