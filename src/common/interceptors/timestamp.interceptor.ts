import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class TimestampInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const now = new Date();
    
    const userId = request.user?.userId; 

    if (request.method === 'POST') {
      request.body.createdAt = now;
      request.body.updatedAt = now;
      if (userId) {
          request.body.createdBy = userId;
      }
    } else if (request.method === 'PUT' || request.method === 'PATCH') {
      request.body.updatedAt = now;
      if (userId) {
          request.body.updatedBy = userId;
      }
    }

    return next.handle();
  }
}