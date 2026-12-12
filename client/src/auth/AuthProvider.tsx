// ============================================
// Proveedor de sesión.
// - Restaura la sesión guardada al cargar la aplicación.
// - iniciarSesion() llama a POST /auth/login y persiste token + usuario.
// - cerrarSesion() limpia localStorage.
// - Se registra en el cliente HTTP para cerrar la sesión ante un 401.
// ============================================

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi } from '../api/auth'
import { registrarManejadorNoAutorizado } from '../api/http'
import type { CredencialesLogin } from '../types'
import { AuthContext } from './AuthContext'
import { tienePermiso, type Permiso } from './permisos'
import {
  guardarSesion,
  leerSesion,
  limpiarSesion,
  sesionDesdeRespuesta,
  type Sesion,
} from './session'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(() => leerSesion())

  const cerrarSesion = useCallback(() => {
    limpiarSesion()
    setSesion(null)
  }, [])

  const iniciarSesion = useCallback(async (credenciales: CredencialesLogin) => {
    const respuesta = await authApi.login(credenciales)
    const nuevaSesion = sesionDesdeRespuesta(respuesta)
    guardarSesion(nuevaSesion)
    setSesion(nuevaSesion)
  }, [])

  // Si el token expira o la API responde 401, se cierra la sesión
  // y RutaProtegida redirige al login.
  useEffect(() => {
    registrarManejadorNoAutorizado(cerrarSesion)
    return () => registrarManejadorNoAutorizado(null)
  }, [cerrarSesion])

  const valor = useMemo(
    () => ({
      usuario: sesion?.usuario ?? null,
      token: sesion?.token ?? null,
      rol: sesion?.usuario.rol ?? null,
      autenticado: sesion !== null,
      iniciarSesion,
      cerrarSesion,
      puede: (permiso: Permiso) => tienePermiso(sesion?.usuario.rol ?? null, permiso),
    }),
    [sesion, iniciarSesion, cerrarSesion],
  )

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}
