import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiBearerAuth, ApiConflictResponse, ApiCreatedResponse,
  ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { UsuarioActual } from './decorators/usuario-actual.decorator';
import { UsuarioAutenticado } from './interfaces/usuario-autenticado.interface';
import { ErrorRespuestaDto } from '../common/dto/error-respuesta.dto';

const EJEMPLO_AUTH = {
  access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  usuario: {
    id: 1, nombre: 'Juan Pérez', cedula: '1300000005', email: 'juan@email.com',
    rol: 'paciente', activo: true,
  },
};

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registro público (crea siempre un usuario con rol paciente)' })
  @ApiCreatedResponse({ description: 'Usuario creado y token JWT.', schema: { example: EJEMPLO_AUTH } })
  @ApiBadRequestResponse({ description: 'Datos inválidos o propiedades no permitidas (rol, activo).', type: ErrorRespuestaDto })
  @ApiConflictResponse({ description: 'Correo o cédula ya registrados.', type: ErrorRespuestaDto })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Iniciar sesión y obtener el token JWT' })
  @ApiOkResponse({ description: 'Token JWT y datos del usuario.', schema: { example: EJEMPLO_AUTH } })
  @ApiBadRequestResponse({ description: 'Datos inválidos.', type: ErrorRespuestaDto })
  @ApiUnauthorizedResponse({ description: 'Credenciales inválidas o usuario desactivado.', type: ErrorRespuestaDto })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('perfil')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Datos del usuario autenticado (cualquier rol)' })
  @ApiOkResponse({ schema: { example: { id: 1, email: 'juan@email.com', rol: 'paciente' } } })
  @ApiUnauthorizedResponse({ description: 'Token ausente, inválido o expirado.', type: ErrorRespuestaDto })
  perfil(@UsuarioActual() usuario: UsuarioAutenticado) {
    return usuario;
  }
}
