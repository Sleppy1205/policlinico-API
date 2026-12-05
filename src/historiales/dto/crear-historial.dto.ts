// ============================================
// crear-historial.dto.ts
// DTO para registrar un diagnóstico/historial clínico.
// ============================================

import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt, IsPositive, IsString, IsNotEmpty, Matches,
} from 'class-validator';

export class CrearHistorialDto {

  @ApiProperty({ example: 1, description: 'ID del paciente.' })
  @IsInt({ message: 'El ID del paciente debe ser un número entero.' })
  @IsPositive()
  pacienteId: number;

  @ApiProperty({ example: 2, description: 'ID del médico autor. Debe ser el del médico autenticado.' })
  @IsInt({ message: 'El ID del médico debe ser un número entero.' })
  @IsPositive()
  medicoId: number;

  @ApiProperty({ example: '2026-12-01', description: 'Formato YYYY-MM-DD.' })
  @IsString()
  @IsNotEmpty({ message: 'La fecha es obligatoria.' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'La fecha debe tener formato YYYY-MM-DD.' })
  fecha: string;

  @ApiProperty({ example: 'Dolor de cabeza y fiebre' })
  @IsString()
  @IsNotEmpty({ message: 'Los síntomas son obligatorios.' })
  sintomas: string;

  @ApiProperty({ example: 'Cuadro viral' })
  @IsString()
  @IsNotEmpty({ message: 'El diagnóstico es obligatorio.' })
  diagnostico: string;

  @ApiProperty({ example: 'Reposo e hidratación' })
  @IsString()
  @IsNotEmpty({ message: 'El tratamiento es obligatorio.' })
  tratamiento: string;
}
