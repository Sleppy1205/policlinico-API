// ============================================
// Layout de las rutas con sesión.
// - Barra superior: marca, navegación según permisos y datos de la sesión.
// - Enlace "Saltar al contenido" para teclado y lectores de pantalla.
// - <Outlet /> renderiza la página de la ruta hija dentro de <main>.
// Se usa dentro de <RutaProtegida>, así que siempre hay usuario.
// ============================================

import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { ETIQUETAS_ROL } from '../auth/permisos'
import { useAuth } from '../auth/useAuth'

const ID_CONTENIDO = 'contenido-principal'

/** Clase del NavLink activo (la misma que usa index.css). */
function claseEnlace({ isActive }: { isActive: boolean }) {
  return isActive ? 'activo' : undefined
}

export function Layout() {
  const { usuario, cerrarSesion, puede } = useAuth()
  const navegar = useNavigate()

  if (!usuario) return null

  function salir() {
    cerrarSesion()
    navegar('/login', { replace: true })
  }

  const muestraPacientes = puede('pacientes:leer')
  const esPaciente = puede('citas:propias')
  const muestraCitas = puede('citas:leer') || esPaciente

  return (
    <div className="app">
      <a className="saltar-contenido" href={`#${ID_CONTENIDO}`}>
        Saltar al contenido
      </a>

      <header className="barra">
        <Link className="marca" to="/">
          Policlínico ULEAM
        </Link>

        {/* NavLink pone aria-current="page" en el enlace de la ruta activa. */}
        <nav className="navegacion" aria-label="Navegación principal">
          <NavLink to="/" end className={claseEnlace} aria-current="page">
            Inicio
          </NavLink>
          {muestraPacientes && (
            <NavLink to="/pacientes" className={claseEnlace} aria-current="page">
              Pacientes
            </NavLink>
          )}
          {muestraCitas && (
            <NavLink to="/citas" className={claseEnlace} aria-current="page">
              {esPaciente ? 'Mis citas' : 'Citas'}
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

      {/* tabIndex -1 permite que el enlace de salto mueva el foco aquí. */}
      <main id={ID_CONTENIDO} className="contenido" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="pie">
        Proyecto Integrador · Policlínico ULEAM · Etapa 4
      </footer>
    </div>
  )
}
