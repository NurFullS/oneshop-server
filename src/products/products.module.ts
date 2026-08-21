import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { PrismaService } from '../prisma.service';
import { R2Module } from '../r2/r2.module';
import { R2Service } from '../r2/r2.service';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService, PrismaService, R2Service],
})
export class ProductsModule {}
