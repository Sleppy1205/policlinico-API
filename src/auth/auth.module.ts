// ============================================
// auth.module.ts — MIKEY
// Módulo de autenticación.
// Registra JwtModule con la clave secreta,
// la estrategia JWT y exporta el guard
// para que otros módulos puedan usarlo.
// ============================================

import { Module } from '@nestjs/common';
import { JwtModule }      from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule }  from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { Usuario }       from '../usuarios/usuario.entity';
import { AuthService }   from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy }   from './strategies/jwt.strategy';
import { JwtAuthGuard }  from './guards/jwt-auth.guard';

@Module({
  imports: [
    // Entidad Usuario — el servicio la necesita para buscar por email/id
    TypeOrmModule.forFeature([Usuario]),

    // Passport con estrategia JWT por defecto
    PassportModule.register({ defaultStrategy: 'jwt' }),

    // JwtModule con configuración asíncrona para leer JWT_SECRET del .env
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject:  [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret:      config.get<string>('JWT_SECRET', 'secreto_por_defecto'),
        // El token expira en 24 horas — después hay que hacer login de nuevo
        signOptions: { expiresIn: '24h' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers:   [AuthService, JwtStrategy, JwtAuthGuard],
  // Exportamos para que otros módulos puedan inyectar JwtAuthGuard
  exports:     [AuthService, JwtAuthGuard, JwtModule],
})
export class AuthModule {}
