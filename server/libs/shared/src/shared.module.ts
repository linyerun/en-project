import { Global, Module } from '@nestjs/common';
import { SharedService } from './shared.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ResponseModule } from '@libs/shared/response/response.module.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { MinioModule } from '@libs/shared/minio/minio.module.js';
import { PayModule } from './pay/pay.module.js';
import { EmailService } from './email/email.service.js';
import { EmailModule } from './email/email.module.js';
import { BullModule } from '@nestjs/bullmq';

@Global()
@Module({
  imports: [
    PrismaModule,
    ResponseModule,
    MinioModule,
    ConfigModule.forRoot({
      isGlobal: true, //全局配置
      envFilePath: '.env', //环境变量文件
    }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('SECRET_KEY'), //秘钥
        signOptions: { expiresIn: 10 }, // 10秒过期 方便测试
      }),
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get('REDIS_HOST'),
          port: Number(configService.get('REDIS_PORT')),
          password: configService.get('REDIS_PASSWORD'),
        },
      }),
    }),
    PayModule,
    EmailModule,
  ],
  providers: [SharedService],
  exports: [
    SharedService,
    PrismaModule,
    ResponseModule,
    ConfigModule,
    JwtModule,
    BullModule,
    MinioModule,
    PayModule,
    EmailModule,
  ],
})
export class SharedModule {}
