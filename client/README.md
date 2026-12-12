# Cliente web · Policlínico ULEAM

Cliente en **React + Vite + TypeScript** para la API NestJS del Policlínico.
Consume los flujos reales de autenticación, pacientes y citas.

## Requisitos

- Node.js 20 o superior
- API en ejecución (por defecto `http://localhost:3000/api`)

## Configuración

```bash
cp .env.example .env     # Windows: copy .env.example .env
```

| Variable | Descripción | Ejemplo |
|---|---|---|
| `VITE_API_URL` | URL base de la API, **incluyendo** `/api` | `http://localhost:3000/api` |

Vite hornea esta variable en el bundle: si cambia la URL de la API hay que
recompilar el cliente (o reconstruir la imagen Docker).

## Ejecución local

```bash
npm install
npm run dev
```

- Cliente: <http://localhost:5173>
- API: <http://localhost:3000/api>
- Swagger: <http://localhost:3000/api/docs>

Cuenta inicial creada por la API al arrancar (valores de `.env`/Compose):

- Correo: `admin@uleam.edu.ec`
- Contraseña: `Admin12345`
- Rol: `administrador`

## Ejecución con Docker

Desde la raíz del repositorio (API + PostgreSQL + cliente en un solo comando):

```bash
docker compose up --build
```

- Cliente: <http://localhost:8080>
- API: <http://localhost:3000/api>

La imagen del cliente recibe la URL de la API como argumento de build
(`VITE_API_URL`, ver `docker-compose.yml`). El servidor nginx aplica la
reescritura SPA para que React Router funcione al recargar una ruta.

## Scripts

| Script | Acción |
|---|---|
| `npm run dev` | Servidor de desarrollo con HMR |
| `npm run build` | Verificación de tipos (`tsc -b`) + bundle de producción |
| `npm run preview` | Sirve el bundle de producción |
| `npm run lint` | Oxlint sobre el código del cliente |

## Estructura

```
src/
├─ main.tsx               # StrictMode + BrowserRouter + AuthProvider
├─ App.tsx                # Rutas y layout (barra, navegación, sesión)
├─ index.css              # Estilos mínimos
├─ types.ts               # Tipos del contrato (Usuario, Paciente, Cita...)
├─ api/
│  ├─ http.ts             # Cliente Fetch centralizado (token, JSON, 401)
│  ├─ errors.ts           # ApiError y mensajes para 400/401/403/404/409
│  ├─ auth.ts             # login y perfil
│  ├─ pacientes.ts        # colección, detalle y escrituras
│  └─ citas.ts            # listado, mis-citas, detalle y escrituras
├─ auth/
│  ├─ AuthContext.ts      # createContext con sesión y rol
│  ├─ AuthProvider.tsx    # estado de sesión, login/logout, 401
│  ├─ useAuth.ts          # hook de consumo
│  ├─ session.ts          # persistencia en localStorage + expiración JWT
│  └─ permisos.ts         # matriz de permisos por rol
├─ components/
│  └─ RutaProtegida.tsx   # exige sesión y, opcionalmente, roles
└─ pages/
   ├─ Login.tsx
   ├─ Inicio.tsx
   ├─ Pacientes.tsx       # colección + búsqueda + paginación + alta
   ├─ PacienteDetalle.tsx # detalle + edición + eliminación (según rol)
   ├─ Citas.tsx           # colección / mis citas + agenda + estado
   ├─ CitaDetalle.tsx     # detalle + cambio de estado + eliminación
   └─ NoAutorizado.tsx    # mensaje 403
```

Las páginas son deliberadamente mínimas: la rúbrica no evalúa diseño visual y
pueden reemplazarse por versiones más elaboradas sin tocar la base (`api/`,
`auth/`, `components/RutaProtegida.tsx`).

## Flujos cubiertos

1. **Login** en `/login` con `POST /api/auth/login`; el token y el usuario se
   guardan en `localStorage` y se restauran al recargar. Si el `exp` del JWT ya
   pasó, la sesión se descarta.
2. **Colección y detalle** de pacientes (`GET /api/pacientes` con paginación y
   búsqueda, `GET /api/pacientes/:id`) y de citas (`GET /api/citas`,
   `GET /api/citas/mis-citas`, `GET /api/citas/:id`).
3. **Escrituras según rol**:
   - crear/editar/eliminar pacientes (administrador y recepcionista; eliminar
     solo administrador);
   - agendar citas (administrador y recepcionista) y cambiar su estado
     (administrador, recepcionista y médico dueño de la cita).
4. **Errores comprensibles** con el formato único de la API:
   - `400`: mensaje de validación y detalle por campo;
   - `401`: cierre de sesión y redirección al login;
   - `403`: pantalla de acceso denegado;
   - `404`: mensaje de recurso inexistente;
   - `409`: conflicto de cédula o de horario.

## Notas de integración

- Todas las peticiones pasan por `api/http.ts`: agrega `Authorization: Bearer`,
  serializa JSON y transforma las respuestas de error en `ApiError`.
- La URL base se toma de `VITE_API_URL`; no hay URLs de API codificadas en las
  páginas.
- La sesión y el rol se comparten con Context API; los botones y rutas se
  habilitan con la matriz de `auth/permisos.ts`. La API sigue validando cada
  operación (el cliente nunca es la autoridad).
