import { useContext } from 'react'
import { AuthContext } from './AuthContext'

/** Hook de acceso a la sesión. Debe usarse dentro de <AuthProvider>. */
export function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>.')
  }
  return contexto
}
