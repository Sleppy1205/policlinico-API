// ============================================
// historiales.service.ts
// Servicio de Historiales Clínicos.
// ============================================

import {
  Injectable, NotFoundException, BadRequestException, ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Historial }             from './historial.entity';
import { CrearHistorialDto }     from './dto/crear-historial.dto';
import { ActualizarHistorialDto } from './dto/actualizar-historial.dto';
import { PacientesService }      from '../pacientes/pacientes.service';
import { UsuariosService }       from '../usuarios/usuarios.service';
import { RolUsuario }            from '../usuarios/usuario.entity';
import { UsuarioAutenticado }    from '../auth/interfaces/usuario-autenticado.interface';

@Injectable()
export class HistorialesService {

  constructor(
    @InjectRepository(Historial)
    private readonly historialesRepo: Repository<Historial>,
    private readonly pacientesService: PacientesService,
    private readonly usuariosService:  UsuariosService,
  ) {}

  async obtenerTodos(): Promise<Historial[]> {
    return this.historialesRepo.find({ order: { creadoEn: 'DESC' } });
  }

  async obtenerPorId(id: number): Promise<Historial> {
    const h = await this.historialesRepo.findOneBy({ id });
    if (!h) throw new NotFoundException(`Historial con ID ${id} no encontrado.`);
    return h;
  }

  // Regla de recurso propio: un historial solo puede crearse a nombre del
  // médico autenticado (no se puede firmar por otro médico).
  async crear(dto: CrearHistorialDto, usuario: UsuarioAutenticado): Promise<Historial> {
    if (dto.medicoId !== usuario.id) {
      throw new ForbiddenException('No puedes registrar historiales a nombre de otro médico.');
    }

    const paciente = await this.pacientesService.obtenerPorId(dto.pacienteId);
    const medico   = await this.usuariosService.obtenerPorId(dto.medicoId);

    if (medico.rol !== RolUsuario.MEDICO) {
      throw new BadRequestException('Solo un médico puede registrar historiales clínicos.');
    }

    const nuevo = this.historialesRepo.create({
      paciente,
      medico,
      fecha:       dto.fecha,
      sintomas:    dto.sintomas,
      diagnostico: dto.diagnostico,
      tratamiento: dto.tratamiento,
    });
    return this.historialesRepo.save(nuevo);
  }

  // Un médico solo modifica los historiales que él mismo registró. El administrador puede corregir cualquiera.
  async actualizar(id: number, dto: ActualizarHistorialDto, usuario: UsuarioAutenticado): Promise<Historial> {
    const historial = await this.obtenerPorId(id);
    this.validarPropiedad(historial, usuario);

    if (dto.pacienteId) historial.paciente = await this.pacientesService.obtenerPorId(dto.pacienteId);
    if (dto.medicoId) {
      if (usuario.rol === RolUsuario.MEDICO && dto.medicoId !== usuario.id) {
        throw new ForbiddenException('Un médico no puede reasignar el historial a otro médico.');
      }
      const medico = await this.usuariosService.obtenerPorId(dto.medicoId);
      if (medico.rol !== RolUsuario.MEDICO) {
        throw new BadRequestException('Solo un médico puede registrar historiales clínicos.');
      }
      historial.medico = medico;
    }
    if (dto.fecha)       historial.fecha       = dto.fecha;
    if (dto.sintomas)    historial.sintomas    = dto.sintomas;
    if (dto.diagnostico) historial.diagnostico = dto.diagnostico;
    if (dto.tratamiento) historial.tratamiento = dto.tratamiento;
    return this.historialesRepo.save(historial);
  }

  async eliminar(id: number, usuario: UsuarioAutenticado): Promise<{ mensaje: string }> {
    const historial = await this.obtenerPorId(id);
    this.validarPropiedad(historial, usuario);
    await this.historialesRepo.delete(id);
    return { mensaje: `Historial con ID ${id} eliminado correctamente.` };
  }

  // Si quien actúa es médico, debe ser el autor del historial.
  private validarPropiedad(historial: Historial, usuario: UsuarioAutenticado): void {
    if (usuario.rol === RolUsuario.MEDICO && historial.medico.id !== usuario.id) {
      throw new ForbiddenException('Un médico solo puede modificar o eliminar sus propios historiales.');
    }
  }
}
