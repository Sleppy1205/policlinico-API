// ============================================
// crear-usuario.dto.ts
// DTO para crear usuarios (solo administrador).
// ============================================

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString, IsEmail, IsEnum, IsBoolean,
  IsNotEmpty, Length, MinLength, IsOptional,
} from 'class-validator';
import { RolUsuario } from '../usuario.entity';

export class CrearUsuarioDto {

  @ApiProperty({ example: 'Dra. Ana Torres', minLength: 2, maxLength: 100 })
  @IsString({ message: 'El nombre debe ser texto.' })
  @IsNotEmpty({ message: 'El nombre es obligatorio.' })
  @Length(2, 100, { message: 'El nombre debe tener entre 2 y 100 caracteres.' })
  nombre: string;

  @ApiProperty({ example: '1300000001', description: 'Cédula de 10 caracteres (única).' })
  @IsString({ message: 'La cédula debe ser texto.' })
  @IsNotEmpty({ message: 'La cédula es obligatoria.' })
  @Length(10, 10, { message: 'La cédula debe tener exactamente 10 caracteres.' })
  cedula: string;

  @ApiProperty({ example: 'ana@uleam.edu.ec', description: 'Correo (único).' })
  @IsEmail({}, { message: 'El correo electrónico no tiene un formato válido.' })
  @IsNotEmpty({ message: 'El correo es obligatorio.' })
  email: string;

  @ApiProperty({ example: '123456', minLength: 6 })
  @IsString()
  @IsNotEmpty({ message: 'La contraseña es obligatoria.' })
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres.' })
  password: string;

  @ApiProperty({ enum: RolUsuario, example: RolUsuario.MEDICO })
  @IsEnum(RolUsuario, {
    message: 'El rol debe ser: administrador, medico, recepcionista o paciente.',
  })
  rol: RolUsuario;

  @ApiPropertyOptional({ example: true, default: true })
  @IsOptional()
  @IsBoolean({ message: 'El campo activo debe ser true o false.' })
  activo?: boolean;
}
