export declare class CreateOrderItemDto {
    productId: number;
    quantity: number;
}
export declare class CreateOrderDto {
    items: CreateOrderItemDto[];
    shippingAddress?: string;
    phone?: string;
}
