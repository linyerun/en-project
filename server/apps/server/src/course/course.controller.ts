import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { CourseService } from './course.service.js';
import { AuthGuard } from '@libs/shared/auth/auth.guard.js';
import type { Request } from 'express';

@Controller('course')
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  @Get('list')
  async findAll() {
    return await this.courseService.findAll();
  }

  @UseGuards(AuthGuard)
  @Get('me')
  async findMyCourses(@Req() req: Request) {
    return await this.courseService.findMyCourses(req.user.userId);
  }
}
