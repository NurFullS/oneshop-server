import { PartialType } from '@nestjs/mapped-types';
import { CreateFavoriteDto } from './favorites.dto';

export class UpdateFavoriteDto extends PartialType(CreateFavoriteDto) {}
