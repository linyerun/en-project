import { Module } from '@nestjs/common';
import { AiController } from './ai.controller.js';
import { AiService } from './ai.service.js';
import { ChatModule } from './chat/chat.module.js';
import { SharedModule } from '@libs/shared';
import { PromptModule } from './prompt/prompt.module.js';
import { DigestModule } from './digest/digest.module.js';

@Module({
  imports: [ChatModule, SharedModule, PromptModule, DigestModule],
  controllers: [AiController],
  providers: [AiService],
})
export class AiModule {}
