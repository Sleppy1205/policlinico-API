import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UsuariosService } from './usuarios.service';
import { RolUsuario } from './usuario.entity';

// Crea el PRIMER administrador al arrancar, si no existe todavía.
// Hace falta porque el registro público solo crea pacientes y solo un
// administrador puede crear médicos, recepcionistas y otros administradores.
// Se activa definiendo en el .env: ADMIN_EMAIL, ADMIN_PASSWORD (y opcionalmente
// ADMIN_NOMBRE y ADMIN_CEDULA). Si no están definidas, no hace nada.
@Injectable()
export class AdminSeedService implements OnModuleInit {
  private readonly logger = new Logger(AdminSeedService.name);

  constructor(
    @Inject(UsuariosService) private readonly usuariosService: UsuariosService,
    @Inject(ConfigService) private readonly config: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    const email = this.config.get<string>('ADMIN_EMAIL');
    const password = this.config.get<string>('ADMIN_PASSWORD');
    if (!email || !password) return;

    const existente = await this.usuariosService.obtenerPorEmail(email);
    if (existente) return;

    await this.usuariosService.crear({
      nombre: this.config.get<string>('ADMIN_NOMBRE', 'Administrador'),
      cedula: this.config.get<string>('ADMIN_CEDULA', '0000000000'),
      email,
      password,
      rol: RolUsuario.ADMINISTRADOR,
      activo: true,
    });
    this.logger.log(`Administrador inicial creado: ${email}`);
  }
}
