# Changelog

## Etapa 4 — Integración web final y despliegue

### Añadido
- **Cliente web** en `client/` (React + Vite + TypeScript): React Router, cliente HTTP centralizado con Fetch API y Context API para sesión y rol. Flujos: login con sesión persistente, listado y detalle de pacientes, alta de paciente según rol, citas y manejo comprensible de errores 400, 401, 403 y 404.
- **CORS por entorno** (`CORS_ORIGINS`) y URLs local y de producción documentadas en Swagger (`PUBLIC_API_URL`).
- `GET /api/health` (público) para Docker y la plataforma de despliegue.
- Migraciones al arrancar con `DB_RUN_MIGRATIONS=true`; scripts `migration:run` y `migration:revert`; soporte de `DB_SSL`.
- **Docker:** `Dockerfile` de la API, `client/Dockerfile` (nginx) y `docker-compose.yml` (PostgreSQL + API + cliente) con un único comando de inicio.
- **CI** con GitHub Actions: instala, compila y prueba la API, compila el cliente y construye las imágenes.
- `render.yaml` y `DEPLOY.md` para el despliegue.
- Pruebas E2E de CORS, salud y Swagger (4 casos nuevos).

### Cambiado
- Swagger sube a la versión 4.0.0.
- `.env.example` con las variables nuevas.
- README reescrito para la solución completa.

## Etapa 3 — Autorización, calidad y documentación

### Añadido
- **Roles y autorización:** decorador `@Roles()`, `RolesGuard` y decorador `@UsuarioActual()`. Cada operación declara qué roles pueden ejecutarla (ver matriz en el README).
- **Recursos propios:** un médico solo modifica sus citas y solo modifica/elimina sus historiales; no puede firmar historiales a nombre de otro médico.
- **Manejo transversal:** `HttpExceptionFilter` (formato único de errores), `LoggingInterceptor` (log de peticiones) y `ClassSerializerInterceptor` (oculta `password`).
- **Swagger/OpenAPI** en `/api/docs` (título, versión, Bearer, DTOs con ejemplos, query params, respuestas esperadas).
- **Pruebas unitarias** (servicios con repositorios simulados, guard y filtro) y **pruebas E2E** por HTTP.
- `GET /api/auth/perfil` y `GET /api/citas/mis-citas` (rol paciente).
- Administrador inicial por variables de entorno (`ADMIN_*`).
- Migración `AjustarEstadoCita`.

### Corregido (observaciones de etapas anteriores)
- `POST /api/auth/register` permitía elegir cualquier rol (incluido administrador): ahora siempre crea `paciente` y rechaza `rol`/`activo`.
- `POST /api/usuarios` guardaba la contraseña **sin hash** (el usuario no podía iniciar sesión): ahora el hash se hace en `UsuariosService`.
- Las respuestas devolvían el hash de la contraseña (incluso dentro de `citas.medico`): ahora se excluye.
- Los endpoints de pacientes, citas, historiales y usuarios eran públicos o solo exigían estar autenticado: ahora exigen rol.
- El enum `estado_cita_enum` de la migración inicial no coincidía con la entidad (`atendida` vs `confirmada`/`completada`).
- `.env.example` no incluía `JWT_SECRET` (la API no arrancaba sin él).
- README actualizado (estaba en Etapa 1).
