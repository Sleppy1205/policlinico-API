// ============================================
// historiales.controller.ts
// Historiales clínicos: información sensible.
// Solo médicos (autores) y administrador.
// ============================================

import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, ParseIntPipe, HttpCode, HttpStatus, UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiCreatedResponse, ApiNotFoundResponse,
  ApiOkResponse, ApiOperation, ApiParam, ApiTags,
} from '@nestjs/swagger';
import { HistorialesService }     from './historiales.service';
import { CrearHistorialDto }      from './dto/crear-historial.dto';
import { ActualizarHistorialDto } from './dto/actualizar-historial.dto';
import { JwtAuthGuard }           from '../auth/guards/jwt-auth.guard';
import { RolesGuard }             from '../auth/guards/roles.guard';
import { Roles }                  from '../auth/decorators/roles.decorator';
import { UsuarioActual }          from '../auth/decorators/usuario-actual.decorator';
import { UsuarioAutenticado }     from '../auth/interfaces/usuario-autenticado.interface';
import { RolUsuario }             from '../usuarios/usuario.entity';
import { ApiProtegido }           from '../common/decorators/api-protegido.decorator';
import { ErrorRespuestaDto }      from '../common/dto/error-respuesta.dto';

const { ADMINISTRADOR, MEDICO } = RolUsuario;

const EJEMPLO_HISTORIAL = {
  id: 1,
  paciente: { id: 1, nombre: 'Juan Pérez', cedula: '1300000002' },
  medico: { id: 2, nombre: 'Dra. Ana Torres', rol: 'medico' },
  fecha: '2026-12-01', sintomas: 'Dolor de cabeza y fiebre', diagnostico: 'Cuadro viral',
  tratamiento: 'Reposo e hidratación', creadoEn: '2026-11-28T15:00:00.000Z',
};

@ApiTags('Historiales')
@ApiProtegido()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('historiales')
export class HistorialesController {

  constructor(private readonly historialesService: HistorialesService) {}

  @Get()
  @Roles(ADMINISTRADOR, MEDICO)
  @ApiOperation({ summary: 'Listar historiales clínicos (administrador y médicos)' })
  @ApiOkResponse({ schema: { example: [EJEMPLO_HISTORIAL] } })
  obtenerTodos() {
    return this.historialesService.obtenerTodos();
  }

  @Get(':id')
  @Roles(ADMINISTRADOR, MEDICO)
  @ApiOperation({ summary: 'Obtener un historial por ID' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiOkResponse({ schema: { example: EJEMPLO_HISTORIAL } })
  @ApiNotFoundResponse({ description: 'El historial no existe.', type: ErrorRespuestaDto })
  obtenerPorId(@Param('id', ParseIntPipe) id: number) {
    return this.historialesService.obtenerPorId(id);
  }

  @Post()
  @Roles(MEDICO)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registrar un historial (solo médicos, a su propio nombre)' })
  @ApiCreatedResponse({ schema: { example: EJEMPLO_HISTORIAL } })
  @ApiBadRequestResponse({ description: 'Datos inválidos o el usuario indicado no es médico.', type: ErrorRespuestaDto })
  @ApiNotFoundResponse({ description: 'Paciente o médico inexistente.', type: ErrorRespuestaDto })
  crear(@Body() dto: CrearHistorialDto, @UsuarioActual() usuario: UsuarioAutenticado) {
    return this.historialesService.crear(dto, usuario);
  }

  @Patch(':id')
  @Roles(MEDICO, ADMINISTRADOR)
  @ApiOperation({ summary: 'Actualizar un historial (el médico solo los propios)' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiOkResponse({ schema: { example: EJEMPLO_HISTORIAL } })
  @ApiBadRequestResponse({ description: 'Datos inválidos.', type: ErrorRespuestaDto })
  @ApiNotFoundResponse({ description: 'El historial no existe.', type: ErrorRespuestaDto })
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarHistorialDto,
    @UsuarioActual() usuario: UsuarioAutenticado,
  ) {
    return this.historialesService.actualizar(id, dto, usuario);
  }

  @Delete(':id')
  @Roles(MEDICO, ADMINISTRADOR)
  @ApiOperation({ summary: 'Eliminar un historial (el médico solo los propios)' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiOkResponse({ schema: { example: { mensaje: 'Historial con ID 1 eliminado correctamente.' } } })
  @ApiNotFoundResponse({ description: 'El historial no existe.', type: ErrorRespuestaDto })
  eliminar(@Param('id', ParseIntPipe) id: number, @UsuarioActual() usuario: UsuarioAutenticado) {
    return this.historialesService.eliminar(id, usuario);
  }
}
