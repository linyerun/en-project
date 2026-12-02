import { Global, Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { DigestService } from './digest.service.js';
import { DigestProcessor } from './digest.processor.js';
import { digestQueueName } from './digest.const.js';

@Global()
@Module({
  imports: [BullModule.registerQueue({ name: digestQueueName.name })],
  providers: [DigestService, DigestProcessor],
  exports: [DigestService, DigestProcessor],
})
export class DigestModule {}
