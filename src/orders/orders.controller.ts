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

  @Post(':id/payment-proof')
  @UseInterceptors(
    FileInterceptor('file'),
  )
  async uploadPaymentProof(
    @Param('id') orderId: string,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: Request,
  ) {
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

    const imageUrl =
      await this.r2Service.uploadImage(
        file,
      );

    return this.ordersService.uploadPaymentProof(
      orderId,
      user.id,
      imageUrl,
    );
  }

  @Post(':id/confirm-payment')
  async confirmPayment(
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

    return this.ordersService.confirmPayment(
      orderId,
      user.id,
    );
  }

  @Post(':id/ship')
  async shipOrder(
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

    return this.ordersService.shipOrder(
      orderId,
      user.id,
    );
  }

  @Post(':id/delivered')
  async markAsDelivered(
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

    return this.ordersService.markAsDelivered(
      orderId,
      user.id,
    );
  }

  @Post(':id/cancel')
  async cancelOrder(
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

    return this.ordersService.cancelOrder(
      orderId,
      user.id,
    );
  }
}