import { Module } from '@nestjs/common';
import { WordBookService } from './word-book.service.js';
import { WordBookController } from './word-book.controller.js';

@Module({
  controllers: [WordBookController],
  providers: [WordBookService],
})
export class WordBookModule {}
