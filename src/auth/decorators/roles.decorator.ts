import { SetMetadata } from '@nestjs/common';
import { RolUsuario } from '../../usuarios/usuario.entity';

export const ROLES_KEY = 'roles';

// Declara qué roles pueden ejecutar una operación.
// Uso: @Roles(RolUsuario.ADMINISTRADOR, RolUsuario.MEDICO)
// Se combina con JwtAuthGuard + RolesGuard en el controlador.
export const Roles = (...roles: RolUsuario[]) => SetMetadata(ROLES_KEY, roles);
