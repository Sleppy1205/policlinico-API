// ============================================
// main.ts
// Punto de entrada: levanta el servidor HTTP.
// La configuración global (prefijo /api, ValidationPipe, filtro de
// errores, interceptores) vive en common/configurar-app.ts y
// la documentación Swagger en common/swagger.ts.
// ============================================

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configurarApp } from './common/configurar-app';
import { configurarSwagger } from './common/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  configurarApp(app);
  configurarSwagger(app);

  const puerto = process.env.PORT ?? 3000;
  await app.listen(puerto);
  console.log(`🏥 API Policlínico ULEAM corriendo en: http://localhost:${puerto}/api`);
  console.log(`📘 Swagger (OpenAPI):               http://localhost:${puerto}/api/docs`);
}

bootstrap();
