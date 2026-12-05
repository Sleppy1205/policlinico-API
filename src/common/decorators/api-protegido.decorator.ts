import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiForbiddenResponse, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { ErrorRespuestaDto } from '../dto/error-respuesta.dto';

// Documenta en Swagger que un controlador exige token Bearer y rol.
export const ApiProtegido = () =>
  applyDecorators(
    ApiBearerAuth(),
    ApiUnauthorizedResponse({ description: 'Token ausente, inválido o expirado.', type: ErrorRespuestaDto }),
    ApiForbiddenResponse({ description: 'El rol del usuario no tiene permiso para esta operación.', type: ErrorRespuestaDto }),
  );
