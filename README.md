# 🏥 API Policlínico ULEAM — Backend NestJS

API REST para la gestión de historias clínicas del Policlínico de la Universidad Laica Eloy Alfaro de Manabí (ULEAM).
Proyecto Integrador · **Etapa 3** — Autorización, calidad y documentación.

![NestJS](https://img.shields.io/badge/NestJS-E0234E?logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Swagger](https://img.shields.io/badge/OpenAPI-85EA2D?logo=swagger&logoColor=black)

---

## 👥 Integrantes

| # | Nombre |
|---|--------|
| 1 | Rosanna Annabell Ochoa Carrera |
| 2 | Myckell Hoover Samaniego Arambulo |
| 3 | Ellery Ricardo Delgado Moncayo |
| 4 | Graciela Elizabeth Cagua Campuzano |

**Docente:** Edgardo Panchana Flores · **Asignatura:** Desarrollo Backend Web con NestJS

---

## 📖 Descripción

El Policlínico atiende a estudiantes, docentes y personal administrativo. Esta API centraliza pacientes, citas e historiales clínicos en PostgreSQL, con autenticación JWT y autorización por roles.

**Recurso principal:** `pacientes` · **Roles:** `administrador` · `medico` · `recepcionista` · `paciente`

---

## 🗂️ Estructura

```
src/
├── main.ts                 ← arranque (usa configurar-app y swagger)
├── common/                 ← transversal: filtro de errores, interceptor, swagger, DTO de error
├── auth/                   ← login/registro, JwtAuthGuard, RolesGuard, @Roles(), @UsuarioActual()
├── usuarios/               ← cuentas (solo administrador) + administrador inicial
├── pacientes/              ← RECURSO PRINCIPAL
├── citas/                  ← citas médicas
├── historiales/            ← historiales clínicos
└── migrations/             ← migraciones de TypeORM
test/                       ← pruebas E2E (HTTP)
```

---

## ⚙️ Requisitos

Node.js v20+ · npm · PostgreSQL v14+ · cliente HTTP (opcional, Swagger ya permite probar).

## 🚀 Cómo ejecutar

```bash
git clone <URL_DEL_REPOSITORIO>
cd policlinico-API
npm install

cp .env.example .env      # en Windows: copy .env.example .env
# Edita .env: contraseña de PostgreSQL, JWT_SECRET y ADMIN_*

# Crear la BD en psql/pgAdmin:  CREATE DATABASE policlinico_uleam;
# Aplicar las migraciones (igual que en la Etapa 2; incluye la nueva AjustarEstadoCita)

npm run start:dev
```

- API: **http://localhost:3000/api**
- **Swagger: http://localhost:3000/api/docs** (JSON del contrato: `/api/docs-json`)

### Cómo usar Swagger con autenticación
1. Inicia sesión en `POST /api/auth/login` con el administrador de tu `.env` (por defecto `admin@uleam.edu.ec` / `Admin12345`) y copia el `access_token`.
2. Pulsa **Authorize** (candado), pega el token y confirma.
3. Ya puedes ejecutar las operaciones permitidas para ese rol.

### 🔐 Variables de entorno

| Variable | Descripción |
|---|---|
| `PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Conexión a PostgreSQL |
| `JWT_SECRET` | **Obligatoria.** Secreto para firmar tokens |
| `JWT_EXPIRES_IN` | Duración del token (por defecto `1h`) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NOMBRE`, `ADMIN_CEDULA` | Administrador inicial (se crea al arrancar si no existe) |

> El `.env` **no se sube** al repositorio.

---

## 🔑 Matriz de roles y permisos

Todas las rutas (salvo `register` y `login`) exigen `Authorization: Bearer <token>`.

| Operación | administrador | medico | recepcionista | paciente |
|---|:---:|:---:|:---:|:---:|
| `POST /auth/register`, `POST /auth/login` | público | público | público | público |
| `GET /auth/perfil` | ✅ | ✅ | ✅ | ✅ |
| Usuarios: listar, ver, crear, editar, eliminar | ✅ | ❌ | ❌ | ❌ |
| Pacientes: listar y ver | ✅ | ✅ | ✅ | ❌ |
| Pacientes: crear y editar | ✅ | ❌ | ✅ | ❌ |
| Pacientes: eliminar | ✅ | ❌ | ❌ | ❌ |
| Citas: listar y ver | ✅ | ✅ | ✅ | ❌ |
| Citas: crear | ✅ | ❌ | ✅ | ❌ |
| Citas: editar | ✅ | ✅ solo las suyas | ✅ | ❌ |
| Citas: eliminar | ✅ | ❌ | ❌ | ❌ |
| `GET /citas/mis-citas` | ❌ | ❌ | ❌ | ✅ |
| Historiales: listar y ver | ✅ | ✅ | ❌ | ❌ |
| Historiales: crear | ❌ | ✅ a su nombre | ❌ | ❌ |
| Historiales: editar / eliminar | ✅ | ✅ solo los suyos | ❌ | ❌ |

**Reglas de recurso propio:** un médico solo puede modificar sus citas y solo modificar/eliminar los historiales que registró; no puede firmar un historial a nombre de otro médico ni reasignar una cita a otro médico.
**Registro público:** siempre crea un usuario con rol `paciente`. Médicos, recepcionistas y administradores los crea un administrador con `POST /api/usuarios`.

---

## 📋 Endpoints

Prefijo global: `/api`

| Recurso | GET todos | GET `:id` | POST | PATCH `:id` | DELETE `:id` |
|---|:---:|:---:|:---:|:---:|:---:|
| `/api/auth` | — | `perfil` | `register`, `login` | — | — |
| `/api/usuarios` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/api/pacientes` ⭐ | ✅ (paginado) | ✅ | ✅ | ✅ | ✅ |
| `/api/citas` | ✅ (+ `mis-citas`) | ✅ | ✅ | ✅ | ✅ |
| `/api/historiales` | ✅ | ✅ | ✅ | ✅ | ✅ |

`GET /api/pacientes` acepta `page`, `limit`, `search`, `orderBy` (`nombre|cedula|fechaNac|creadoEn`) y `orderDir` (`ASC|DESC`).

### Formato único de errores

```json
{
  "statusCode": 404,
  "error": "Not Found",
  "message": "Paciente con ID 99 no encontrado.",
  "path": "/api/pacientes/99",
  "method": "GET",
  "timestamp": "2026-11-28T15:30:00.000Z"
}
```

| Código | Cuándo |
|---|---|
| 400 | Validación inválida / reglas de negocio |
| 401 | Token ausente, inválido o expirado; credenciales incorrectas |
| 403 | El rol no tiene permiso, o intento de modificar un recurso ajeno |
| 404 | El recurso no existe |
| 409 | Duplicado (cédula/correo) o choque de horario |
| 500 | Error interno (se registra completo en el log; al cliente solo un mensaje genérico) |

---

## 🧱 Manejo transversal

| Componente | Responsabilidad |
|---|---|
| `HttpExceptionFilter` (filtro global) | Formato único de errores. Los errores no HTTP (bugs) responden 500 genérico pero se **registran con stack** |
| `LoggingInterceptor` (interceptor global) | Registrar método, ruta, código y duración de cada petición |
| `ClassSerializerInterceptor` + `@Exclude()` | Nunca devolver el hash de la contraseña |
| `ValidationPipe` (pipe global) | Validar DTOs (`whitelist` + `forbidNonWhitelisted`) |

---

## 🧪 Pruebas

```bash
npm test            # unitarias (servicios con repositorios simulados, guard y filtro)
npm run test:e2e    # E2E por HTTP (no necesita PostgreSQL)
npm run test:all    # ambas
npm run test:cov    # cobertura de las unitarias
npm run build       # compilación
npm run lint
```

- **Unitarias:** `src/**/*.spec.ts` — reglas de negocio y casos de error (cédula duplicada, choque de horario, médico ajeno, contraseña con hash, login inválido, etc.).
- **E2E:** `test/policlinico.e2e-spec.ts` — validación inválida, login, ruta protegida sin token, acceso por rol, CRUD de pacientes, citas, historiales y Swagger. Usa la **misma configuración global** que producción; solo la BD se sustituye por repositorios en memoria.
- El runner es **Vitest** (API compatible con Jest: `describe`, `it`, `expect`).

---

## 🛠️ Stack

NestJS · TypeScript · TypeORM · PostgreSQL · JWT/Passport · class-validator · @nestjs/swagger · Vitest · supertest

Ver `CHANGELOG.md` para los cambios de esta etapa.
