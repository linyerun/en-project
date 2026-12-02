import { Injectable } from '@nestjs/common';
import { PrismaService } from '@libs/shared';

@Injectable()
export class AiService {
  ping(): string {
    return 'pong';
  }
}
