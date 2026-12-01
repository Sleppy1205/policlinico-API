import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException, ConflictException, ForbiddenException } from '@nestjs/common';
import { CitasService } from './citas.service';
import { EstadoCita } from './cita.entity';
import { RolUsuario } from '../usuarios/usuario.entity';

const medicoA = { id: 2, nombre: 'Dra. Ana', rol: RolUsuario.MEDICO };
const dtoCita = { pacienteId: 1, medicoId: 2, fecha: '2026-12-01', hora: '09:00', motivo: 'Control' };

describe('CitasService', () => {
  let repo: Record<string, ReturnType<typeof vi.fn>>;
  let pacientes: { obtenerPorId: ReturnType<typeof vi.fn> };
  let usuarios: { obtenerPorId: ReturnType<typeof vi.fn> };
  let servicio: CitasService;

  beforeEach(() => {
    repo = {
      find: vi.fn(),
      findOne: vi.fn().mockResolvedValue(null),
      findOneBy: vi.fn(),
      create: vi.fn((d) => d),
      save: vi.fn(async (e) => ({ id: 10, ...e })),
      delete: vi.fn(),
    };
    pacientes = { obtenerPorId: vi.fn().mockResolvedValue({ id: 1, email: 'juan@email.com' }) };
    usuarios = { obtenerPorId: vi.fn().mockResolvedValue(medicoA) };
    servicio = new CitasService(repo as never, pacientes as never, usuarios as never);
  });

  it('crear: lanza BadRequestException si el usuario indicado no es médico', async () => {
    usuarios.obtenerPorId.mockResolvedValue({ id: 2, rol: RolUsuario.RECEPCIONISTA });
    await expect(servicio.crear(dtoCita)).rejects.toThrow(BadRequestException);
  });

  it('crear: lanza ConflictException si el médico ya tiene una cita activa en esa fecha y hora', async () => {
    repo.findOne.mockResolvedValue({ id: 5, estado: EstadoCita.CONFIRMADA });
    await expect(servicio.crear(dtoCita)).rejects.toThrow(ConflictException);
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('crear: permite agendar si la cita que choca estaba cancelada', async () => {
    repo.findOne.mockResolvedValue({ id: 5, estado: EstadoCita.CANCELADA });
    const cita = await servicio.crear(dtoCita);
    expect(cita.estado).toBe(EstadoCita.PENDIENTE);
  });

  it('actualizar: un médico NO puede modificar la cita de otro médico (403)', async () => {
    repo.findOneBy.mockResolvedValue({ id: 10, medico: { id: 3 }, fecha: '2026-12-01', hora: '09:00' });
    const otroMedico = { id: 2, email: 'a@uleam.edu.ec', rol: RolUsuario.MEDICO };
    await expect(servicio.actualizar(10, { estado: EstadoCita.CONFIRMADA }, otroMedico)).rejects.toThrow(ForbiddenException);
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('actualizar: un médico puede cambiar el estado de su propia cita', async () => {
    repo.findOneBy.mockResolvedValue({ id: 10, medico: { id: 2 }, fecha: '2026-12-01', hora: '09:00', estado: EstadoCita.PENDIENTE });
    const yo = { id: 2, email: 'a@uleam.edu.ec', rol: RolUsuario.MEDICO };
    const r = await servicio.actualizar(10, { estado: EstadoCita.COMPLETADA }, yo);
    expect(r.estado).toBe(EstadoCita.COMPLETADA);
  });

  it('actualizar: un médico no puede reasignar su cita a otro médico (403)', async () => {
    repo.findOneBy.mockResolvedValue({ id: 10, medico: { id: 2 }, fecha: '2026-12-01', hora: '09:00' });
    const yo = { id: 2, email: 'a@uleam.edu.ec', rol: RolUsuario.MEDICO };
    await expect(servicio.actualizar(10, { medicoId: 7 }, yo)).rejects.toThrow(ForbiddenException);
  });

  it('actualizar: la recepcionista puede modificar citas de cualquier médico', async () => {
    repo.findOneBy.mockResolvedValue({ id: 10, medico: { id: 3 }, fecha: '2026-12-01', hora: '09:00' });
    const recep = { id: 4, email: 'r@uleam.edu.ec', rol: RolUsuario.RECEPCIONISTA };
    const r = await servicio.actualizar(10, { motivo: 'Reprogramada' }, recep);
    expect(r.motivo).toBe('Reprogramada');
  });

  it('obtenerMisCitas: filtra las citas por el correo del paciente autenticado', async () => {
    await servicio.obtenerMisCitas('juan@email.com');
    expect(repo.find).toHaveBeenCalledWith(
      expect.objectContaining({ where: { paciente: { email: 'juan@email.com' } } }),
    );
  });
});
