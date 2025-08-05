import { Test, TestingModule } from '@nestjs/testing';
import { OrdersService } from '../../src/orders/orders.service';
import { getModelToken } from '@nestjs/mongoose';
import { Order } from '../../src/orders/schemas/order.schema';
import { WarehouseService } from '../../src/integrations/warehouse/warehouse.service';
import { ConflictException } from '@nestjs/common';
import { I18nService } from 'nestjs-i18n';

const mockOrderModel = {
  save: jest.fn().mockResolvedValue({ _id: 'some-id', ... }),
};

const mockWarehouseService = {
  checkStock: jest.fn(),
  notifyStockUpdate: jest.fn().mockResolvedValue(undefined),
};

const mockI18nService = {
  t: jest.fn().mockImplementation((key) => key),
};

describe('OrdersService', () => {
  let service: OrdersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        {
          provide: getModelToken(Order.name),
          useValue: {
            new: jest.fn().mockImplementation(dto => dto),
            ...mockOrderModel,
          },
        },
        {
          provide: WarehouseService,
          useValue: mockWarehouseService,
        },
        {
          provide: I18nService,
          useValue: mockI18nService,
        },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
  });
  
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const createOrderDto = { items: [{ productCode: 'P1', quantity: 1, productId: 'id1', unitPrice: 10 }] };
    const userId = 'user-123';

    it('should create an order if stock is sufficient', async () => {
      mockWarehouseService.checkStock.mockResolvedValue({ sufficient: true });
      const mockOrderInstance = { ...createOrderDto, totalPrice: 10, status: 'confirmed', save: mockOrderModel.save };
      
      const result = await service.create(createOrderDto, userId);
      
      expect(mockWarehouseService.checkStock).toHaveBeenCalledWith(createOrderDto.items);
      expect(mockOrderModel.save).toHaveBeenCalled();
      expect(mockWarehouseService.notifyStockUpdate).toHaveBeenCalledWith(createOrderDto.items);
      expect(result).toHaveProperty('_id');
    });

    it('should throw ConflictException if stock is insufficient', async () => {
      mockWarehouseService.checkStock.mockResolvedValue({
        sufficient: false,
        insufficientItems: ['P1'],
      });
      
      await expect(service.create(createOrderDto, userId)).rejects.toThrow(ConflictException);
      expect(mockOrderModel.save).not.toHaveBeenCalled();
      expect(mockWarehouseService.notifyStockUpdate).not.toHaveBeenCalled();
    });
  });
});