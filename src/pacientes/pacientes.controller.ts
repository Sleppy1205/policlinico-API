// ============================================
// Controlador de Pacientes (recurso principal).
// Todas las rutas exigen JWT + rol (ya no hay rutas públicas de datos clínicos).
// ============================================

import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, Query, ParseIntPipe,
  HttpCode, HttpStatus, UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiNotFoundResponse,
  ApiOkResponse, ApiOperation, ApiParam, ApiTags,
} from '@nestjs/swagger';
import { PacientesService }      from './pacientes.service';
import { CrearPacienteDto }      from './dto/crear-paciente.dto';
import { ActualizarPacienteDto } from './dto/actualizar-paciente.dto';
import { QueryPacienteDto }      from './dto/query-paciente.dto';
import { JwtAuthGuard }          from '../auth/guards/jwt-auth.guard';
import { RolesGuard }            from '../auth/guards/roles.guard';
import { Roles }                 from '../auth/decorators/roles.decorator';
import { RolUsuario }            from '../usuarios/usuario.entity';
import { ApiProtegido }          from '../common/decorators/api-protegido.decorator';
import { ErrorRespuestaDto }     from '../common/dto/error-respuesta.dto';

const { ADMINISTRADOR, MEDICO, RECEPCIONISTA } = RolUsuario;

const EJEMPLO_PACIENTE = {
  id: 1, nombre: 'Juan Pérez', cedula: '1300000002', telefono: '0987654321',
  email: 'juan@email.com', fechaNac: '1990-05-15', sexo: 'masculino', alergias: 'Penicilina',
  creadoEn: '2026-11-28T15:00:00.000Z', actualizadoEn: '2026-11-28T15:00:00.000Z',
};

@ApiTags('Pacientes')
@ApiProtegido()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('pacientes')
export class PacientesController {

  constructor(private readonly pacientesService: PacientesService) {}

  // GET /api/pacientes?page=1&limit=5&search=Juan&orderBy=nombre&orderDir=ASC
  @Get()
  @Roles(ADMINISTRADOR, MEDICO, RECEPCIONISTA)
  @ApiOperation({ summary: 'Listar pacientes con paginación, búsqueda y orden' })
  @ApiOkResponse({
    description: 'Página de pacientes.',
    schema: { example: { data: [EJEMPLO_PACIENTE], total: 1, page: 1, limit: 10, totalPages: 1 } },
  })
  @ApiBadRequestResponse({ description: 'Parámetros de consulta inválidos.', type: ErrorRespuestaDto })
  obtenerTodos(@Query() query: QueryPacienteDto) {
    return this.pacientesService.obtenerTodos(query);
  }

  @Get(':id')
  @Roles(ADMINISTRADOR, MEDICO, RECEPCIONISTA)
  @ApiOperation({ summary: 'Obtener un paciente por ID' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiOkResponse({ schema: { example: EJEMPLO_PACIENTE } })
  @ApiNotFoundResponse({ description: 'El paciente no existe.', type: ErrorRespuestaDto })
  obtenerPorId(@Param('id', ParseIntPipe) id: number) {
    return this.pacientesService.obtenerPorId(id);
  }

  @Post()
  @Roles(ADMINISTRADOR, RECEPCIONISTA)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registrar un paciente' })
  @ApiCreatedResponse({ schema: { example: EJEMPLO_PACIENTE } })
  @ApiBadRequestResponse({ description: 'Datos inválidos.', type: ErrorRespuestaDto })
  @ApiConflictResponse({ description: 'Ya existe un paciente con esa cédula.', type: ErrorRespuestaDto })
  crear(@Body() dto: CrearPacienteDto) {
    return this.pacientesService.crear(dto);
  }

  @Patch(':id')
  @Roles(ADMINISTRADOR, RECEPCIONISTA)
  @ApiOperation({ summary: 'Actualizar parcialmente un paciente' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiOkResponse({ schema: { example: EJEMPLO_PACIENTE } })
  @ApiBadRequestResponse({ description: 'Datos inválidos.', type: ErrorRespuestaDto })
  @ApiNotFoundResponse({ description: 'El paciente no existe.', type: ErrorRespuestaDto })
  @ApiConflictResponse({ description: 'La cédula pertenece a otro paciente.', type: ErrorRespuestaDto })
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarPacienteDto,
  ) {
    return this.pacientesService.actualizar(id, dto);
  }

  @Delete(':id')
  @Roles(ADMINISTRADOR)
  @ApiOperation({ summary: 'Eliminar un paciente (solo administrador)' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiOkResponse({ schema: { example: { mensaje: 'Paciente con ID 1 eliminado correctamente.' } } })
  @ApiNotFoundResponse({ description: 'El paciente no existe.', type: ErrorRespuestaDto })
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.pacientesService.eliminar(id);
  }
}
