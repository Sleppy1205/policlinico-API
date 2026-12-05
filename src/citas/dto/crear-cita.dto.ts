import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt, IsPositive, IsString, IsNotEmpty, Matches,
} from 'class-validator';

export class CrearCitaDto {

  @ApiProperty({ example: 1, description: 'ID del paciente.' })
  @IsInt({ message: 'El ID del paciente debe ser un número entero.' })
  @IsPositive()
  pacienteId: number;

  @ApiProperty({ example: 2, description: 'ID del usuario con rol médico.' })
  @IsInt({ message: 'El ID del médico debe ser un número entero.' })
  @IsPositive()
  medicoId: number;

  @ApiProperty({ example: '2026-12-01', description: 'Formato YYYY-MM-DD.' })
  @IsString()
  @IsNotEmpty({ message: 'La fecha es obligatoria.' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'La fecha debe tener formato YYYY-MM-DD.' })
  fecha: string;

  @ApiProperty({ example: '09:00', description: 'Formato HH:mm (24 h).' })
  @IsString()
  @IsNotEmpty({ message: 'La hora es obligatoria.' })
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, { message: 'La hora debe tener formato HH:mm.' })
  hora: string;

  @ApiProperty({ example: 'Control general' })
  @IsString()
  @IsNotEmpty({ message: 'El motivo de la cita es obligatorio.' })
  motivo: string;
}
