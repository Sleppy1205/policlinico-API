import {
  CanActivate, ExecutionContext, ForbiddenException, Inject, Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { RolUsuario } from '../../usuarios/usuario.entity';
import { UsuarioAutenticado } from '../interfaces/usuario-autenticado.interface';

// Guard de autorización por rol. Debe ejecutarse DESPUÉS de JwtAuthGuard:
//   @UseGuards(JwtAuthGuard, RolesGuard)
// - Sin @Roles() en la ruta → basta con estar autenticado.
// - Con @Roles(...)         → el rol del token debe estar en la lista (si no, 403).
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(@Inject(Reflector) private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const rolesPermitidos = this.reflector.getAllAndOverride<RolUsuario[] | undefined>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!rolesPermitidos || rolesPermitidos.length === 0) {
      return true;
    }

    const { user } = context
      .switchToHttp()
      .getRequest<{ user?: UsuarioAutenticado }>();

    if (!user || !rolesPermitidos.includes(user.rol)) {
      throw new ForbiddenException(
        `Acceso denegado. Roles permitidos: ${rolesPermitidos.join(', ')}.`,
      );
    }
    return true;
  }
}
