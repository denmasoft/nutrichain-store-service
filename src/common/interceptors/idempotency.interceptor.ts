import { Injectable, NestInterceptor, ExecutionContext, CallHandler, ConflictException } from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';

const idempotencyCache = new Map<string, any>();

@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const idempotencyKey = request.headers['idempotency-key'];

    if (request.method !== 'POST' || !idempotencyKey) {
      return next.handle();
    }

    if (idempotencyCache.has(idempotencyKey)) {
      const cachedResponse = idempotencyCache.get(idempotencyKey);
      if (cachedResponse.status === 'pending') {
          throw new ConflictException('A request with this idempotency key is already in progress.');
      }
      return of(cachedResponse.data);
    }
    
    idempotencyCache.set(idempotencyKey, { status: 'pending' });
    // Cleanup cache after 5 minutes
    setTimeout(() => idempotencyCache.delete(idempotencyKey), 5 * 60 * 1000);

    return next.handle().pipe(
      tap(response => {
        idempotencyCache.set(idempotencyKey, { status: 'completed', data: response });
      }),
    );
  }
}