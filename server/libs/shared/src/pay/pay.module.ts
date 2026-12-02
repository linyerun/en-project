import { Module } from '@nestjs/common';
import { SharedPayService } from './pay.service.js';

@Module({
  providers: [SharedPayService],
  exports: [SharedPayService],
})
export class PayModule {}
