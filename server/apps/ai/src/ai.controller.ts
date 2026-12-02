import { Controller, Get } from '@nestjs/common';
import { AiService } from './ai.service.js';
import { ResponseService } from '@libs/shared';

@Controller()
export class AiController {
  constructor(
    private readonly aiService: AiService,
    private readonly respService: ResponseService,
  ) {}

  @Get()
  ping() {
    return this.respService.success(this.aiService.ping());
  }
}
