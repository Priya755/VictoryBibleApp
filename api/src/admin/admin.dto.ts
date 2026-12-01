import { Type } from 'class-transformer';
import { AdminRole, ImageProvider } from '../generated/prisma/client.js';
import {
  IsIn,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Matches,
  Min,
  MinLength,
  ArrayMaxSize,
  IsArray,
  ValidateNested,
  IsISO8601,
} from 'class-validator';

export class SaveCategoryDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  @MinLength(1)
  slug?: string;

  @IsOptional()
  @IsString()
  @IsIn([
    'book-open',
    'devotional-book',
    'christian-books',
    'kids-book',
    'hands',
    'books',
    'child',
    'gift',
    'frame',
  ])
  icon?: string;
}

export class SaveSubcategoryDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  @MinLength(1)
  slug?: string;

  @IsOptional()
  @IsString()
  categoryId?: string;
}

export class ProductImageDto {
  @IsEnum(ImageProvider)
  provider!: ImageProvider;

  @IsString()
  @MinLength(1)
  url!: string;
}

export class SaveProductDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug?: string;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @IsString()
  subcategoryId?: string | null;

  @IsOptional()
  @IsInt()
  @Min(0)
  price?: number;

  @IsOptional()
  @IsString()
  isbn?: string | null;

  @IsOptional()
  @IsString()
  author?: string | null;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  stockLabel?: boolean;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => ProductImageDto)
  images?: ProductImageDto[];

  @IsOptional()
  @IsString()
  @Matches(/^#[0-9a-f]{6}$/i)
  cover?: string;

  @IsOptional()
  @IsString()
  @Matches(/^#[0-9a-f]{6}$/i)
  coverAccent?: string;

  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class SaveProductNameDto {
  @IsString()
  @MinLength(1)
  name!: string;
}

export class SaveBannerDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  eyebrow?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  title?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  buttonLabel?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\/(?!\/)/)
  targetUrl?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string | null;

  @IsOptional()
  @IsString()
  @IsIn(['hero-one', 'hero-two', 'hero-three'])
  theme?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateStoreSettingDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  tickerMessage!: string;
}

export class SaveFlashMessageDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  message?: string;

  @IsOptional()
  @IsString()
  @IsIn(['info', 'warning', 'success', 'error'])
  type?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @IsOptional()
  @IsISO8601()
  startDate?: string;

  @IsOptional()
  @IsISO8601()
  endDate?: string;
}

export class CreateAdminUserDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(12)
  password!: string;

  @IsEnum(AdminRole)
  role!: AdminRole;
}

export class UpdateAdminUserDto {
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MinLength(12)
  password?: string;

  @IsOptional()
  @IsEnum(AdminRole)
  role?: AdminRole;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
