import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UnauthorizedException } from '@nestjs/common';
import bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { RolUsuario } from '../usuarios/usuario.entity';

describe('AuthService', () => {
  let usuariosService: Record<string, ReturnType<typeof vi.fn>>;
  let jwtService: { sign: ReturnType<typeof vi.fn> };
  let servicio: AuthService;
  let usuarioBD: Record<string, unknown>;

  beforeEach(async () => {
    usuarioBD = {
      id: 1, nombre: 'Ana', cedula: '1300000001', email: 'ana@uleam.edu.ec',
      password: await bcrypt.hash('123456', 4), rol: RolUsuario.MEDICO, activo: true,
    };
    usuariosService = { obtenerPorEmail: vi.fn(), crear: vi.fn() };
    jwtService = { sign: vi.fn().mockReturnValue('token-falso') };
    servicio = new AuthService(usuariosService as never, jwtService as never);
  });

  it('login: lanza Unauthorized si el correo no existe', async () => {
    usuariosService.obtenerPorEmail.mockResolvedValue(null);
    await expect(servicio.login({ email: 'x@x.com', password: '123456' })).rejects.toThrow(UnauthorizedException);
  });

  it('login: lanza Unauthorized si la contraseña es incorrecta', async () => {
    usuariosService.obtenerPorEmail.mockResolvedValue(usuarioBD);
    await expect(servicio.login({ email: 'ana@uleam.edu.ec', password: 'incorrecta' })).rejects.toThrow(UnauthorizedException);
  });

  it('login: lanza Unauthorized si el usuario está desactivado', async () => {
    usuariosService.obtenerPorEmail.mockResolvedValue({ ...usuarioBD, activo: false });
    await expect(servicio.login({ email: 'ana@uleam.edu.ec', password: '123456' })).rejects.toThrow(UnauthorizedException);
  });

  it('login: devuelve token con sub/email/rol y NO incluye la contraseña', async () => {
    usuariosService.obtenerPorEmail.mockResolvedValue(usuarioBD);
    const r = await servicio.login({ email: 'ana@uleam.edu.ec', password: '123456' });

    expect(jwtService.sign).toHaveBeenCalledWith({ sub: 1, email: 'ana@uleam.edu.ec', rol: RolUsuario.MEDICO });
    expect(r.access_token).toBe('token-falso');
    expect(r.usuario).not.toHaveProperty('password');
  });

  it('register: siempre crea el usuario con rol paciente', async () => {
    usuariosService.crear.mockResolvedValue({ ...usuarioBD, rol: RolUsuario.PACIENTE });
    await servicio.register({
      nombre: 'Juan', cedula: '1300000005', email: 'juan@email.com', password: '123456',
    });
    expect(usuariosService.crear).toHaveBeenCalledWith(
      expect.objectContaining({ rol: RolUsuario.PACIENTE, activo: true }),
    );
  });
});
