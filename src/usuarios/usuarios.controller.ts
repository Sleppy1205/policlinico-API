// ============================================
// usuarios.controller.ts
// Gestión de cuentas del sistema: SOLO administrador.
// ============================================

import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, ParseIntPipe, HttpCode, HttpStatus, UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiNotFoundResponse,
  ApiOkResponse, ApiOperation, ApiParam, ApiTags,
} from '@nestjs/swagger';
import { UsuariosService }      from './usuarios.service';
import { CrearUsuarioDto }      from './dto/crear-usuario.dto';
import { ActualizarUsuarioDto } from './dto/actualizar-usuario.dto';
import { RolUsuario }           from './usuario.entity';
import { JwtAuthGuard }         from '../auth/guards/jwt-auth.guard';
import { RolesGuard }           from '../auth/guards/roles.guard';
import { Roles }                from '../auth/decorators/roles.decorator';
import { ApiProtegido }         from '../common/decorators/api-protegido.decorator';
import { ErrorRespuestaDto }    from '../common/dto/error-respuesta.dto';

const EJEMPLO_USUARIO = {
  id: 2, nombre: 'Dra. Ana Torres', cedula: '1300000001', email: 'ana@uleam.edu.ec',
  rol: 'medico', activo: true, creadoEn: '2026-11-28T15:00:00.000Z', actualizadoEn: '2026-11-28T15:00:00.000Z',
};

@ApiTags('Usuarios')
@ApiProtegido()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RolUsuario.ADMINISTRADOR) // Todo el controlador: solo administrador
@Controller('usuarios')
export class UsuariosController {

  constructor(private readonly usuariosService: UsuariosService) {}

  @Get()
  @ApiOperation({ summary: 'Listar usuarios (solo administrador)' })
  @ApiOkResponse({ description: 'Lista de usuarios (sin contraseña).', schema: { example: [EJEMPLO_USUARIO] } })
  obtenerTodos() {
    return this.usuariosService.obtenerTodos();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener un usuario por ID (solo administrador)' })
  @ApiParam({ name: 'id', example: 2 })
  @ApiOkResponse({ schema: { example: EJEMPLO_USUARIO } })
  @ApiNotFoundResponse({ description: 'El usuario no existe.', type: ErrorRespuestaDto })
  obtenerPorId(@Param('id', ParseIntPipe) id: number) {
    return this.usuariosService.obtenerPorId(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Crear usuario con cualquier rol (solo administrador)' })
  @ApiCreatedResponse({ schema: { example: EJEMPLO_USUARIO } })
  @ApiBadRequestResponse({ description: 'Datos inválidos.', type: ErrorRespuestaDto })
  @ApiConflictResponse({ description: 'Correo o cédula ya registrados.', type: ErrorRespuestaDto })
  crear(@Body() dto: CrearUsuarioDto) {
    return this.usuariosService.crear(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar parcialmente un usuario (solo administrador)' })
  @ApiParam({ name: 'id', example: 2 })
  @ApiOkResponse({ schema: { example: EJEMPLO_USUARIO } })
  @ApiBadRequestResponse({ description: 'Datos inválidos.', type: ErrorRespuestaDto })
  @ApiNotFoundResponse({ description: 'El usuario no existe.', type: ErrorRespuestaDto })
  @ApiConflictResponse({ description: 'Correo o cédula en uso por otro usuario.', type: ErrorRespuestaDto })
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarUsuarioDto,
  ) {
    return this.usuariosService.actualizar(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar un usuario (solo administrador)' })
  @ApiParam({ name: 'id', example: 2 })
  @ApiOkResponse({ schema: { example: { mensaje: 'Usuario con ID 2 eliminado correctamente.' } } })
  @ApiNotFoundResponse({ description: 'El usuario no existe.', type: ErrorRespuestaDto })
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.usuariosService.eliminar(id);
  }
}
