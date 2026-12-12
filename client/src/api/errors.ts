// ============================================
// Errores del cliente HTTP.
// La API responde SIEMPRE con el mismo formato:
//   { statusCode, error, message, path, method, timestamp }
// message puede ser string o string[] (errores de validación de class-validator).
// ============================================

export interface CuerpoErrorApi {
  statusCode?: number
  error?: string
  message?: string | string[]
  path?: string
  method?: string
  timestamp?: string
}

const TITULOS: Record<number, string> = {
  0: 'Sin conexión',
  400: 'Datos inválidos',
  401: 'No autorizado',
  403: 'Acceso denegado',
  404: 'No encontrado',
  409: 'Conflicto',
  500: 'Error del servidor',
}

export class ApiError extends Error {
  readonly status: number
  readonly titulo: string
  readonly detalles: string[]

  constructor(status: number, mensaje: string, detalles: string[] = [], titulo?: string) {
    super(mensaje)
    this.name = 'ApiError'
    this.status = status
    this.titulo = titulo ?? TITULOS[status] ?? 'Error'
    this.detalles = detalles
  }

  get esDeValidacion(): boolean {
    return this.status === 400
  }

  get esDeAutenticacion(): boolean {
    return this.status === 401
  }

  get esDePermiso(): boolean {
    return this.status === 403
  }

  get esNoEncontrado(): boolean {
    return this.status === 404
  }

  static desdeRespuesta(status: number, cuerpo: unknown): ApiError {
    const datos = (cuerpo ?? {}) as CuerpoErrorApi
    const mensajes = Array.isArray(datos.message)
      ? datos.message
      : datos.message
        ? [datos.message]
        : []
    const [primero, ...resto] = mensajes

    return new ApiError(
      status,
      primero ?? TITULOS[status] ?? 'La API respondió con un error.',
      resto,
      datos.error,
    )
  }
}

/** Texto comprensible para mostrar en pantalla (400, 401, 403, 404...). */
export function mensajeDeError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 0) return error.message
    return `${error.titulo}: ${error.message}`
  }
  if (error instanceof Error && error.message) return error.message
  return 'Ocurrió un error inesperado.'
}

/** Mensajes adicionales de validación (400 con varios campos inválidos). */
export function detallesDeError(error: unknown): string[] {
  return error instanceof ApiError ? error.detalles : []
}
