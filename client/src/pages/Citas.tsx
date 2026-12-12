import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { citasApi } from '../api/citas'
import { detallesDeError, mensajeDeError } from '../api/errors'
import { useAuth } from '../auth/useAuth'
import {
  ESTADOS_CITA,
  ETIQUETAS_ESTADO,
  type Cita,
  type EstadoCita,
} from '../types'

const FORMULARIO_VACIO = {
  pacienteId: '',
  medicoId: '',
  fecha: '',
  hora: '',
  motivo: '',
}

export function Citas() {
  const { puede, rol, usuario } = useAuth()
  const esPaciente = rol === 'paciente'

  const [citas, setCitas] = useState<Cita[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [detalles, setDetalles] = useState<string[]>([])
  const [mensaje, setMensaje] = useState('')

  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO)
  const [guardando, setGuardando] = useState(false)
  const [cambiando, setCambiando] = useState<number | null>(null)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError('')
    setDetalles([])

    try {
      const datos = esPaciente ? await citasApi.misCitas() : await citasApi.listar()
      setCitas(datos)
    } catch (e) {
      setError(mensajeDeError(e))
      setDetalles(detallesDeError(e))
      setCitas([])
    } finally {
      setCargando(false)
    }
  }, [esPaciente])

  useEffect(() => {
    void cargar()
  }, [cargar])

  async function crear(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setGuardando(true)
    setError('')
    setDetalles([])
    setMensaje('')

    try {
      const nueva = await citasApi.crear({
        pacienteId: Number(formulario.pacienteId),
        medicoId: Number(formulario.medicoId),
        fecha: formulario.fecha,
        hora: formulario.hora,
        motivo: formulario.motivo.trim(),
      })
      setFormulario(FORMULARIO_VACIO)
      setMostrarFormulario(false)
      setMensaje(
        `Cita agendada para el ${nueva.fecha} a las ${nueva.hora}.`,
      )
      await cargar()
    } catch (e) {
      setError(mensajeDeError(e))
      setDetalles(detallesDeError(e))
    } finally {
      setGuardando(false)
    }
  }

  async function cambiarEstado(cita: Cita, estado: EstadoCita) {
    setCambiando(cita.id)
    setError('')
    setDetalles([])
    setMensaje('')

    try {
      const actualizada = await citasApi.actualizar(cita.id, { estado })
      setMensaje(
        `Cita #${actualizada.id} actualizada a "${ETIQUETAS_ESTADO[actualizada.estado]}".`,
      )
      await cargar()
    } catch (e) {
      setError(mensajeDeError(e))
      setDetalles(detallesDeError(e))
    } finally {
      setCambiando(null)
    }
  }

  const puedeEditarCita = (cita: Cita) =>
    puede('citas:editar') &&
    (rol !== 'medico' || cita.medico.id === usuario?.id)

  return (
    <section className="pila">
      <header className="cabecera-seccion">
        <div>
          <h1>{esPaciente ? 'Mis citas' : 'Citas'}</h1>
          <p className="ayuda">
            {esPaciente
              ? 'Citas asociadas al correo de tu cuenta.'
              : 'Agenda, consulta y actualiza el estado de las citas.'}
          </p>
        </div>
        {puede('citas:crear') && (
          <button
            type="button"
            className="boton boton-primario"
            onClick={() => setMostrarFormulario((visible) => !visible)}
          >
            {mostrarFormulario ? 'Cancelar' : 'Agendar cita'}
          </button>
        )}
      </header>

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

      {mostrarFormulario && puede('citas:crear') && (
        <form className="tarjeta formulario" onSubmit={crear}>
          <h2>Nueva cita</h2>
          <p className="ayuda ayuda-pequena">
            Indica el ID de un paciente registrado y el ID de un usuario con rol
            médico. Si el médico ya tiene una cita a esa hora, la API responde 409.
          </p>

          <div className="rejilla-formulario">
            <label className="campo">
              <span>ID del paciente</span>
              <input
                type="number"
                min={1}
                value={formulario.pacienteId}
                onChange={(evento) =>
                  setFormulario({ ...formulario, pacienteId: evento.target.value })
                }
                required
              />
            </label>

            <label className="campo">
              <span>ID del médico</span>
              <input
                type="number"
                min={1}
                value={formulario.medicoId}
                onChange={(evento) =>
                  setFormulario({ ...formulario, medicoId: evento.target.value })
                }
                required
              />
            </label>

            <label className="campo">
              <span>Fecha</span>
              <input
                type="date"
                value={formulario.fecha}
                onChange={(evento) =>
                  setFormulario({ ...formulario, fecha: evento.target.value })
                }
                required
              />
            </label>

            <label className="campo">
              <span>Hora</span>
              <input
                type="time"
                value={formulario.hora}
                onChange={(evento) =>
                  setFormulario({ ...formulario, hora: evento.target.value })
                }
                required
              />
            </label>

            <label className="campo campo-ancho">
              <span>Motivo</span>
              <input
                value={formulario.motivo}
                onChange={(evento) =>
                  setFormulario({ ...formulario, motivo: evento.target.value })
                }
                placeholder="Ej. Control general"
                required
              />
            </label>
          </div>

          <div className="acciones">
            <button
              type="submit"
              className="boton boton-primario"
              disabled={guardando}
            >
              {guardando ? 'Agendando…' : 'Agendar cita'}
            </button>
          </div>
        </form>
      )}

      <div className="tarjeta">
        {cargando ? (
          <p className="ayuda">Cargando citas…</p>
        ) : citas.length === 0 ? (
          <p className="ayuda">
            {esPaciente
              ? 'Tu cuenta no tiene citas registradas.'
              : 'Todavía no hay citas registradas.'}
          </p>
        ) : (
          <div className="tabla-scroll">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Paciente</th>
                  <th>Médico</th>
                  <th>Fecha y hora</th>
                  <th>Motivo</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {citas.map((cita) => (
                  <tr key={cita.id}>
                    <td>{cita.paciente?.nombre ?? `Paciente #${cita.paciente?.id}`}</td>
                    <td>{cita.medico?.nombre ?? `Médico #${cita.medico?.id}`}</td>
                    <td>
                      {cita.fecha} · {cita.hora}
                    </td>
                    <td>{cita.motivo}</td>
                    <td>
                      {puedeEditarCita(cita) ? (
                        <select
                          className="select-estado"
                          value={cita.estado}
                          disabled={cambiando === cita.id}
                          onChange={(evento) =>
                            void cambiarEstado(
                              cita,
                              evento.target.value as EstadoCita,
                            )
                          }
                          aria-label={`Estado de la cita ${cita.id}`}
                        >
                          {ESTADOS_CITA.map((estado) => (
                            <option key={estado} value={estado}>
                              {ETIQUETAS_ESTADO[estado]}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className={`badge badge-${cita.estado}`}>
                          {ETIQUETAS_ESTADO[cita.estado]}
                        </span>
                      )}
                    </td>
                    <td>
                      {!esPaciente && (
                        <Link className="enlace" to={`/citas/${cita.id}`}>
                          Ver detalle
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  )
}
