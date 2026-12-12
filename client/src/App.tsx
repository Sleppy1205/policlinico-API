// ============================================
// Aplicación: rutas, layout y navegación.
// - /login es pública.
// - El resto vive dentro de RutaProtegida (requiere sesión).
// - Las rutas de pacientes y citas exigen además el rol adecuado.
// ============================================

import { Link, Navigate, NavLink, Outlet, Route, Routes, useNavigate } from 'react-router-dom'
import { ETIQUETAS_ROL } from './auth/permisos'
import { useAuth } from './auth/useAuth'
import { RutaProtegida } from './components/RutaProtegida'
import { CitaDetalle } from './pages/CitaDetalle'
import { Citas } from './pages/Citas'
import { Inicio } from './pages/Inicio'
import { Login } from './pages/Login'
import { NoAutorizado } from './pages/NoAutorizado'
import { PacienteDetalle } from './pages/PacienteDetalle'
import { Pacientes } from './pages/Pacientes'
import type { RolUsuario } from './types'

const ROLES_PACIENTES: readonly RolUsuario[] = [
  'administrador',
  'medico',
  'recepcionista',
]

const ROLES_CITAS_DETALLE: readonly RolUsuario[] = [
  'administrador',
  'medico',
  'recepcionista',
]

function Layout() {
  const { usuario, cerrarSesion, puede } = useAuth()
  const navegar = useNavigate()

  if (!usuario) return null

  function salir() {
    cerrarSesion()
    navegar('/login', { replace: true })
  }

  const muestraPacientes = puede('pacientes:leer')
  const muestraCitas = puede('citas:leer') || puede('citas:propias')

  return (
    <div className="app">
      <header className="barra">
        <Link className="marca" to="/">
          Policlínico ULEAM
        </Link>

        <nav className="navegacion" aria-label="Navegación principal">
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? 'activo' : undefined)}
          >
            Inicio
          </NavLink>
          {muestraPacientes && (
            <NavLink
              to="/pacientes"
              className={({ isActive }) => (isActive ? 'activo' : undefined)}
            >
              Pacientes
            </NavLink>
          )}
          {muestraCitas && (
            <NavLink
              to="/citas"
              className={({ isActive }) => (isActive ? 'activo' : undefined)}
            >
              {puede('citas:propias') ? 'Mis citas' : 'Citas'}
            </NavLink>
          )}
        </nav>

        <div className="sesion">
          <div className="sesion-datos">
            <span className="sesion-nombre">{usuario.nombre}</span>
            <span className="badge badge-rol">{ETIQUETAS_ROL[usuario.rol]}</span>
          </div>
          <button type="button" className="boton boton-suave" onClick={salir}>
            Salir
          </button>
        </div>
      </header>

      <main className="contenido">
        <Outlet />
      </main>

      <footer className="pie">
        Proyecto Integrador · Policlínico ULEAM · Etapa 4
      </footer>
    </div>
  )
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <RutaProtegida>
            <Layout />
          </RutaProtegida>
        }
      >
        <Route index element={<Inicio />} />

        <Route
          path="pacientes"
          element={
            <RutaProtegida roles={ROLES_PACIENTES}>
              <Pacientes />
            </RutaProtegida>
          }
        />
        <Route
          path="pacientes/:id"
          element={
            <RutaProtegida roles={ROLES_PACIENTES}>
              <PacienteDetalle />
            </RutaProtegida>
          }
        />

        <Route path="citas" element={<Citas />} />
        <Route
          path="citas/:id"
          element={
            <RutaProtegida roles={ROLES_CITAS_DETALLE}>
              <CitaDetalle />
            </RutaProtegida>
          }
        />
      </Route>

      <Route path="/no-autorizado" element={<NoAutorizado />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
