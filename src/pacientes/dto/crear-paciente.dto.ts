// ============================================
// crear-paciente.dto.ts
// DTO para crear un paciente con validaciones.
// ============================================

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString, IsEmail, IsEnum, IsNotEmpty,
  Length, IsOptional, Matches,
} from 'class-validator';
import { Sexo } from '../paciente.entity';

export class CrearPacienteDto {

  @ApiProperty({ example: 'Juan Pérez', minLength: 2, maxLength: 100 })
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio.' })
  @Length(2, 100, { message: 'El nombre debe tener entre 2 y 100 caracteres.' })
  nombre: string;

  @ApiProperty({ example: '1300000002', description: 'Cédula de 10 dígitos (única).' })
  @IsString()
  @IsNotEmpty({ message: 'La cédula es obligatoria.' })
  @Length(10, 10, { message: 'La cédula debe tener exactamente 10 dígitos.' })
  @Matches(/^\d+$/, { message: 'La cédula debe contener solo números.' })
  cedula: string;

  @ApiProperty({ example: '0987654321', description: 'Entre 7 y 15 dígitos.' })
  @IsString()
  @IsNotEmpty({ message: 'El teléfono es obligatorio.' })
  @Matches(/^\d{7,15}$/, { message: 'El teléfono debe contener entre 7 y 15 dígitos numéricos.' })
  telefono: string;

  @ApiProperty({ example: 'juan@email.com' })
  @IsEmail({}, { message: 'El correo electrónico no es válido.' })
  @IsNotEmpty({ message: 'El correo es obligatorio.' })
  email: string;

  @ApiProperty({ example: '1990-05-15', description: 'Formato YYYY-MM-DD.' })
  @IsString()
  @IsNotEmpty({ message: 'La fecha de nacimiento es obligatoria.' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'La fecha de nacimiento debe tener el formato YYYY-MM-DD.' })
  fechaNac: string;

  @ApiProperty({ enum: Sexo, example: Sexo.MASCULINO })
  @IsEnum(Sexo, { message: 'El sexo debe ser: masculino o femenino.' })
  sexo: Sexo;

  @ApiPropertyOptional({ example: 'Penicilina' })
  @IsOptional()
  @IsString()
  alergias?: string;
}
