import { Module } from '@nestjs/common';
import { LearnService } from './learn.service.js';
import { LearnController } from './learn.controller.js';

@Module({
  controllers: [LearnController],
  providers: [LearnService],
})
export class LearnModule {}
