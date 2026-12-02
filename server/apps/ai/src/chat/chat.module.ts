import { Module } from '@nestjs/common';
import { ChatService } from './chat.service.js';
import { ChatController } from './chat.controller.js';
import { DsSearchService } from './ds.search.js';

@Module({
  controllers: [ChatController],
  providers: [ChatService, DsSearchService],
})
export class ChatModule {}
