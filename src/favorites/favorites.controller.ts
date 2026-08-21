import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';

import { FavoritesService } from './favorites.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('favorites')
@UseGuards(JwtAuthGuard)
export class FavoritesController {
  constructor(
    private readonly favoritesService: FavoritesService,
  ) {}

  @Post()
  async addFavorite(
    @Req() req,
    @Body('productId') productId: number,
  ) {
    return this.favoritesService.addFavorite(
      req.user.id,
      Number(productId),
    );
  }

  @Delete(':productId')
  async removeFavorite(
    @Req() req,
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    return this.favoritesService.removeFavorite(
      req.user.id,
      productId,
    );
  }

  @Get()
  async getFavorites(@Req() req) {
    return this.favoritesService.getFavorites(
      req.user.id,
    );
  }
}