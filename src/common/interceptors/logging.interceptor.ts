import {
  CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { Observable, tap } from 'rxjs';

// Interceptor global con una sola responsabilidad: registrar cada petición
// atendida con éxito (método, ruta, código HTTP y duración en ms).
// No modifica la respuesta ni captura errores (de eso se encarga el filtro).
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const req = http.getRequest<Request>();
    const res = http.getResponse<Response>();
    const inicio = Date.now();

    return next
      .handle()
      .pipe(
        tap(() =>
          this.logger.log(`${req.method} ${req.originalUrl} ${res.statusCode} - ${Date.now() - inicio}ms`),
        ),
      );
  }
}
