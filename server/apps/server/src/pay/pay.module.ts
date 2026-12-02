import { Module } from '@nestjs/common';
import { PayService } from './pay.service.js';
import { PayController } from './pay.controller.js';

@Module({
  controllers: [PayController],
  providers: [PayService],
})
export class PayModule {}
