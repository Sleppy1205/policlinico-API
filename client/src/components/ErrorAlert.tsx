// ============================================
// Alerta de error reutilizable.
// - Acepta un error de la API (ApiError), cualquier Error o un mensaje en texto.
// - El texto se arma con mensajeDeError/detallesDeError de api/errors.ts.
// - Si la API devolvió varios errores de validación (400 con message[]),
//   se listan todos para que el usuario vea cada campo a corregir.
// - Opcionalmente muestra botones para reintentar o cerrar.
// - No renderiza nada si no hay error ni mensaje.
// ============================================

import { ApiError, detallesDeError, mensajeDeError } from '../api/errors'

interface Props {
  /** Error capturado en un catch (ApiError, Error...) o un texto ya listo. */
  error?: unknown
  /** Mensaje fijo; tiene prioridad sobre error (ej. "Acceso denegado..."). */
  mensaje?: string
  /** id del contenedor, para enlazarlo con aria-describedby en un formulario. */
  id?: string
  onReintentar?: () => void
  onCerrar?: () => void
  textoReintentar?: string
}

interface Contenido {
  titulo: string
  lista: string[]
}

/** Convierte lo recibido en un título y una lista de detalles. */
function contenidoDe(error: unknown, mensaje?: string): Contenido | null {
  if (mensaje) return { titulo: mensaje, lista: [] }
  if (error === null || error === undefined || error === '') return null
  if (typeof error === 'string') return { titulo: error, lista: [] }

  // 400 con varios campos inválidos: todos los mensajes van en la lista.
  if (error instanceof ApiError && error.esDeValidacion && error.detalles.length > 0) {
    return { titulo: `${error.titulo}:`, lista: [error.message, ...error.detalles] }
  }

  return { titulo: mensajeDeError(error), lista: detallesDeError(error) }
}

export function ErrorAlert({
  error,
  mensaje,
  id,
  onReintentar,
  onCerrar,
  textoReintentar = 'Reintentar',
}: Props) {
  const contenido = contenidoDe(error, mensaje)
  if (!contenido) return null

  const tieneAcciones = Boolean(onReintentar || onCerrar)

  return (
    <div id={id} className="alerta alerta-error" role="alert">
      <strong>{contenido.titulo}</strong>

      {contenido.lista.length > 0 && (
        <ul>
          {contenido.lista.map((detalle, indice) => (
            <li key={`${indice}-${detalle}`}>{detalle}</li>
          ))}
        </ul>
      )}

      {tieneAcciones && (
        <div className="alerta-acciones">
          {onReintentar && (
            <button type="button" className="boton" onClick={onReintentar}>
              {textoReintentar}
            </button>
          )}
          {onCerrar && (
            <button
              type="button"
              className="boton boton-suave"
              onClick={onCerrar}
              aria-label="Cerrar mensaje de error"
            >
              Cerrar
            </button>
          )}
        </div>
      )}
    </div>
  )
}
