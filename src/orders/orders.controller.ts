import { Controller, Get, Post, Body, Param, UseGuards, UseInterceptors, Logger } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags, ApiHeader } from '@nestjs/swagger';
import { User } from 'src/common/decorators/user.decorator';
import { TimestampInterceptor } from 'src/common/interceptors/timestamp.interceptor';
import { IdempotencyInterceptor } from 'src/common/interceptors/idempotency.interceptor';

@ApiTags('Orders')
@ApiBearerAuth('bearerAuth')
@UseGuards(JwtAuthGuard)
@Controller({ path: 'orders', version: '1' })
export class OrdersController {
  private readonly logger = new Logger(OrdersController.name);

  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @UseInterceptors(TimestampInterceptor, IdempotencyInterceptor)
  @ApiOperation({ summary: 'Create a new order' })
  @ApiHeader({
    name: 'Idempotency-Key',
    description: 'Unique key to prevent duplicate order creation.',
    required: false,
  })
  @ApiResponse({ status: 201, description: 'The order has been successfully created.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 409, description: 'Conflict - Not enough stock.' })
  create(@Body() createOrderDto: CreateOrderDto, @User('sub') userId: string) {
    this.logger.log(`Received request to create order from user ${userId}`);
    return this.ordersService.create(createOrderDto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'Get all orders' })
  @ApiResponse({ status: 200, description: 'List of all orders.'})
  findAll() {
    return this.ordersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an order by ID' })
  @ApiResponse({ status: 200, description: 'The found order record.'})
  @ApiResponse({ status: 404, description: 'Order not found.'})
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }
}