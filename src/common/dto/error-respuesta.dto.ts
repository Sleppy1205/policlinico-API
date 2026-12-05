import { ApiProperty } from '@nestjs/swagger';

// Esquema documentado (Swagger) del formato único de errores de la API.
export class ErrorRespuestaDto {
  @ApiProperty({ example: 404 })
  statusCode: number;

  @ApiProperty({ example: 'Not Found' })
  error: string;

  @ApiProperty({
    description: 'Mensaje de error (texto o lista de textos cuando falla la validación).',
    example: 'Paciente con ID 99 no encontrado.',
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
  })
  message: string | string[];

  @ApiProperty({ example: '/api/pacientes/99' })
  path: string;

  @ApiProperty({ example: 'GET' })
  method: string;

  @ApiProperty({ example: '2026-11-28T15:30:00.000Z' })
  timestamp: string;
}
