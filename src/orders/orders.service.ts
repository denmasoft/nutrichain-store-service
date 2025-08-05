import { ConflictException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateOrderDto } from './dto/create-order.dto';
import { Order, OrderDocument } from './schemas/order.schema';
import { WarehouseService } from '../integrations/warehouse/warehouse.service';
import { I18nService, I18nContext } from 'nestjs-i18n';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    @InjectModel(Order.name) private readonly orderModel: Model<OrderDocument>,
    private readonly warehouseService: WarehouseService,
    private readonly i18n: I18nService,
  ) {}

  async create(createOrderDto: CreateOrderDto, userId: string): Promise<Order> {
    this.logger.log(`Attempting to create order for user ${userId}`);
    
    const stockCheck = await this.warehouseService.checkStock(createOrderDto.items);
    if (!stockCheck.sufficient) {
      const productCodes = stockCheck.insufficientItems.join(', ');
      const message = this.i18n.t('order.NOT_ENOUGH_STOCK', {
          lang: I18nContext.current().lang,
          args: { productCodes }
      });
      throw new ConflictException(message);
    }
    
    const totalPrice = createOrderDto.items.reduce(
        (sum, item) => sum + item.quantity * item.unitPrice, 0
    );

    const createdOrder = new this.orderModel({
        ...createOrderDto,
        totalPrice,
        status: 'confirmed',
    });
    const savedOrder = await createdOrder.save();
    this.logger.log(`Order ${savedOrder._id} created successfully.`);

    this.warehouseService.notifyStockUpdate(createOrderDto.items)
        .catch(err => this.logger.error(`Failed to send stock update notification for order ${savedOrder._id}`, err));

    return savedOrder;
  }

  async findAll(): Promise<Order[]> {
    return this.orderModel.find().exec();
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.orderModel.findById(id).exec();
    if (!order) {
        const message = this.i18n.t('order.NOT_FOUND', {
            lang: I18nContext.current().lang,
            args: { id }
        });
      throw new NotFoundException(message);
    }
    return order;
  }
}