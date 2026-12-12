// ============================================
// Página 404: la ruta solicitada no existe en el cliente.
// Pensada para la ruta comodín "*" de App.tsx.
// Funciona con o sin sesión: el enlace lleva al inicio o al login.
// ============================================

import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'

export function NoEncontradaPage() {
  const { autenticado } = useAuth()
  const ubicacion = useLocation()

  return (
    <div className="pantalla-login">
      <div className="tarjeta pila" aria-labelledby="titulo-no-encontrada">
        <p className="eyebrow">Error 404</p>
        <h1 id="titulo-no-encontrada">Página no encontrada</h1>
        <p className="ayuda">
          La dirección <code>{ubicacion.pathname}</code> no existe en el
          Policlínico. Revisa el enlace o vuelve a una sección conocida.
        </p>
        <Link className="boton boton-primario" to={autenticado ? '/' : '/login'}>
          {autenticado ? 'Volver al inicio' : 'Ir al inicio de sesión'}
        </Link>
      </div>
    </div>
  )
}
