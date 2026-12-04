import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UsuarioAutenticado } from '../interfaces/usuario-autenticado.interface';

// Inyecta en el método del controlador al usuario autenticado (req.user).
// Uso: crear(@Body() dto, @UsuarioActual() usuario: UsuarioAutenticado)
export const UsuarioActual = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): UsuarioAutenticado =>
    ctx.switchToHttp().getRequest().user,
);
