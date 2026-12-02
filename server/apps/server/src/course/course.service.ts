import { Injectable } from '@nestjs/common';
import { PrismaService, ResponseService } from '@libs/shared';
import { TradeStatus } from '@libs/shared/generated/prisma/enums.js';

@Injectable()
export class CourseService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly response: ResponseService,
  ) {}

  async findAll() {
    const courses = await this.prisma.course.findMany();
    const list = courses.map((item) => {
      const { createdAt, updatedAt, ...rest } = item;
      return {
        ...rest,
        price: item.price.toFixed(2), // 避免精度丢失
      };
    });
    return this.response.success(list);
  }

  async findMyCourses(userId: string) {
    const courseRecords = await this.prisma.courseRecord.findMany({
      where: {
        userId: userId,
        paymentRecord: {
          tradeStatus: TradeStatus.TRADE_SUCCESS,
        },
      },
      include: {
        course: true,
      },
    });
    const list = courseRecords.map((item) => ({
      ...item.course,
      price: item.course.price.toFixed(2),
    }));
    return this.response.success(list);
  }
}
