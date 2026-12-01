import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { PacientesService } from './pacientes.service';
import { Sexo } from './paciente.entity';

const dtoPaciente = {
  nombre: 'Juan Pérez', cedula: '1300000002', telefono: '0987654321',
  email: 'juan@email.com', fechaNac: '1990-05-15', sexo: Sexo.MASCULINO,
};

describe('PacientesService', () => {
  let repo: Record<string, ReturnType<typeof vi.fn>>;
  let servicio: PacientesService;

  beforeEach(() => {
    repo = {
      findOneBy: vi.fn(),
      findAndCount: vi.fn(),
      create: vi.fn((d) => d),
      save: vi.fn(async (e) => ({ id: 1, ...e })),
      delete: vi.fn(),
    };
    servicio = new PacientesService(repo as never);
  });

  it('crear: lanza ConflictException si la cédula ya está registrada', async () => {
    repo.findOneBy.mockResolvedValue({ id: 9, cedula: dtoPaciente.cedula });
    await expect(servicio.crear(dtoPaciente)).rejects.toThrow(ConflictException);
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('crear: guarda el paciente cuando la cédula es nueva', async () => {
    repo.findOneBy.mockResolvedValue(null);
    const creado = await servicio.crear(dtoPaciente);
    expect(repo.save).toHaveBeenCalledOnce();
    expect(creado.id).toBe(1);
  });

  it('obtenerPorId: lanza NotFoundException si no existe', async () => {
    repo.findOneBy.mockResolvedValue(null);
    await expect(servicio.obtenerPorId(99)).rejects.toThrow(NotFoundException);
  });

  it('obtenerTodos: calcula totalPages y salta los registros de páginas previas', async () => {
    repo.findAndCount.mockResolvedValue([[{ id: 1 }], 25]);
    const r = await servicio.obtenerTodos({ page: 2, limit: 10 });
    expect(repo.findAndCount).toHaveBeenCalledWith(expect.objectContaining({ skip: 10, take: 10 }));
    expect(r).toMatchObject({ total: 25, page: 2, limit: 10, totalPages: 3 });
  });

  it('actualizar: lanza ConflictException si la nueva cédula pertenece a otro paciente', async () => {
    repo.findOneBy
      .mockResolvedValueOnce({ id: 1, cedula: '1300000002' }) // paciente a actualizar
      .mockResolvedValueOnce({ id: 2, cedula: '1300000099' }); // otro paciente con esa cédula
    await expect(servicio.actualizar(1, { cedula: '1300000099' })).rejects.toThrow(ConflictException);
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('eliminar: lanza NotFoundException y no borra si el paciente no existe', async () => {
    repo.findOneBy.mockResolvedValue(null);
    await expect(servicio.eliminar(99)).rejects.toThrow(NotFoundException);
    expect(repo.delete).not.toHaveBeenCalled();
  });
});
