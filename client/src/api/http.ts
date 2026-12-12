// ============================================
// Cliente HTTP centralizado (Fetch API).
// - Lee la URL base de VITE_API_URL.
// - Adjunta el token Bearer de la sesión guardada.
// - Serializa el cuerpo como JSON y convierte errores en ApiError.
// - Avisa al AuthProvider cuando la API responde 401 (sesión expirada).
// ============================================

import { leerSesion } from '../auth/session'
import { ApiError } from './errors'

const URL_API = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api').replace(/\/+$/, '')

export type MetodoHttp = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'

export interface OpcionesPeticion {
  method?: MetodoHttp
  body?: unknown
  query?: Record<string, string | number | boolean | null | undefined>
  /** No adjuntar el token aunque exista sesión (se usa en /auth/login). */
  omitirToken?: boolean
  /** No cerrar la sesión ante un 401 (en login un 401 = credenciales incorrectas). */
  omitirManejador401?: boolean
}

let manejadorNoAutorizado: (() => void) | null = null

/** El AuthProvider registra aquí su cierre de sesión. */
export function registrarManejadorNoAutorizado(manejador: (() => void) | null): void {
  manejadorNoAutorizado = manejador
}

function construirUrl(ruta: string, query?: OpcionesPeticion['query']): string {
  const base = `${URL_API}${ruta.startsWith('/') ? ruta : `/${ruta}`}`
  const url = new URL(base, window.location.origin)

  if (query) {
    for (const [clave, valor] of Object.entries(query)) {
      if (valor !== undefined && valor !== null && valor !== '') {
        url.searchParams.set(clave, String(valor))
      }
    }
  }

  return url.toString()
}

async function leerCuerpo(respuesta: Response): Promise<unknown> {
  const texto = await respuesta.text()
  if (!texto) return null

  try {
    return JSON.parse(texto) as unknown
  } catch {
    return texto
  }
}

export async function peticion<T>(ruta: string, opciones: OpcionesPeticion = {}): Promise<T> {
  const {
    method = 'GET',
    body,
    query,
    omitirToken = false,
    omitirManejador401 = false,
  } = opciones

  const sesion = omitirToken ? null : leerSesion()
  const headers: Record<string, string> = { Accept: 'application/json' }

  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (sesion) headers.Authorization = `Bearer ${sesion.token}`

  let respuesta: Response
  try {
    respuesta = await fetch(construirUrl(ruta, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(
      0,
      'No se pudo conectar con la API. Verifica que esté en marcha y que VITE_API_URL apunte a la URL correcta.',
    )
  }

  const datos = await leerCuerpo(respuesta)

  if (!respuesta.ok) {
    const error = ApiError.desdeRespuesta(respuesta.status, datos)

    if (respuesta.status === 401 && sesion && !omitirManejador401) {
      manejadorNoAutorizado?.()
    }

    throw error
  }

  return datos as T
}

export const http = {
  get: <T>(ruta: string, opciones?: Omit<OpcionesPeticion, 'method' | 'body'>) =>
    peticion<T>(ruta, { ...opciones, method: 'GET' }),

  post: <T>(ruta: string, body?: unknown, opciones?: Omit<OpcionesPeticion, 'method' | 'body'>) =>
    peticion<T>(ruta, { ...opciones, method: 'POST', body }),

  patch: <T>(ruta: string, body?: unknown, opciones?: Omit<OpcionesPeticion, 'method' | 'body'>) =>
    peticion<T>(ruta, { ...opciones, method: 'PATCH', body }),

  delete: <T>(ruta: string, opciones?: Omit<OpcionesPeticion, 'method' | 'body'>) =>
    peticion<T>(ruta, { ...opciones, method: 'DELETE' }),
}
