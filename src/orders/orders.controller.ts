import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';

import type { Request } from 'express';

import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { PaymentDetailsDto } from './dto/payment-details.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { R2Service } from '../r2/r2.service';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly r2Service: R2Service,
  ) {}

  // ============================
  // CLIENT
  // Создать заказ
  // ============================

  @Post()
  async createOrder(
    @Req() req: Request,
    @Body() dto: CreateOrderDto,
  ) {
    if (!req.user) {
      throw new BadRequestException(
        'Пользователь не авторизован',
      );
    }

    const user = req.user as {
      id: number;
    };

    return this.ordersService.createOrder(
      user.id,
      dto,
    );
  }

  // ============================
  // CLIENT
  // Мои заказы
  // ============================

  @Get('my')
  async getMyOrders(
    @Req() req: Request,
  ) {
    if (!req.user) {
      throw new BadRequestException(
        'Пользователь не авторизован',
      );
    }

    const user = req.user as {
      id: number;
    };

    return this.ordersService.getCustomerOrders(
      user.id,
    );
  }

  // ============================
  // SELLER
  // Заказы продавца
  // ============================

  @Get('seller')
  async getSellerOrders(
    @Req() req: Request,
  ) {
    if (!req.user) {
      throw new BadRequestException(
        'Пользователь не авторизован',
      );
    }

    const user = req.user as {
      id: number;
    };

    return this.ordersService.getSellerOrders(
      user.id,
    );
  }

  // ============================
  // CLIENT / SELLER
  // Получить заказ
  // ============================

  @Get(':id')
  async getOrder(
    @Param('id') orderId: string,
    @Req() req: Request,
  ) {
    if (!req.user) {
      throw new BadRequestException(
        'Пользователь не авторизован',
      );
    }

    const user = req.user as {
      id: number;
    };

    return this.ordersService.getOrderById(
      orderId,
      user.id,
    );
  }

  // ============================
  // SELLER
  // Отправить реквизиты
  // ============================

  @Post(':id/payment-details')
  async sendPaymentDetails(
    @Param('id') orderId: string,
    @Body() dto: PaymentDetailsDto,
    @Req() req: Request,
  ) {
    if (!req.user) {
      throw new BadRequestException(
        'Пользователь не авторизован',
      );
    }

    const user = req.user as {
      id: number;
    };

    return this.ordersService.sendPaymentDetails(
      orderId,
      user.id,
      dto,
    );
  }

  // ============================
  // CLIENT
  // Загрузить чек
  // ============================

  @Post(':id/payment-proof')
  @UseInterceptors(
    FileInterceptor('file'),
  )
  async uploadPaymentProof(
    @Param('id') orderId: string,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: Request,
  ) {
    console.log('========== PAYMENT PROOF ==========');

    console.log('ORDER ID:', orderId);
    console.log('FILE:', file);
    console.log('USER:', req.user);

    if (!req.user) {
      throw new BadRequestException(
        'Пользователь не авторизован',
      );
    }

    if (!file) {
      throw new BadRequestException(
        'Файл не передан. Поле должно называться file',
      );
    }

    if (!file.mimetype.startsWith('image/')) {
      throw new BadRequestException(
        'Можно загрузить только изображение',
      );
    }

    const user = req.user as {
      id: number;
    };

    // Загружаем чек в Cloudflare R2
    const imageUrl =
      await this.r2Service.uploadImage(file);

    console.log('R2 URL:', imageUrl);

    // Сохраняем URL в заказ
    return this.ordersService.uploadPaymentProof(
      orderId,
      user.id,
      imageUrl,
    );
  }

  // ============================
  // SELLER
  // Подтвердить оплату
  // ============================

  @Post(':id/confirm-payment')
  async confirmPayment(
    @Param('id') orderId: any,
    @Req() req: Request,
  ) {
    if (!req.user) {
      throw new BadRequestException(
        'Пользователь не авторизован',
      );
    }

    const user = req.user as {
      id: number;
    };

    return this.ordersService.confirmPayment(
      orderId,
      user.id,
    );
  }

  // ============================
  // SELLER
  // Отправить заказ
  // ============================

  @Post(':id/ship')
  async shipOrder(
    @Param('id') orderId: any,
    @Req() req: Request,
  ) {
    if (!req.user) {
      throw new BadRequestException(
        'Пользователь не авторизован',
      );
    }

    const user = req.user as {
      id: number;
    };

    return this.ordersService.shipOrder(
      orderId,
      user.id,
    );
  }

  // ============================
  // CLIENT
  // Подтвердить получение
  // ============================

  @Post(':id/delivered')
  async markAsDelivered(
    @Param('id') orderId: any,
    @Req() req: Request,
  ) {
    if (!req.user) {
      throw new BadRequestException(
        'Пользователь не авторизован',
      );
    }

    const user = req.user as {
      id: number;
    };

    return this.ordersService.markAsDelivered(
      orderId,
      user.id,
    );
  }

  // ============================
  // CLIENT / SELLER
  // Отмена
  // ============================

  @Post(':id/cancel')
  async cancelOrder(
    @Param('id') orderId: any,
    @Req() req: Request,
  ) {
    if (!req.user) {
      throw new BadRequestException(
        'Пользователь не авторизован',
      );
    }

    const user = req.user as {
      id: number;
    };

    return this.ordersService.cancelOrder(
      orderId,
      user.id,
    );
  }
}