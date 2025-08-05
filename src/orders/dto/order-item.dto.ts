import { IsNotEmpty, IsNumber, IsPositive, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class OrderItemDto {
  @ApiProperty({ example: 'prod-12345', description: 'Unique product ID' })
  @IsString()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({ example: 'SKU-XYZ-001', description: 'Unique product code' })
  @IsString()
  @IsNotEmpty()
  productCode: string;

  @ApiProperty({ example: 10, description: 'Quantity of the product' })
  @IsNumber()
  @IsPositive()
  quantity: number;

  @ApiProperty({ example: 25.99, description: 'Price per unit' })
  @IsNumber()
  @IsPositive()
  unitPrice: number;
}