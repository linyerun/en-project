import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { WordBookService } from './word-book.service.js';
import type { WordQuery } from '@en/common';
import { AuthGuard } from '@libs/shared';

@Controller('word-book')
export class WordBookController {
  constructor(private readonly wordBookService: WordBookService) {}

  // @UseGuards(AuthGuard)
  @Get()
  async findAll(@Query() query: WordQuery) {
    return await this.wordBookService.findAll(query);
  }
}
