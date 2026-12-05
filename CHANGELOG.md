# Changelog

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
