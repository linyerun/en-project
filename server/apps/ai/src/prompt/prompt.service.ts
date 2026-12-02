import { Injectable } from '@nestjs/common';
import { ResponseService } from '@libs/shared';
import { chatMode } from './prompt.mode.js';

@Injectable()
export class PromptService {
  constructor(private readonly responseService: ResponseService) {}

  findAll() {
    return this.responseService.success(
      chatMode.map((item) => ({
        id: item.id,
        label: item.label,
        role: item.role,
      })),
    );
  }
}
