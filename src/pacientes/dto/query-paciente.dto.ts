// ============================================
// DTO de los parámetros de consulta (query params) de GET /api/pacientes.
// Ejemplo: GET /api/pacientes?page=1&limit=5&search=Juan&orderBy=nombre&orderDir=ASC
// ============================================

import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsInt, Min, IsIn } from 'class-validator';
import { Type } from 'class-transformer';

export class QueryPacienteDto {

  @ApiPropertyOptional({ example: 1, default: 1, minimum: 1, description: 'Número de página.' })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El número de página debe ser un entero.' })
  @Min(1, { message: 'La página mínima es 1.' })
  page?: number = 1;

  @ApiPropertyOptional({ example: 10, default: 10, minimum: 1, description: 'Registros por página.' })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El límite debe ser un entero.' })
  @Min(1, { message: 'El límite mínimo es 1.' })
  limit?: number = 10;

  @ApiPropertyOptional({ example: 'Juan', description: 'Texto a buscar en nombre o cédula.' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    enum: ['nombre', 'cedula', 'fechaNac', 'creadoEn'], default: 'creadoEn',
    description: 'Campo de ordenamiento.',
  })
  @IsOptional()
  @IsIn(['nombre', 'cedula', 'fechaNac', 'creadoEn'], {
    message: 'El campo de orden debe ser: nombre, cedula, fechaNac o creadoEn.',
  })
  orderBy?: string = 'creadoEn';

  @ApiPropertyOptional({ enum: ['ASC', 'DESC'], default: 'DESC', description: 'Dirección del orden.' })
  @IsOptional()
  @IsIn(['ASC', 'DESC'], { message: 'La dirección debe ser ASC o DESC.' })
  orderDir?: 'ASC' | 'DESC' = 'DESC';
}
