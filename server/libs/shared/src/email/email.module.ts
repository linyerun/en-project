import { Module } from '@nestjs/common';
import { EmailService } from '@libs/shared/email/email.service.js';

@Module({
  providers: [EmailService],
  exports: [EmailService],
})
export class EmailModule {}
