import {
  ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';

// Filtro global: TODA respuesta de error de la API sale con el mismo formato
//   { statusCode, error, message, path, method, timestamp }
// - HttpException (400, 401, 403, 404, 409...) → conserva su código y mensaje.
// - Cualquier otro error (bug, fallo de BD...) → 500 con mensaje genérico al cliente,
//   PERO se registra completo (con stack) en el log: no se oculta el error de programación.
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    let statusCode = 500;
    let error = 'Internal Server Error';
    let message: string | string[] = 'Error interno del servidor.';

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const cuerpo = exception.getResponse();
      if (typeof cuerpo === 'string') {
        message = cuerpo;
        error = exception.name;
      } else {
        const c = cuerpo as { message?: string | string[]; error?: string };
        message = c.message ?? exception.message;
        error = c.error ?? exception.name;
      }
    }

    if (statusCode >= 500) {
      const detalle = exception instanceof Error ? exception.stack : String(exception);
      this.logger.error(`${req.method} ${req.url} -> ${statusCode}`, detalle);
    } else {
      this.logger.warn(`${req.method} ${req.url} -> ${statusCode}`);
    }

    res.status(statusCode).json({
      statusCode,
      error,
      message,
      path: req.url,
      method: req.method,
      timestamp: new Date().toISOString(),
    });
  }
}
