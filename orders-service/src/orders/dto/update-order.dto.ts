import { IsEnum, IsNumber, IsOptional, IsPositive } from 'class-validator';
import { OrderStatus } from '@poc/domain';

export class UpdateOrderDto {
  @IsOptional()
  @IsNumber()
  @IsPositive()
  totalAmount?: number;

  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;
}
