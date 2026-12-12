import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { citasApi } from '../api/citas'
import { detallesDeError, mensajeDeError } from '../api/errors'
import { useAuth } from '../auth/useAuth'
import {
  ESTADOS_CITA,
  ETIQUETAS_ESTADO,
  type Cita,
  type EstadoCita,
} from '../types'

export function CitaDetalle() {
  const { id } = useParams()
  const idCita = Number(id)
  const navegar = useNavigate()
  const { puede, rol, usuario } = useAuth()

  const [cita, setCita] = useState<Cita | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [detalles, setDetalles] = useState<string[]>([])
  const [mensaje, setMensaje] = useState('')
  const [estado, setEstado] = useState<EstadoCita>('pendiente')
  const [guardando, setGuardando] = useState(false)

  const cargar = useCallback(async () => {
    if (!Number.isInteger(idCita) || idCita <= 0) {
      setError('No encontrado: el ID de la cita no es válido.')
      setCargando(false)
      return
    }

    setCargando(true)
    setError('')
    setDetalles([])

    try {
      const datos = await citasApi.obtener(idCita)
      setCita(datos)
      setEstado(datos.estado)
    } catch (e) {
      setError(mensajeDeError(e))
      setDetalles(detallesDeError(e))
      setCita(null)
    } finally {
      setCargando(false)
    }
  }, [idCita])

  useEffect(() => {
    void cargar()
  }, [cargar])

  const esPropiaDelMedico = rol !== 'medico' || cita?.medico.id === usuario?.id
  const puedeEditar = puede('citas:editar') && esPropiaDelMedico

  async function guardarEstado() {
    if (!cita) return

    setGuardando(true)
    setError('')
    setDetalles([])
    setMensaje('')

    try {
      const actualizada = await citasApi.actualizar(cita.id, { estado })
      setCita(actualizada)
      setEstado(actualizada.estado)
      setMensaje('Estado de la cita actualizado correctamente.')
    } catch (e) {
      setError(mensajeDeError(e))
      setDetalles(detallesDeError(e))
    } finally {
      setGuardando(false)
    }
  }

  async function eliminar() {
    if (!cita) return
    if (!window.confirm(`¿Eliminar la cita #${cita.id}?`)) return

    setError('')
    setDetalles([])

    try {
      await citasApi.eliminar(cita.id)
      navegar('/citas', { replace: true })
    } catch (e) {
      setError(mensajeDeError(e))
      setDetalles(detallesDeError(e))
    }
  }

  return (
    <section className="pila">
      <div className="cabecera-seccion">
        <div>
          <p className="eyebrow">Detalle de la cita</p>
          <h1>{cita ? `Cita #${cita.id}` : 'Cita'}</h1>
        </div>
        <Link className="boton boton-suave" to="/citas">
          Volver a la lista
        </Link>
      </div>

      {mensaje && <div className="alerta alerta-ok">{mensaje}</div>}

      {error && (
        <div className="alerta alerta-error" role="alert">
          <strong>{error}</strong>
          {detalles.length > 0 && (
            <ul>
              {detalles.map((detalle) => (
                <li key={detalle}>{detalle}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {cargando && <p className="ayuda">Cargando cita…</p>}

      {!cargando && cita && (
        <div className="tarjeta">
          <dl className="datos">
            <div>
              <dt>Paciente</dt>
              <dd>{cita.paciente?.nombre}</dd>
            </div>
            <div>
              <dt>Cédula del paciente</dt>
              <dd>{cita.paciente?.cedula}</dd>
            </div>
            <div>
              <dt>Médico</dt>
              <dd>{cita.medico?.nombre}</dd>
            </div>
            <div>
              <dt>Fecha</dt>
              <dd>{cita.fecha}</dd>
            </div>
            <div>
              <dt>Hora</dt>
              <dd>{cita.hora}</dd>
            </div>
            <div>
              <dt>Estado actual</dt>
              <dd>
                <span className={`badge badge-${cita.estado}`}>
                  {ETIQUETAS_ESTADO[cita.estado]}
                </span>
              </dd>
            </div>
            <div className="dato-ancho">
              <dt>Motivo</dt>
              <dd>{cita.motivo}</dd>
            </div>
          </dl>

          {puedeEditar && (
            <div className="acciones acciones-estado">
              <label className="campo">
                <span>Cambiar estado</span>
                <select
                  value={estado}
                  onChange={(evento) =>
                    setEstado(evento.target.value as EstadoCita)
                  }
                >
                  {ESTADOS_CITA.map((valor) => (
                    <option key={valor} value={valor}>
                      {ETIQUETAS_ESTADO[valor]}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="boton boton-primario"
                onClick={() => void guardarEstado()}
                disabled={guardando || estado === cita.estado}
              >
                {guardando ? 'Guardando…' : 'Guardar estado'}
              </button>
            </div>
          )}

          {puede('citas:eliminar') && (
            <div className="acciones">
              <button
                type="button"
                className="boton boton-peligro"
                onClick={() => void eliminar()}
              >
                Eliminar cita
              </button>
            </div>
          )}
        </div>
      )}

      {!cargando && !cita && !error && (
        <p className="ayuda">No se encontró la cita.</p>
      )}
    </section>
  )
}
