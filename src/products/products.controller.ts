import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
  UploadedFile,
  UseInterceptors,
  Request,
} from '@nestjs/common';

import { FileInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '@nestjs/passport';

import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
  ) {}

  @Post('create-product')
  @UseGuards(AuthGuard('jwt'))
  @UseInterceptors(FileInterceptor('image'))
  create(
    @Body() createProductDto: CreateProductDto,
    @UploadedFile() image: Express.Multer.File,
    @Req() req,
  ) {
    return this.productsService.createProduct(
      createProductDto,
      image,
      req.user.id,
    );
  }

  @UseGuards(AuthGuard("jwt"))
  @Get('all-products')
  findAll(@Request() req) {
    return this.productsService.findAllProducts(req.user.id);
  }

  @Get('product/:publicId')
  findOne(@Param('publicId') publicId: string) {
    return this.productsService.findOne(publicId);
  }

  @Patch('product/:id')
  update(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    return this.productsService.update(
      +id,
      updateProductDto,
    );
  }

  @Delete('product/:id')
  remove(@Param('id') id: string) {
    return this.productsService.remove(+id);
  }

  @UseGuards(AuthGuard("jwt"))
  @Get("/products-author")
  getProductsByUser(@Req() req) {
    return this.productsService.getProductsByUser(req.user.id)
  }
}