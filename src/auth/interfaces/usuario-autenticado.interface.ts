import { RolUsuario } from '../../usuarios/usuario.entity';

// Lo que JwtStrategy.validate() deja disponible en req.user
export interface UsuarioAutenticado {
  id: number;
  email: string;
  rol: RolUsuario;
}
