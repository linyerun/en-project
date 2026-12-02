import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';
import { ResponseService } from '@libs/shared';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly respService: ResponseService,
  ) {}

  @Get()
  ping() {
    return this.respService.success(this.appService.ping());
  }
}
