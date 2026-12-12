// ============================================
// Ruta protegida.
// - Sin sesión: redirige a /login recordando la ruta solicitada.
// - Con sesión pero sin el rol requerido: redirige a /no-autorizado.
// Se puede usar como layout (sin roles) o para una ruta concreta.
// ============================================

import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import type { RolUsuario } from '../types'
import { useAuth } from '../auth/useAuth'

interface Props {
  children: ReactNode
  /** Roles autorizados. Si se omite, basta con tener sesión. */
  roles?: readonly RolUsuario[]
}

export function RutaProtegida({ children, roles }: Props) {
  const { autenticado, usuario } = useAuth()
  const ubicacion = useLocation()

  if (!autenticado || !usuario) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ desde: `${ubicacion.pathname}${ubicacion.search}` }}
      />
    )
  }

  if (roles && !roles.includes(usuario.rol)) {
    return <Navigate to="/no-autorizado" replace />
  }

  return <>{children}</>
}
