import { PartialType } from '@nestjs/swagger';
import { CrearHistorialDto } from './crear-historial.dto';
export class ActualizarHistorialDto extends PartialType(CrearHistorialDto) {}
