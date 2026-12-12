// ============================================
// Persistencia de la sesión en localStorage.
// Guardamos el token JWT y el usuario devuelto por /auth/login.
// Si el token ya expiró (claim exp) la sesión se descarta sola.
// ============================================

import { ROLES, type RespuestaAuth, type Usuario } from '../types'

const CLAVE = 'policlinico.sesion'

export interface Sesion {
  token: string
  usuario: Usuario
}

interface PayloadJwt {
  exp?: number
}

function almacen(): Storage | null {
  try {
    return window.localStorage
  } catch {
    // Navegación privada o almacenamiento bloqueado.
    return null
  }
}

function leerExpiracion(token: string): number | null {
  const partes = token.split('.')
  if (partes.length < 2) return null

  try {
    const base64 = partes[1].replace(/-/g, '+').replace(/_/g, '/')
    const relleno = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
    const json = decodeURIComponent(
      Array.from(atob(relleno))
        .map((caracter) => `%${caracter.charCodeAt(0).toString(16).padStart(2, '0')}`)
        .join(''),
    )
    const payload = JSON.parse(json) as PayloadJwt
    return typeof payload.exp === 'number' ? payload.exp : null
  } catch {
    return null
  }
}

export function sesionExpirada(sesion: Sesion): boolean {
  const exp = leerExpiracion(sesion.token)
  return exp !== null && exp * 1000 <= Date.now()
}

function esSesion(valor: unknown): valor is Sesion {
  if (!valor || typeof valor !== 'object') return false

  const sesion = valor as Partial<Sesion>
  return (
    typeof sesion.token === 'string' &&
    sesion.token.length > 0 &&
    !!sesion.usuario &&
    typeof sesion.usuario.email === 'string' &&
    (ROLES as readonly string[]).includes(String(sesion.usuario.rol))
  )
}

export function leerSesion(): Sesion | null {
  const storage = almacen()
  if (!storage) return null

  const crudo = storage.getItem(CLAVE)
  if (!crudo) return null

  try {
    const valor: unknown = JSON.parse(crudo)
    if (!esSesion(valor)) {
      storage.removeItem(CLAVE)
      return null
    }
    if (sesionExpirada(valor)) {
      storage.removeItem(CLAVE)
      return null
    }
    return valor
  } catch {
    storage.removeItem(CLAVE)
    return null
  }
}

export function guardarSesion(sesion: Sesion): void {
  const storage = almacen()
  if (!storage) return
  storage.setItem(CLAVE, JSON.stringify(sesion))
}

export function limpiarSesion(): void {
  const almacenamiento = almacen()
  if (!almacenamiento) return
  almacenamiento.removeItem(CLAVE)
}

export function sesionDesdeRespuesta(respuesta: RespuestaAuth): Sesion {
  return { token: respuesta.access_token, usuario: respuesta.usuario }
}
