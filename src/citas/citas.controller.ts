import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, ParseIntPipe, HttpCode, HttpStatus, UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiNotFoundResponse,
  ApiOkResponse, ApiOperation, ApiParam, ApiTags,
} from '@nestjs/swagger';
import { CitasService }       from './citas.service';
import { CrearCitaDto }       from './dto/crear-cita.dto';
import { ActualizarCitaDto }  from './dto/actualizar-cita.dto';
import { Cita } from './cita.entity';
import { JwtAuthGuard }       from '../auth/guards/jwt-auth.guard';
import { RolesGuard }         from '../auth/guards/roles.guard';
import { Roles }              from '../auth/decorators/roles.decorator';
import { UsuarioActual }      from '../auth/decorators/usuario-actual.decorator';
import { UsuarioAutenticado } from '../auth/interfaces/usuario-autenticado.interface';
import { RolUsuario }         from '../usuarios/usuario.entity';
import { ApiProtegido }       from '../common/decorators/api-protegido.decorator';
import { ErrorRespuestaDto }  from '../common/dto/error-respuesta.dto';

const { ADMINISTRADOR, MEDICO, RECEPCIONISTA, PACIENTE } = RolUsuario;

const EJEMPLO_CITA = {
  id: 1,
  paciente: { id: 1, nombre: 'Juan Pérez', cedula: '1300000002' },
  medico: { id: 2, nombre: 'Dra. Ana Torres', rol: 'medico' },
  fecha: '2026-12-01', hora: '09:00', motivo: 'Control general', estado: 'pendiente',
  creadoEn: '2026-11-28T15:00:00.000Z',
};

@ApiTags('Citas')
@ApiProtegido()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('citas')
export class CitasController {

  constructor(private readonly citasService: CitasService) {}

  @Get()
  @Roles(ADMINISTRADOR, MEDICO, RECEPCIONISTA)
  @ApiOperation({ summary: 'Listar todas las citas' })
  @ApiOkResponse({ schema: { example: [EJEMPLO_CITA] } })
  async obtenerTodos(): Promise<Cita[]> {
    return this.citasService.obtenerTodos();
  }

  // Debe declararse ANTES de ':id' para que "mis-citas" no se interprete como un ID.
  @Get('mis-citas')
  @Roles(PACIENTE)
  @ApiOperation({ summary: 'Citas del paciente autenticado (se enlaza por su correo)' })
  @ApiOkResponse({ schema: { example: [EJEMPLO_CITA] } })
  async misCitas(@UsuarioActual() usuario: UsuarioAutenticado): Promise<Cita[]> {
    return this.citasService.obtenerMisCitas(usuario.email);
  }

  @Get(':id')
  @Roles(ADMINISTRADOR, MEDICO, RECEPCIONISTA)
  @ApiOperation({ summary: 'Obtener una cita por ID' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiOkResponse({ schema: { example: EJEMPLO_CITA } })
  @ApiNotFoundResponse({ description: 'La cita no existe.', type: ErrorRespuestaDto })
  async obtenerPorId(@Param('id', ParseIntPipe) id: number): Promise<Cita> {
    return this.citasService.obtenerPorId(id);
  }

  @Post()
  @Roles(ADMINISTRADOR, RECEPCIONISTA)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Agendar una cita' })
  @ApiCreatedResponse({ schema: { example: EJEMPLO_CITA } })
  @ApiBadRequestResponse({ description: 'Datos inválidos o el ID indicado no es un médico.', type: ErrorRespuestaDto })
  @ApiNotFoundResponse({ description: 'Paciente o médico inexistente.', type: ErrorRespuestaDto })
  @ApiConflictResponse({ description: 'El médico ya tiene una cita en esa fecha y hora.', type: ErrorRespuestaDto })
  async crear(@Body() dto: CrearCitaDto): Promise<Cita> {
    return this.citasService.crear(dto);
  }

  // Un médico solo puede modificar SUS citas (regla de recurso propio en el servicio).
  @Patch(':id')
  @Roles(ADMINISTRADOR, RECEPCIONISTA, MEDICO)
  @ApiOperation({ summary: 'Actualizar una cita (el médico solo las propias)' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiOkResponse({ schema: { example: { ...EJEMPLO_CITA, estado: 'confirmada' } } })
  @ApiBadRequestResponse({ description: 'Datos inválidos.', type: ErrorRespuestaDto })
  @ApiNotFoundResponse({ description: 'La cita no existe.', type: ErrorRespuestaDto })
  @ApiConflictResponse({ description: 'Choque de horario del médico.', type: ErrorRespuestaDto })
  async actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarCitaDto,
    @UsuarioActual() usuario: UsuarioAutenticado,
  ): Promise<Cita> {
    return this.citasService.actualizar(id, dto, usuario);
  }

  @Delete(':id')
  @Roles(ADMINISTRADOR)
  @ApiOperation({ summary: 'Eliminar una cita (solo administrador)' })
  @ApiParam({ name: 'id', example: 1 })
  @ApiOkResponse({ schema: { example: { mensaje: 'Cita con ID 1 eliminada correctamente.' } } })
  @ApiNotFoundResponse({ description: 'La cita no existe.', type: ErrorRespuestaDto })
  async eliminar(@Param('id', ParseIntPipe) id: number): Promise<{ mensaje: string }> {
    return this.citasService.eliminar(id);
  }
}
