import {
  IsString,
  IsEmail,
  IsNumber,
  Min,
  IsArray,
  ValidateNested,
  MaxLength,
  Matches,
} from 'class-validator';
import { Type } from 'class-transformer';

export class OrderItemDto {
  @IsString()
  @MaxLength(255)
  name!: string;

  @IsNumber()
  @Min(1)
  quantity!: number;

  @IsNumber()
  @Min(0)
  unitPrice!: number;
}

export class CreateOrderDto {
  @IsString()
  @MaxLength(100)
  name!: string;

  @IsEmail()
  @MaxLength(255)
  email!: string;

  @IsString()
  @Matches(/^[0-9]+$/)
  @MaxLength(20)
  phone!: string;

  @IsString()
  @MaxLength(100)
  address!: string;

  @IsString()
  @MaxLength(50)
  city!: string;

  @IsString()
  @MaxLength(50)
  state!: string;

  @IsString()
  @Matches(/^[0-9]{6}$/)
  postalCode!: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items!: OrderItemDto[];

  @IsNumber()
  @Min(0)
  total!: number;
}

export class VerifyPaymentDto {
  @IsString()
  orderId!: string;

  @IsString()
  paymentId!: string;

  @IsString()
  signature!: string;
}
