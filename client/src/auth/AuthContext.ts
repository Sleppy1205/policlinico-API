// ============================================
// Contexto de sesión y rol (Context API).
// El valor lo provee AuthProvider y lo consume useAuth().
// ============================================

import { createContext } from 'react'
import type { CredencialesLogin, RolUsuario, Usuario } from '../types'
import type { Permiso } from './permisos'

export interface AuthContextValue {
  usuario: Usuario | null
  token: string | null
  rol: RolUsuario | null
  autenticado: boolean
  iniciarSesion: (credenciales: CredencialesLogin) => Promise<void>
  cerrarSesion: () => void
  /** true si el rol actual tiene ese permiso (ver auth/permisos.ts). */
  puede: (permiso: Permiso) => boolean
}

export const AuthContext = createContext<AuthContextValue | null>(null)
