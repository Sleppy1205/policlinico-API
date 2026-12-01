// ============================================
// jwt-auth.guard.ts — MIKEY
// Guard de autenticación JWT.
// Se aplica con @UseGuards(JwtAuthGuard) sobre
// cualquier controlador o endpoint que deba
// estar protegido. Si la solicitud no trae un
// token válido, responde automáticamente 401.
// ============================================

import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  // AuthGuard('jwt') usa automáticamente la JwtStrategy
  // que configuramos en jwt.strategy.ts
  // No necesita lógica adicional — hereda todo de Passport
}
