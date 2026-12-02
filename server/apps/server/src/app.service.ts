import { Injectable } from '@nestjs/common';
import { PrismaService } from '@libs/shared';

@Injectable()
export class AppService {
  ping(): string {
    return 'pong';
  }
}
