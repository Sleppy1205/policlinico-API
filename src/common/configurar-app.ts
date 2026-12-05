import {
  ClassSerializerInterceptor, INestApplication, ValidationPipe,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { HttpExceptionFilter } from './filters/http-exception.filter';
import { LoggingInterceptor } from './interceptors/logging.interceptor';

// Configuración global compartida por main.ts y por las pruebas E2E,
// para que las pruebas ejerciten exactamente lo mismo que producción.
export function configurarApp(app: INestApplication): void {
  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }),
  );

  // Formato único de errores
  app.useGlobalFilters(new HttpExceptionFilter());

  // ClassSerializerInterceptor aplica @Exclude() (oculta el hash de password)
  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector)),
    new LoggingInterceptor(),
  );

  app.enableCors();
}
