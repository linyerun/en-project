import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { digestQueueName } from './digest.const.js';
import { DigestService } from './digest.service.js';
import { EmailService } from '@libs/shared';
import dayjs from 'dayjs';

@Processor(digestQueueName.name)
export class DigestProcessor extends WorkerHost {
  constructor(
    private readonly digestService: DigestService,
    private readonly emailService: EmailService,
  ) {
    super();
  }

  async process(job: Job) {
    if (job.name === digestQueueName.task.emailDigest) {
      const { text, email, ...rest } = job.data;
      console.log(
        `[${digestQueueName.task.emailDigest}-Job]被触发, 触发时间: ${dayjs(Date.now()).format('YYYY-MM-DD HH:mm:ss')}， job内部信息: ${JSON.stringify({ ...rest, email })}`,
      );
      await this.emailService.sendEmail(email, '每日单词记忆报告', text);
    }

    if (job.name === digestQueueName.task.everyDayDigest) {
      console.log(
        `[${digestQueueName.task.everyDayDigest}-Job]被触发, 触发时间: ${dayjs(Date.now()).format('YYYY-MM-DD HH:mm:ss')}`,
      );
      await this.digestService.handleEmailDigest();
    }
  }
}
