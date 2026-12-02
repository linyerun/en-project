import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { UserModule } from './user/user.module.js';
import { SharedModule } from '@libs/shared'; // 这个模块的全部导出都是放在index.ts上的
import { WordBookModule } from './word-book/word-book.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CourseModule } from './course/course.module.js';
import { PayModule } from './pay/pay.module.js';
import { SocketModule } from './socket/socket.module.js';
import { LearnModule } from './learn/learn.module.js';
import { TrackerModule } from './tracker/tracker.module.js';

@Module({
  imports: [
    UserModule,
    SharedModule,
    WordBookModule,
    AuthModule,
    CourseModule,
    PayModule,
    SocketModule,
    LearnModule,
    TrackerModule,
  ],
  controllers: [AppController],
  providers: [AppService, SocketModule],
})
export class AppModule {}
