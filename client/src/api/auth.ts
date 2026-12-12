// ============================================
// Endpoints de autenticación.
// POST /api/auth/login  -> { access_token, usuario }
// GET  /api/auth/perfil -> usuario autenticado
// ============================================

import type { CredencialesLogin, RespuestaAuth, Usuario } from '../types'
import { http } from './http'

export const authApi = {
  login: (credenciales: CredencialesLogin) =>
    http.post<RespuestaAuth>('/auth/login', credenciales, {
      omitirToken: true,
      omitirManejador401: true,
    }),

  perfil: () => http.get<Usuario>('/auth/perfil'),
}
