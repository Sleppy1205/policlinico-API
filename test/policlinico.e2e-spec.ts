// ============================================
// Pruebas E2E (integración HTTP) — Etapa 3
// Se levanta una app NestJS real (controladores, servicios, guards, pipes,
// filtro e interceptores REALES) y se prueba por HTTP con supertest.
// Solo la base de datos se sustituye por repositorios en memoria,
// así las pruebas corren sin PostgreSQL y son repetibles.
// ============================================

import 'reflect-metadata';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';

import { configurarApp } from '../src/common/configurar-app';
import { configurarSwagger } from '../src/common/swagger';
import { MemoryRepository } from './utils/memory-repository';

import { AuthController } from '../src/auth/auth.controller';
import { AuthService } from '../src/auth/auth.service';
import { JwtStrategy } from '../src/auth/strategies/jwt.strategy';
import { UsuariosController } from '../src/usuarios/usuarios.controller';
import { UsuariosService } from '../src/usuarios/usuarios.service';
import { Usuario, RolUsuario } from '../src/usuarios/usuario.entity';
import { PacientesController } from '../src/pacientes/pacientes.controller';
import { PacientesService } from '../src/pacientes/pacientes.service';
import { Paciente } from '../src/pacientes/paciente.entity';
import { CitasController } from '../src/citas/citas.controller';
import { CitasService } from '../src/citas/citas.service';
import { Cita } from '../src/citas/cita.entity';
import { HistorialesController } from '../src/historiales/historiales.controller';
import { HistorialesService } from '../src/historiales/historiales.service';
import { HealthController } from '../src/health/health.controller';
import { Historial } from '../src/historiales/historial.entity';

const SECRETO = 'secreto-solo-para-pruebas';
const CLAVE = 'Clave123';

describe('API Policlínico (E2E)', () => {
  let app: INestApplication;
  let http: ReturnType<typeof request>;

  const tokens: Record<string, string> = {};
  const ids: Record<string, number> = {};

  const login = async (email: string) => {
    const r = await http.post('/api/auth/login').send({ email, password: CLAVE });
    return r.body.access_token as string;
  };
  const auth = (rol: string) => ({ Authorization: `Bearer ${tokens[rol]}` });

  beforeAll(async () => {
    // Etapa 4: CORS configurado por variable de entorno (lo lee configurarApp)
    process.env.CORS_ORIGINS = 'http://localhost:5173';

    const modulo = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          load: [() => ({ JWT_SECRET: SECRETO, JWT_EXPIRES_IN: '1h' })],
        }),
        PassportModule,
        JwtModule.register({ secret: SECRETO, signOptions: { expiresIn: '1h' } }),
      ],
      controllers: [
        AuthController, UsuariosController, PacientesController, CitasController, HistorialesController,
        HealthController,
      ],
      providers: [
        AuthService, UsuariosService, PacientesService, CitasService, HistorialesService, JwtStrategy,
        { provide: getRepositoryToken(Usuario),   useValue: new MemoryRepository(Usuario, { activo: true }) },
        { provide: getRepositoryToken(Paciente),  useValue: new MemoryRepository(Paciente) },
        { provide: getRepositoryToken(Cita),      useValue: new MemoryRepository(Cita, { estado: 'pendiente' }) },
        { provide: getRepositoryToken(Historial), useValue: new MemoryRepository(Historial) },
      ],
    }).compile();

    app = modulo.createNestApplication();
    app.useLogger(false); // sin ruido en la consola de pruebas
    configurarApp(app);   // MISMA configuración global que producción
    configurarSwagger(app);
    await app.init();
    http = request(app.getHttpServer()) as unknown as ReturnType<typeof request>;

    // Usuarios de cada rol (se crean con el servicio; luego se prueba el login por HTTP)
    const usuarios = app.get(UsuariosService);
    const sembrar = async (clave: string, cedula: string, rol: RolUsuario) => {
      const u = await usuarios.crear({
        nombre: `Usuario ${clave}`, cedula, email: `${clave}@uleam.edu.ec`, password: CLAVE, rol,
      });
      ids[clave] = u.id;
      tokens[clave] = await login(`${clave}@uleam.edu.ec`);
    };
    await sembrar('admin',  '1300000001', RolUsuario.ADMINISTRADOR);
    await sembrar('medicoA', '1300000002', RolUsuario.MEDICO);
    await sembrar('medicoB', '1300000003', RolUsuario.MEDICO);
    await sembrar('recep',  '1300000004', RolUsuario.RECEPCIONISTA);
  });

  afterAll(async () => {
    delete process.env.CORS_ORIGINS;
    await app.close();
  });

  // ------------------------------------------------------------------
  describe('1. Validación inválida y formato único de errores', () => {
    it('POST /auth/login con datos inválidos → 400 con el formato estándar', async () => {
      const r = await http.post('/api/auth/login').send({ email: 'no-es-correo' });
      expect(r.status).toBe(400);
      expect(r.body).toMatchObject({ statusCode: 400, path: '/api/auth/login', method: 'POST' });
      expect(Array.isArray(r.body.message)).toBe(true);
      expect(r.body.timestamp).toBeDefined();
    });

    it('POST /auth/register con "rol" en el cuerpo → 400 (no se puede autoasignar un rol)', async () => {
      const r = await http.post('/api/auth/register').send({
        nombre: 'Intruso', cedula: '1300000099', email: 'intruso@email.com', password: CLAVE, rol: 'administrador',
      });
      expect(r.status).toBe(400);
    });

    it('un recurso inexistente → 404 con el mismo formato', async () => {
      const r = await http.get('/api/pacientes/9999').set(auth('admin'));
      expect(r.status).toBe(404);
      expect(r.body).toMatchObject({ statusCode: 404, error: 'Not Found', path: '/api/pacientes/9999' });
    });
  });

  // ------------------------------------------------------------------
  describe('2. Registro y login', () => {
    it('POST /auth/register crea siempre un paciente y no devuelve la contraseña', async () => {
      const r = await http.post('/api/auth/register').send({
        nombre: 'Juan Pérez', cedula: '1300000005', email: 'paciente@uleam.edu.ec', password: CLAVE,
      });
      expect(r.status).toBe(201);
      expect(r.body.usuario.rol).toBe('paciente');
      expect(r.body.usuario).not.toHaveProperty('password');
      tokens.paciente = r.body.access_token;
    });

    it('POST /auth/login con credenciales correctas → 200 y token', async () => {
      const r = await http.post('/api/auth/login').send({ email: 'admin@uleam.edu.ec', password: CLAVE });
      expect(r.status).toBe(200);
      expect(typeof r.body.access_token).toBe('string');
    });

    it('POST /auth/login con contraseña incorrecta → 401', async () => {
      const r = await http.post('/api/auth/login').send({ email: 'admin@uleam.edu.ec', password: 'incorrecta' });
      expect(r.status).toBe(401);
    });

    it('GET /auth/perfil devuelve el usuario del token', async () => {
      const r = await http.get('/api/auth/perfil').set(auth('medicoA'));
      expect(r.status).toBe(200);
      expect(r.body).toMatchObject({ email: 'medicoA@uleam.edu.ec', rol: 'medico' });
    });
  });

  // ------------------------------------------------------------------
  describe('3. Ruta protegida sin token', () => {
    it.each([
      ['GET', '/api/pacientes'],
      ['GET', '/api/citas'],
      ['GET', '/api/historiales'],
      ['GET', '/api/usuarios'],
    ])('%s %s sin token → 401', async (metodo, ruta) => {
      const r = await (http as any)[metodo.toLowerCase()](ruta);
      expect(r.status).toBe(401);
      expect(r.body.statusCode).toBe(401);
    });

    it('con un token inválido → 401', async () => {
      const r = await http.get('/api/pacientes').set('Authorization', 'Bearer token.falso.123');
      expect(r.status).toBe(401);
    });
  });

  // ------------------------------------------------------------------
  describe('4. Acceso por rol', () => {
    it('paciente no puede listar pacientes → 403', async () => {
      const r = await http.get('/api/pacientes').set(auth('paciente'));
      expect(r.status).toBe(403);
    });

    it('recepcionista no puede gestionar usuarios → 403', async () => {
      const r = await http.get('/api/usuarios').set(auth('recep'));
      expect(r.status).toBe(403);
    });

    it('médico no puede crear usuarios → 403', async () => {
      const r = await http.post('/api/usuarios').set(auth('medicoA')).send({
        nombre: 'X Y', cedula: '1300000077', email: 'x@y.com', password: CLAVE, rol: 'administrador',
      });
      expect(r.status).toBe(403);
    });

    it('administrador crea un médico y la respuesta NO expone la contraseña', async () => {
      const r = await http.post('/api/usuarios').set(auth('admin')).send({
        nombre: 'Dr. Nuevo', cedula: '1300000006', email: 'nuevo@uleam.edu.ec', password: CLAVE, rol: 'medico',
      });
      expect(r.status).toBe(201);
      expect(r.body).not.toHaveProperty('password');

      const lista = await http.get('/api/usuarios').set(auth('admin'));
      expect(lista.status).toBe(200);
      expect(lista.body.every((u: Record<string, unknown>) => !('password' in u))).toBe(true);
    });

    it('el usuario creado por el administrador puede iniciar sesión (contraseña con hash)', async () => {
      const r = await http.post('/api/auth/login').send({ email: 'nuevo@uleam.edu.ec', password: CLAVE });
      expect(r.status).toBe(200);
    });
  });

  // ------------------------------------------------------------------
  describe('5. CRUD crítico: pacientes', () => {
    const paciente = {
      nombre: 'Juan Pérez', cedula: '1310000001', telefono: '0987654321',
      email: 'paciente@uleam.edu.ec', fechaNac: '1990-05-15', sexo: 'masculino', alergias: 'Penicilina',
    };

    it('CREATE: recepcionista registra un paciente → 201', async () => {
      const r = await http.post('/api/pacientes').set(auth('recep')).send(paciente);
      expect(r.status).toBe(201);
      expect(r.body.id).toBeDefined();
      ids.paciente = r.body.id;
    });

    it('CREATE con cédula repetida → 409', async () => {
      const r = await http.post('/api/pacientes').set(auth('recep')).send(paciente);
      expect(r.status).toBe(409);
    });

    it('CREATE con datos inválidos → 400', async () => {
      const r = await http.post('/api/pacientes').set(auth('recep')).send({ ...paciente, cedula: '123' });
      expect(r.status).toBe(400);
    });

    it('READ: el médico lista (paginado) y consulta por ID → 200', async () => {
      const lista = await http.get('/api/pacientes?page=1&limit=5').set(auth('medicoA'));
      expect(lista.status).toBe(200);
      expect(lista.body).toMatchObject({ page: 1, limit: 5, total: 1, totalPages: 1 });

      const uno = await http.get(`/api/pacientes/${ids.paciente}`).set(auth('medicoA'));
      expect(uno.status).toBe(200);
      expect(uno.body.cedula).toBe('1310000001');
    });

    it('READ con parámetros de consulta inválidos (limit=0) → 400', async () => {
      const r = await http.get('/api/pacientes?limit=0').set(auth('medicoA'));
      expect(r.status).toBe(400);
    });

    it('UPDATE: recepcionista actualiza el teléfono → 200', async () => {
      const r = await http.patch(`/api/pacientes/${ids.paciente}`).set(auth('recep')).send({ telefono: '0999999999' });
      expect(r.status).toBe(200);
      expect(r.body.telefono).toBe('0999999999');
    });

    it('DELETE: la recepcionista NO puede eliminar → 403', async () => {
      const r = await http.delete(`/api/pacientes/${ids.paciente}`).set(auth('recep'));
      expect(r.status).toBe(403);
    });

    it('DELETE: el administrador elimina un paciente → 200 y luego 404', async () => {
      const temporal = await http.post('/api/pacientes').set(auth('admin')).send({
        ...paciente, cedula: '1310000002', email: 'temporal@email.com',
      });
      expect(temporal.status).toBe(201);

      const borrar = await http.delete(`/api/pacientes/${temporal.body.id}`).set(auth('admin'));
      expect(borrar.status).toBe(200);

      const despues = await http.get(`/api/pacientes/${temporal.body.id}`).set(auth('admin'));
      expect(despues.status).toBe(404);
    });
  });

  // ------------------------------------------------------------------
  describe('6. Citas', () => {
    const cita = () => ({
      pacienteId: ids.paciente, medicoId: ids.medicoA, fecha: '2026-12-01', hora: '09:00', motivo: 'Control general',
    });

    it('la recepcionista agenda una cita → 201 (estado pendiente)', async () => {
      const r = await http.post('/api/citas').set(auth('recep')).send(cita());
      expect(r.status).toBe(201);
      expect(r.body.estado).toBe('pendiente');
      expect(r.body.medico).not.toHaveProperty('password');
      ids.cita = r.body.id;
    });

    it('mismo médico, misma fecha y hora → 409 (choque de horario)', async () => {
      const r = await http.post('/api/citas').set(auth('recep')).send(cita());
      expect(r.status).toBe(409);
    });

    it('asignar la cita a un usuario que no es médico → 400', async () => {
      const r = await http.post('/api/citas').set(auth('recep')).send({ ...cita(), medicoId: ids.recep, hora: '10:00' });
      expect(r.status).toBe(400);
    });

    it('fecha con formato inválido → 400', async () => {
      const r = await http.post('/api/citas').set(auth('recep')).send({ ...cita(), fecha: '01/12/2026' });
      expect(r.status).toBe(400);
    });

    it('recurso propio: otro médico NO puede modificar la cita → 403', async () => {
      const r = await http.patch(`/api/citas/${ids.cita}`).set(auth('medicoB')).send({ estado: 'confirmada' });
      expect(r.status).toBe(403);
    });

    it('recurso propio: el médico asignado SÍ puede confirmarla → 200', async () => {
      const r = await http.patch(`/api/citas/${ids.cita}`).set(auth('medicoA')).send({ estado: 'confirmada' });
      expect(r.status).toBe(200);
      expect(r.body.estado).toBe('confirmada');
    });

    it('el paciente ve solo sus citas en /citas/mis-citas → 200', async () => {
      const r = await http.get('/api/citas/mis-citas').set(auth('paciente'));
      expect(r.status).toBe(200);
      expect(r.body).toHaveLength(1);
    });

    it('el paciente no puede listar todas las citas → 403', async () => {
      const r = await http.get('/api/citas').set(auth('paciente'));
      expect(r.status).toBe(403);
    });
  });

  // ------------------------------------------------------------------
  describe('7. Historiales clínicos', () => {
    const historial = () => ({
      pacienteId: ids.paciente, medicoId: ids.medicoA, fecha: '2026-12-01',
      sintomas: 'Dolor de cabeza y fiebre', diagnostico: 'Cuadro viral', tratamiento: 'Reposo e hidratación',
    });

    it('la recepcionista NO puede registrar historiales → 403', async () => {
      const r = await http.post('/api/historiales').set(auth('recep')).send(historial());
      expect(r.status).toBe(403);
    });

    it('el médico no puede firmar un historial a nombre de otro médico → 403', async () => {
      const r = await http.post('/api/historiales').set(auth('medicoA')).send({ ...historial(), medicoId: ids.medicoB });
      expect(r.status).toBe(403);
    });

    it('el médico registra su historial → 201', async () => {
      const r = await http.post('/api/historiales').set(auth('medicoA')).send(historial());
      expect(r.status).toBe(201);
      ids.historial = r.body.id;
    });

    it('el médico autor lo modifica → 200', async () => {
      const r = await http.patch(`/api/historiales/${ids.historial}`).set(auth('medicoA')).send({ diagnostico: 'Gripe' });
      expect(r.status).toBe(200);
      expect(r.body.diagnostico).toBe('Gripe');
    });

    it('otro médico NO puede modificar ni eliminar ese historial → 403', async () => {
      const m = await http.patch(`/api/historiales/${ids.historial}`).set(auth('medicoB')).send({ diagnostico: 'X' });
      const e = await http.delete(`/api/historiales/${ids.historial}`).set(auth('medicoB'));
      expect(m.status).toBe(403);
      expect(e.status).toBe(403);
    });

    it('el paciente no puede leer historiales → 403', async () => {
      const r = await http.get('/api/historiales').set(auth('paciente'));
      expect(r.status).toBe(403);
    });

    it('el administrador puede eliminarlo → 200', async () => {
      const r = await http.delete(`/api/historiales/${ids.historial}`).set(auth('admin'));
      expect(r.status).toBe(200);
    });
  });

  // ------------------------------------------------------------------
  describe('8. Documentación Swagger / OpenAPI', () => {
    it('GET /api/docs-json publica el contrato con título, versión y autenticación Bearer', async () => {
      const r = await http.get('/api/docs-json');
      expect(r.status).toBe(200);
      expect(r.body.info).toMatchObject({ title: 'API Policlínico ULEAM', version: '4.0.0' });
      expect(r.body.components.securitySchemes).toHaveProperty('bearer');
      expect(Object.keys(r.body.paths)).toEqual(
        expect.arrayContaining(['/api/auth/login', '/api/pacientes', '/api/citas', '/api/historiales', '/api/usuarios']),
      );
    });

    it('GET /api/docs sirve la interfaz de Swagger UI', async () => {
      const r = await http.get('/api/docs');
      expect([200, 301, 302]).toContain(r.status); // según la versión, Swagger UI puede redirigir a /api/docs/
    });
  });

  // ------------------------------------------------------------------
  describe('9. Integración con el cliente web (CORS, salud y Swagger)', () => {
    it('GET /api/health es público y responde ok', async () => {
      const r = await http.get('/api/health');
      expect(r.status).toBe(200);
      expect(r.body.status).toBe('ok');
    });

    it('CORS: un origen permitido en CORS_ORIGINS recibe los headers de autorización', async () => {
      const r = await http
        .options('/api/pacientes')
        .set('Origin', 'http://localhost:5173')
        .set('Access-Control-Request-Method', 'GET')
        .set('Access-Control-Request-Headers', 'authorization');
      expect(r.headers['access-control-allow-origin']).toBe('http://localhost:5173');
      expect(r.headers['access-control-allow-headers']).toMatch(/authorization/i);
    });

    it('CORS: un origen NO permitido no recibe Access-Control-Allow-Origin', async () => {
      const r = await http
        .options('/api/pacientes')
        .set('Origin', 'http://sitio-no-permitido.com')
        .set('Access-Control-Request-Method', 'GET');
      expect(r.headers['access-control-allow-origin']).toBeUndefined();
    });

    it('Swagger documenta la URL local y el endpoint de salud', async () => {
      const r = await http.get('/api/docs-json');
      expect(r.status).toBe(200);
      expect(r.body.servers.map((srv: { description: string }) => srv.description)).toContain('Local');
      expect(Object.keys(r.body.paths)).toContain('/api/health');
    });
  });
});
