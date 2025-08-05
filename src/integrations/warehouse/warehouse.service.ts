import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { OrderItemDto } from 'src/orders/dto/order-item.dto';

interface StockCheckRequest {
  items: { productCode: string; quantity: number }[];
}

interface StockCheckResponse {
  sufficient: boolean;
  insufficientItems: string[];
}

@Injectable()
export class WarehouseService {
  private readonly logger = new Logger(WarehouseService.name);
  private readonly warehouseUrl: string;
  private readonly apiKey: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.warehouseUrl = this.configService.get<string>('WAREHOUSE_API_URL');
    this.apiKey = this.configService.get<string>('WAREHOUSE_API_KEY');
  }

  async checkStock(items: OrderItemDto[]): Promise<StockCheckResponse> {
    const payload: StockCheckRequest = {
      items: items.map((item) => ({
        productCode: item.productCode,
        quantity: item.quantity,
      })),
    };
    try {
      this.logger.log(`Checking stock with Warehouse service for ${items.length} items`);
      const response = await firstValueFrom(
        this.httpService.post<StockCheckResponse>(
          `${this.warehouseUrl}/v1/stock/check`,
          payload,
          { headers: { 'X-API-KEY': this.apiKey } },
        ),
      );
      return response.data;
    } catch (error) {
      this.logger.error('Error communicating with Warehouse service', error.stack);
      return {
        sufficient: false,
        insufficientItems: items.map((i) => i.productCode),
      };
    }
  }
  
  async notifyStockUpdate(items: OrderItemDto[]): Promise<void> {
    const payload = {
        items: items.map((item) => ({
            productCode: item.productCode,
            quantityChange: -item.quantity, // Negative for decrease
        })),
    };
    try {
        this.logger.log(`Notifying Warehouse service to update stock for ${items.length} items`);
        await firstValueFrom(
            this.httpService.post(`${this.warehouseUrl}/v1/stock/update`, payload, {
                headers: { 'X-API-KEY': this.apiKey },
            }),
        );
        this.logger.log('Warehouse stock update notification sent successfully.');
    } catch (error) {
        this.logger.error('Failed to notify Warehouse service for stock update', error.stack);
    }
  }
}