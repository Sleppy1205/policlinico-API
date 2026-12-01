// ============================================
// jwt.strategy.ts — MIKEY
// Estrategia JWT de Passport.
// Se ejecuta automáticamente cada vez que una
// ruta protegida recibe una solicitud.
// Extrae el token del header Authorization,
// lo valida con la clave secreta y devuelve
// el payload para que el Guard lo use.
// ============================================

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService }   from '../auth.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {

  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {
    super({
      // Extrae el token del header: Authorization: Bearer <token>
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),

      // Si el token ya expiró, rechaza automáticamente
      ignoreExpiration: false,

      // Clave secreta para verificar la firma del token
      // Debe ser la misma con la que se firmó en auth.service.ts
      secretOrKey: configService.get<string>('JWT_SECRET', 'secreto_por_defecto'),
    });
  }

  // validate se llama con el payload decodificado del token
  // Si retorna un valor, Passport lo adjunta a request.user
  // Si lanza excepción, rechaza la solicitud con 401
  async validate(payload: { sub: number; email: string; rol: string }) {
    const usuario = await this.authService.validarUsuarioPorId(payload.sub);

    if (!usuario) {
      throw new UnauthorizedException('Token inválido o usuario inactivo.');
    }

    // Lo que retornamos aquí queda disponible como request.user en los controladores
    return {
      id:     usuario.id,
      email:  usuario.email,
      rol:    usuario.rol,
      nombre: usuario.nombre,
    };
  }
}
