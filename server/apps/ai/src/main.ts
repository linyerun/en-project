import { NestFactory } from '@nestjs/core';
import { AiModule } from './ai.module.js';
import {
  InterceptorInterceptor,
  InterceptorExceptionFilter,
} from '@libs/shared';
import { Config } from '@en/config';
import { VersioningType } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AiModule);
  app.useGlobalInterceptors(new InterceptorInterceptor());
  app.useGlobalFilters(new InterceptorExceptionFilter());
  app.setGlobalPrefix('/api/ai'); // 全局前缀
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' }); //设置版本号v1
  await app.listen(process.env.PORT ?? Config.ports.ai);
}
await bootstrap();
