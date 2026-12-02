import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import {
  InterceptorExceptionFilter,
  InterceptorInterceptor,
} from '@libs/shared';
import { Config } from '@en/config';
import { VersioningType } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalInterceptors(new InterceptorInterceptor());
  app.useGlobalFilters(new InterceptorExceptionFilter());
  app.setGlobalPrefix('api'); //设置全局前缀
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' }); //设置版本号v1
  await app.listen(process.env.PORT ?? Config.ports.server);
}
await bootstrap();
