import {
  ClassSerializerInterceptor, INestApplication, ValidationPipe,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { HttpExceptionFilter } from './filters/http-exception.filter';
import { LoggingInterceptor } from './interceptors/logging.interceptor';

// Orígenes permitidos por CORS, tomados de la variable de entorno CORS_ORIGINS
// (lista separada por comas). Ejemplo:
//   CORS_ORIGINS=http://localhost:5173,https://policlinico-client.onrender.com
// Si la variable no está definida se permite cualquier origen (solo para desarrollo).
export function obtenerOrigenesCors(): string[] {
  return (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((origen) => origen.trim())
    .filter(Boolean);
}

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

  // CORS configurable por entorno (Etapa 4)
  const origenes = obtenerOrigenesCors();
  app.enableCors({
    origin: origenes.length > 0 ? origenes : true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 600,
  });
}
