import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { HistorialesService } from './historiales.service';
import { RolUsuario } from '../usuarios/usuario.entity';

const medicoYo = { id: 2, email: 'a@uleam.edu.ec', rol: RolUsuario.MEDICO };
const admin = { id: 1, email: 'admin@uleam.edu.ec', rol: RolUsuario.ADMINISTRADOR };
const dtoHistorial = {
  pacienteId: 1, medicoId: 2, fecha: '2026-12-01',
  sintomas: 'Fiebre', diagnostico: 'Cuadro viral', tratamiento: 'Reposo',
};

describe('HistorialesService', () => {
  let repo: Record<string, ReturnType<typeof vi.fn>>;
  let pacientes: { obtenerPorId: ReturnType<typeof vi.fn> };
  let usuarios: { obtenerPorId: ReturnType<typeof vi.fn> };
  let servicio: HistorialesService;

  beforeEach(() => {
    repo = {
      find: vi.fn(),
      findOneBy: vi.fn(),
      create: vi.fn((d) => d),
      save: vi.fn(async (e) => ({ id: 10, ...e })),
      delete: vi.fn(),
    };
    pacientes = { obtenerPorId: vi.fn().mockResolvedValue({ id: 1 }) };
    usuarios = { obtenerPorId: vi.fn().mockResolvedValue({ id: 2, rol: RolUsuario.MEDICO }) };
    servicio = new HistorialesService(repo as never, pacientes as never, usuarios as never);
  });

  it('crear: un médico no puede registrar un historial a nombre de otro médico (403)', async () => {
    await expect(servicio.crear({ ...dtoHistorial, medicoId: 3 }, medicoYo)).rejects.toThrow(ForbiddenException);
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('crear: registra el historial cuando el médico firma a su propio nombre', async () => {
    const h = await servicio.crear(dtoHistorial, medicoYo);
    expect(repo.save).toHaveBeenCalledOnce();
    expect(h.diagnostico).toBe('Cuadro viral');
  });

  it('actualizar: un médico no puede modificar el historial de otro médico (403)', async () => {
    repo.findOneBy.mockResolvedValue({ id: 10, medico: { id: 3 } });
    await expect(servicio.actualizar(10, { diagnostico: 'Otro' }, medicoYo)).rejects.toThrow(ForbiddenException);
  });

  it('actualizar: el administrador sí puede corregir el historial de cualquier médico', async () => {
    repo.findOneBy.mockResolvedValue({ id: 10, medico: { id: 3 }, diagnostico: 'Viejo' });
    const h = await servicio.actualizar(10, { diagnostico: 'Corregido' }, admin);
    expect(h.diagnostico).toBe('Corregido');
  });

  it('eliminar: un médico no puede eliminar el historial de otro (403) y no se borra nada', async () => {
    repo.findOneBy.mockResolvedValue({ id: 10, medico: { id: 3 } });
    await expect(servicio.eliminar(10, medicoYo)).rejects.toThrow(ForbiddenException);
    expect(repo.delete).not.toHaveBeenCalled();
  });

  it('eliminar: lanza NotFoundException si el historial no existe', async () => {
    repo.findOneBy.mockResolvedValue(null);
    await expect(servicio.eliminar(99, admin)).rejects.toThrow(NotFoundException);
  });
});
