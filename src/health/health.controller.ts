import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

// Endpoint público para comprobar que la API está viva.
// Lo usan Docker (HEALTHCHECK) y la plataforma de despliegue.
@ApiTags('Salud')
@Controller('health')
export class HealthController {
  @Get()
  @ApiOperation({ summary: 'Estado de la API (público, sin autenticación)' })
  @ApiOkResponse({ schema: { example: { status: 'ok', timestamp: '2026-12-08T15:30:00.000Z' } } })
  estado() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }
}
