import { All, Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { PayService } from './pay.service.js';
import { AuthGuard } from '@libs/shared';
import type { CreatePayDto } from '@en/common';
import type { Request } from 'express';

@Controller('pay')
export class PayController {
  constructor(private readonly payService: PayService) {}

  @UseGuards(AuthGuard)
  @Post('create')
  async create(@Body() createPayDto: CreatePayDto, @Req() req: Request) {
    const user = req.user;
    return await this.payService.create(createPayDto, user);
  }

  @All('notify')
  async notify(@Req() req: Request) {
    return await this.payService.notify(req);
  }
}
