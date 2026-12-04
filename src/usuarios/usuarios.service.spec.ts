import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ConflictException, NotFoundException } from '@nestjs/common';
import bcrypt from 'bcrypt';
import { UsuariosService } from './usuarios.service';
import { RolUsuario } from './usuario.entity';

const dtoUsuario = {
  nombre: 'Dra. Ana Torres', cedula: '1300000001', email: 'ana@uleam.edu.ec',
  password: '123456', rol: RolUsuario.MEDICO,
};

describe('UsuariosService', () => {
  let repo: Record<string, ReturnType<typeof vi.fn>>;
  let servicio: UsuariosService;

  beforeEach(() => {
    repo = {
      findOneBy: vi.fn().mockResolvedValue(null),
      find: vi.fn(),
      create: vi.fn((d) => d),
      save: vi.fn(async (e) => ({ id: 1, ...e })),
      delete: vi.fn(),
    };
    servicio = new UsuariosService(repo as never);
  });

  it('crear: lanza ConflictException si el correo ya existe', async () => {
    repo.findOneBy.mockResolvedValueOnce({ id: 5, email: dtoUsuario.email });
    await expect(servicio.crear(dtoUsuario)).rejects.toThrow(ConflictException);
  });

  it('crear: lanza ConflictException si la cédula ya existe', async () => {
    repo.findOneBy
      .mockResolvedValueOnce(null)                       // correo libre
      .mockResolvedValueOnce({ id: 5, cedula: dtoUsuario.cedula }); // cédula repetida
    await expect(servicio.crear(dtoUsuario)).rejects.toThrow(ConflictException);
  });

  it('crear: guarda la contraseña con hash bcrypt, nunca en texto plano', async () => {
    const guardado = await servicio.crear(dtoUsuario);
    expect(guardado.password).not.toBe('123456');
    expect(await bcrypt.compare('123456', guardado.password)).toBe(true);
  });

  it('actualizar: si cambia la contraseña también se guarda con hash', async () => {
    repo.findOneBy.mockResolvedValueOnce({ id: 1, ...dtoUsuario, password: 'hash-viejo' });
    const actualizado = await servicio.actualizar(1, { password: 'nueva-clave' });
    expect(actualizado.password).not.toBe('nueva-clave');
    expect(await bcrypt.compare('nueva-clave', actualizado.password)).toBe(true);
  });

  it('obtenerPorId: lanza NotFoundException si no existe', async () => {
    await expect(servicio.obtenerPorId(99)).rejects.toThrow(NotFoundException);
  });
});
