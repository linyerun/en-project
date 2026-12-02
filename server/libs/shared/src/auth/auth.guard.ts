import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import type { Request } from 'express';
import { AuthService } from '../../../../apps/server/src/auth/auth.service.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest<Request>(); //读取req
    const headers = request.headers; //读取请求头
    if (!headers.authorization) {
      throw new UnauthorizedException('请您先登录'); //401
    }
    const token = headers.authorization.split(' ')[1];
    try {
      (request as any).user = this.authService.verifyToken(token); // payload 存储到自定义属性当中
    } catch (error) {
      throw new UnauthorizedException('token已过期或无效'); // 401
    }
    if ((request as any).user.tokenType !== 'access') {
      throw new UnauthorizedException('token已过期或无效'); // 401
    }
    return true;
  }
}
