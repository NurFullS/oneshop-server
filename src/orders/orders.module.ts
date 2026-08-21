import { Module } from '@nestjs/common';

import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

import { PrismaService } from '../prisma.service';
import { R2Module } from '../r2/r2.module';

@Module({
  imports: [
    R2Module,
  ],
  controllers: [
    OrdersController,
  ],

  providers: [
    OrdersService,
    PrismaService,
  ],

  exports: [
    OrdersService,
  ],
})
export class OrdersModule {}