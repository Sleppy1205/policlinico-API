import { PartialType } from '@nestjs/swagger';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { CrearCitaDto } from './crear-cita.dto';
import { EstadoCita } from '../cita.entity';

export class ActualizarCitaDto extends PartialType(CrearCitaDto) {
  @ApiPropertyOptional({ enum: EstadoCita, example: EstadoCita.CONFIRMADA })
  @IsOptional()
  @IsEnum(EstadoCita, { message: 'Estado inválido. Use: pendiente, confirmada, cancelada o completada.' })
  estado?: EstadoCita;
}