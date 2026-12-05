import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

// Publica la documentación OpenAPI en  http://localhost:3000/api/docs
// (JSON del contrato en /api/docs-json). Llamar DESPUÉS de configurarApp().
export function configurarSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('API Policlínico ULEAM')
    .setDescription(
      'API REST para pacientes, citas e historiales clínicos del Policlínico ULEAM. ' +
        'Autenticación JWT (Bearer) y autorización por roles: administrador, medico, recepcionista y paciente.',
    )
    .setVersion('3.0.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', description: 'Token obtenido en POST /api/auth/login' },
      'bearer',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });
}
