// ============================================
// Cambios principales:
//   - synchronize: FALSE (ahora se usan migraciones)
//   - Se importa AuthModule para JWT
//   - Se agregan las migraciones al DataSource
// ============================================

import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

// Módulos de negocio
import { UsuariosModule }    from './usuarios/usuarios.module';
import { PacientesModule }   from './pacientes/pacientes.module';
import { CitasModule }       from './citas/citas.module';
import { HistorialesModule } from './historiales/historiales.module';
import { AuthModule }        from './auth/auth.module';
import { HealthController }  from './health/health.controller';

@Module({
  imports: [
    // ConfigModule — lee el archivo .env globalmente
    ConfigModule.forRoot({ isGlobal: true }),

    // TypeORM con PostgreSQL — configurado de forma asíncrona
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject:  [ConfigService],
      useFactory: (config: ConfigService) => ({
        type:     'postgres',
        host:     config.get<string>('DB_HOST', 'localhost'),
        port:     config.get<number>('DB_PORT', 5432),
        username: config.get<string>('DB_USER', 'postgres'),
        password: config.get<string>('DB_PASSWORD', ''),
        database: config.get<string>('DB_NAME', 'policlinico_uleam'),
        autoLoadEntities: true,

        // synchronize: FALSE — las tablas se manejan con migraciones
        synchronize: false,

        // Apunta a la carpeta de migraciones
        migrations: [__dirname + '/migrations/*{.ts,.js}'],

        // Etapa 4 — Ejecuta las migraciones pendientes al arrancar cuando
        // DB_RUN_MIGRATIONS=true (Docker y despliegue). En local queda desactivado.
        migrationsRun: config.get<string>('DB_RUN_MIGRATIONS') === 'true',

        // Etapa 4 — SSL para bases en la nube (DB_SSL=true)
        ssl: config.get<string>('DB_SSL') === 'true' ? { rejectUnauthorized: false } : false,
      }),
    }),

    // Módulos de negocio
    UsuariosModule,
    PacientesModule,
    CitasModule,
    HistorialesModule,

    // Autenticación JWT
    AuthModule,
  ],

  // Etapa 4 — endpoint público de salud
  controllers: [HealthController],
})
export class AppModule {}