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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const orders_service_1 = require("./orders.service");
const create_order_dto_1 = require("./dto/create-order.dto");
const payment_details_dto_1 = require("./dto/payment-details.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const r2_service_1 = require("../r2/r2.service");
let OrdersController = class OrdersController {
    ordersService;
    r2Service;
    constructor(ordersService, r2Service) {
        this.ordersService = ordersService;
        this.r2Service = r2Service;
    }
    async createOrder(req, dto) {
        if (!req.user) {
            throw new common_1.BadRequestException('Пользователь не авторизован');
        }
        const user = req.user;
        return this.ordersService.createOrder(user.id, dto);
    }
    async getMyOrders(req) {
        if (!req.user) {
            throw new common_1.BadRequestException('Пользователь не авторизован');
        }
        const user = req.user;
        return this.ordersService.getCustomerOrders(user.id);
    }
    async getSellerOrders(req) {
        if (!req.user) {
            throw new common_1.BadRequestException('Пользователь не авторизован');
        }
        const user = req.user;
        return this.ordersService.getSellerOrders(user.id);
    }
    async getOrder(orderId, req) {
        if (!req.user) {
            throw new common_1.BadRequestException('Пользователь не авторизован');
        }
        const user = req.user;
        return this.ordersService.getOrderById(orderId, user.id);
    }
    async sendPaymentDetails(orderId, dto, req) {
        if (!req.user) {
            throw new common_1.BadRequestException('Пользователь не авторизован');
        }
        const user = req.user;
        return this.ordersService.sendPaymentDetails(orderId, user.id, dto);
    }
    async uploadPaymentProof(orderId, file, req) {
        console.log('========== PAYMENT PROOF ==========');
        console.log('ORDER ID:', orderId);
        console.log('FILE:', file);
        console.log('USER:', req.user);
        if (!req.user) {
            throw new common_1.BadRequestException('Пользователь не авторизован');
        }
        if (!file) {
            throw new common_1.BadRequestException('Файл не передан. Поле должно называться file');
        }
        if (!file.mimetype.startsWith('image/')) {
            throw new common_1.BadRequestException('Можно загрузить только изображение');
        }
        const user = req.user;
        const imageUrl = await this.r2Service.uploadImage(file);
        console.log('R2 URL:', imageUrl);
        return this.ordersService.uploadPaymentProof(orderId, user.id, imageUrl);
    }
    async confirmPayment(orderId, req) {
        if (!req.user) {
            throw new common_1.BadRequestException('Пользователь не авторизован');
        }
        const user = req.user;
        return this.ordersService.confirmPayment(orderId, user.id);
    }
    async shipOrder(orderId, req) {
        if (!req.user) {
            throw new common_1.BadRequestException('Пользователь не авторизован');
        }
        const user = req.user;
        return this.ordersService.shipOrder(orderId, user.id);
    }
    async markAsDelivered(orderId, req) {
        if (!req.user) {
            throw new common_1.BadRequestException('Пользователь не авторизован');
        }
        const user = req.user;
        return this.ordersService.markAsDelivered(orderId, user.id);
    }
    async cancelOrder(orderId, req) {
        if (!req.user) {
            throw new common_1.BadRequestException('Пользователь не авторизован');
        }
        const user = req.user;
        return this.ordersService.cancelOrder(orderId, user.id);
    }
};
exports.OrdersController = OrdersController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_order_dto_1.CreateOrderDto]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "createOrder", null);
__decorate([
    (0, common_1.Get)('my'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "getMyOrders", null);
__decorate([
    (0, common_1.Get)('seller'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "getSellerOrders", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "getOrder", null);
__decorate([
    (0, common_1.Post)(':id/payment-details'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, payment_details_dto_1.PaymentDetailsDto, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "sendPaymentDetails", null);
__decorate([
    (0, common_1.Post)(':id/payment-proof'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.UploadedFile)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "uploadPaymentProof", null);
__decorate([
    (0, common_1.Post)(':id/confirm-payment'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "confirmPayment", null);
__decorate([
    (0, common_1.Post)(':id/ship'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "shipOrder", null);
__decorate([
    (0, common_1.Post)(':id/delivered'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "markAsDelivered", null);
__decorate([
    (0, common_1.Post)(':id/cancel'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], OrdersController.prototype, "cancelOrder", null);
exports.OrdersController = OrdersController = __decorate([
    (0, common_1.Controller)('orders'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [orders_service_1.OrdersService,
        r2_service_1.R2Service])
], OrdersController);
//# sourceMappingURL=orders.controller.js.map