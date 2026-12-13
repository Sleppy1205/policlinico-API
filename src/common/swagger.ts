import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

// Publica la documentación OpenAPI en  /api/docs
// (JSON del contrato en /api/docs-json). Llamar DESPUÉS de configurarApp().
//
// URLs documentadas en el selector "Servers" de Swagger:
//   - Local:       http://localhost:<PORT>
//   - Producción:  valor de PUBLIC_API_URL (sin el sufijo /api), si está definida
export function configurarSwagger(app: INestApplication): void {
  const builder = new DocumentBuilder()
    .setTitle('API Policlínico ULEAM')
    .setDescription(
      'API REST para pacientes, citas e historiales clínicos del Policlínico ULEAM. ' +
        'Autenticación JWT (Bearer) y autorización por roles: administrador, medico, recepcionista y paciente. ' +
        'Es consumida por el cliente web (React + Vite) del proyecto.',
    )
    .setVersion('4.0.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', description: 'Token obtenido en POST /api/auth/login' },
      'bearer',
    )
    .addServer(`http://localhost:${process.env.PORT ?? 3000}`, 'Local');

  if (process.env.PUBLIC_API_URL) {
    builder.addServer(process.env.PUBLIC_API_URL.replace(/\/+$/, ''), 'Producción');
  }

  const document = SwaggerModule.createDocument(app, builder.build());
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });
}
