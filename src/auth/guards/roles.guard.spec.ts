import 'reflect-metadata';
import { describe, it, expect } from 'vitest';
import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { RolUsuario } from '../../usuarios/usuario.entity';

// Crea un ExecutionContext falso. "roles" simula lo que declara @Roles() en el método.
function contexto(roles: RolUsuario[] | undefined, user?: { id: number; email: string; rol: RolUsuario }) {
  const handler = () => undefined;
  class ControladorFalso {}
  if (roles) Reflect.defineMetadata(ROLES_KEY, roles, handler);
  return {
    getHandler: () => handler,
    getClass: () => ControladorFalso,
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as never;
}

describe('RolesGuard', () => {
  const guard = new RolesGuard(new Reflector());
  const medico = { id: 2, email: 'm@uleam.edu.ec', rol: RolUsuario.MEDICO };

  it('permite el acceso si la ruta no declara roles (basta estar autenticado)', () => {
    expect(guard.canActivate(contexto(undefined, medico))).toBe(true);
  });

  it('permite el acceso si el rol del usuario está en la lista', () => {
    expect(guard.canActivate(contexto([RolUsuario.MEDICO, RolUsuario.ADMINISTRADOR], medico))).toBe(true);
  });

  it('lanza 403 si el rol del usuario no está en la lista', () => {
    expect(() => guard.canActivate(contexto([RolUsuario.ADMINISTRADOR], medico))).toThrow(ForbiddenException);
  });

  it('lanza 403 si no hay usuario en la petición', () => {
    expect(() => guard.canActivate(contexto([RolUsuario.ADMINISTRADOR], undefined))).toThrow(ForbiddenException);
  });
});
