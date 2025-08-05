import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { WarehouseService } from './warehouse/warehouse.service';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    HttpModule.register({
      timeout: 5000,
      maxRedirects: 5,
    }),
    ConfigModule,
  ],
  providers: [WarehouseService],
  exports: [WarehouseService],
})
export class IntegrationsModule {}