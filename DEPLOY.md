# Guía de despliegue

La solución completa corre con **un solo comando** (`docker compose up --build`, ver README).
Este documento describe cómo publicarla en la nube (opción propuesta: **Render**, con el archivo `render.yaml` del repositorio) y cómo verificar el despliegue.

> Los planes gratuitos cambian con el tiempo. Revisa los límites vigentes antes de la defensa: en Render el plan gratuito de la API "duerme" tras un tiempo sin uso (la primera petición tarda) y la base gratuita tiene vencimiento.

## Arquitectura de producción

```
Navegador ─► Cliente (sitio estático) ─► API (contenedor Docker) ─► PostgreSQL gestionado
```

## Variables de entorno

**API**

| Variable | Valor en producción |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | los entrega la base de datos (en Render vienen del Blueprint) |
| `DB_RUN_MIGRATIONS` | `true` (aplica las migraciones al arrancar) |
| `DB_SSL` | `true` solo si usas una base externa que lo exija |
| `JWT_SECRET` | texto largo y aleatorio (Render lo genera) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NOMBRE`, `ADMIN_CEDULA` | administrador inicial (usa una clave propia, no la de ejemplo) |
| `CORS_ORIGINS` | URL exacta del cliente publicado, p. ej. `https://policlinico-client.onrender.com` (sin barra final) |
| `PUBLIC_API_URL` | URL de la API **sin** `/api`, p. ej. `https://policlinico-api.onrender.com` |

**Cliente** (variable de compilación)

| Variable | Valor |
|---|---|
| `VITE_API_URL` | URL de la API **con** `/api`, p. ej. `https://policlinico-api.onrender.com/api` |

## Pasos en Render

1. Sube el repositorio a GitHub (rama `main`).
2. En Render: **New → Blueprint**, elige el repositorio. Render lee `render.yaml` y propone: base `policlinico-db`, API `policlinico-api` y cliente `policlinico-client`.
3. Cuando pida los valores marcados "sync: false", completa:
   - `ADMIN_PASSWORD`: una clave nueva para el administrador.
   - `CORS_ORIGINS`, `PUBLIC_API_URL` y `VITE_API_URL`: aún no conoces las URLs finales. Pon valores provisionales y corrígelos en el paso 5.
4. Crea el Blueprint y espera a que terminen las compilaciones.
5. Copia las URLs reales que asignó Render y actualiza las tres variables:
   - API → `CORS_ORIGINS` (URL del cliente) y `PUBLIC_API_URL` (URL de la API).
   - Cliente → `VITE_API_URL` (URL de la API + `/api`).
   Guarda y vuelve a desplegar (el cliente debe recompilarse porque `VITE_API_URL` se incrusta al construir).

## Migraciones

Con `DB_RUN_MIGRATIONS=true` la API aplica las migraciones pendientes cada vez que arranca (`CrearTablasIniciales` y `AjustarEstadoCita`). En local, para aplicarlas a mano:

```bash
npm run migration:run
npm run migration:revert   # revierte la última
```

## Verificación

1. `GET https://<api>/api/health` responde `{"status":"ok", ...}`.
2. `https://<api>/api/docs` abre Swagger y en **Servers** aparece "Producción".
3. Abre el cliente, inicia sesión con el administrador y lista los pacientes.
4. Si el navegador muestra "No hay conexión con la API", revisa `CORS_ORIGINS` (debe coincidir exactamente con la URL del cliente) y `VITE_API_URL`.

## Si no se puede publicar

La rúbrica admite "publicar **o demostrar**" el entorno: se puede demostrar la solución completa con `docker compose up --build` en un computador del grupo.
