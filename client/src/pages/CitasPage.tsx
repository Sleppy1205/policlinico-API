// ============================================
// Citas.
// - Personal (administrador, médico, recepcionista): GET /api/citas.
// - Paciente: GET /api/citas/mis-citas (enlazadas por el correo de su cuenta).
// - Agendar (POST) para administrador y recepcionista.
// - Cambiar estado (PATCH) para administrador, recepcionista y el médico
//   dueño de la cita; la API vuelve a validarlo y responde 403 si no aplica.
// ============================================

import { useEffect, useId, useMemo, useState, type FormEvent } from 'react'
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

type FiltroEstado = EstadoCita | 'todas'

export function CitasPage() {
  const { puede, rol, usuario } = useAuth()
  const esPaciente = puede('citas:propias')
  const puedeVer = esPaciente || puede('citas:leer')

  const idAyudaFormulario = useId()

  const [citas, setCitas] = useState<Cita[]>([])
  const [cargando, setCargando] = useState(puedeVer)
  const [error, setError] = useState('')
  const [detalles, setDetalles] = useState<string[]>([])
  const [mensaje, setMensaje] = useState('')
  const [recargas, setRecargas] = useState(0)
  const [filtro, setFiltro] = useState<FiltroEstado>('todas')

  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO)
  const [guardando, setGuardando] = useState(false)
  const [cambiando, setCambiando] = useState<number | null>(null)

  // Carga la lista adecuada al rol. "recargas" fuerza una nueva carga.
  useEffect(() => {
    if (!puedeVer) return

    let vigente = true

    async function cargar() {
      setCargando(true)
      setError('')
      setDetalles([])

      try {
        const datos = esPaciente ? await citasApi.misCitas() : await citasApi.listar()
        if (vigente) setCitas(datos)
      } catch (e) {
        if (!vigente) return
        setError(mensajeDeError(e))
        setDetalles(detallesDeError(e))
        setCitas([])
      } finally {
        if (vigente) setCargando(false)
      }
    }

    void cargar()
    return () => {
      vigente = false
    }
  }, [esPaciente, puedeVer, recargas])

  // Filtro por estado en el cliente (la API no tiene query de estado).
  const citasVisibles = useMemo(
    () => (filtro === 'todas' ? citas : citas.filter((cita) => cita.estado === filtro)),
    [citas, filtro],
  )

  function cambiarCampo(campo: keyof typeof FORMULARIO_VACIO, valor: string) {
    setFormulario((actual) => ({ ...actual, [campo]: valor }))
  }

  async function agendar(evento: FormEvent<HTMLFormElement>) {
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
      setMensaje(`Cita #${nueva.id} agendada para el ${nueva.fecha} a las ${nueva.hora}.`)
      setRecargas((n) => n + 1)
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
      // Se reemplaza solo la fila modificada para no recargar toda la tabla.
      setCitas((actuales) =>
        actuales.map((c) => (c.id === actualizada.id ? actualizada : c)),
      )
      setMensaje(
        `Cita #${actualizada.id} actualizada a "${ETIQUETAS_ESTADO[actualizada.estado]}".`,
      )
    } catch (e) {
      setError(mensajeDeError(e))
      setDetalles(detallesDeError(e))
    } finally {
      setCambiando(null)
    }
  }

  // El médico solo puede editar sus propias citas (regla de la API).
  const puedeEditarCita = (cita: Cita) =>
    puede('citas:editar') && (rol !== 'medico' || cita.medico?.id === usuario?.id)

  if (!puedeVer) {
    return (
      <section className="pila">
        <div className="alerta alerta-error" role="alert">
          <strong>Acceso denegado: tu rol no puede consultar citas.</strong>
        </div>
      </section>
    )
  }

  return (
    <section className="pila" aria-labelledby="titulo-citas">
      <header className="cabecera-seccion">
        <div>
          <h1 id="titulo-citas">{esPaciente ? 'Mis citas' : 'Citas'}</h1>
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
            aria-expanded={mostrarFormulario}
            aria-controls="formulario-nueva-cita"
          >
            {mostrarFormulario ? 'Cancelar' : 'Agendar cita'}
          </button>
        )}
      </header>

      {mensaje && (
        <div className="alerta alerta-ok" aria-live="polite">
          {mensaje}
        </div>
      )}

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
        <form
          id="formulario-nueva-cita"
          className="tarjeta formulario"
          onSubmit={agendar}
          aria-labelledby="titulo-nueva-cita"
          aria-describedby={idAyudaFormulario}
          aria-busy={guardando}
        >
          <h2 id="titulo-nueva-cita">Nueva cita</h2>
          <p id={idAyudaFormulario} className="ayuda ayuda-pequena">
            Indica el ID de un paciente registrado y el ID de un usuario con rol
            médico. Si el médico ya tiene una cita a esa hora, la API responde 409.
          </p>

          <div className="rejilla-formulario">
            <label className="campo">
              <span>ID del paciente *</span>
              <input
                type="number"
                name="pacienteId"
                min={1}
                step={1}
                value={formulario.pacienteId}
                onChange={(evento) => cambiarCampo('pacienteId', evento.target.value)}
                required
              />
            </label>

            <label className="campo">
              <span>ID del médico *</span>
              <input
                type="number"
                name="medicoId"
                min={1}
                step={1}
                value={formulario.medicoId}
                onChange={(evento) => cambiarCampo('medicoId', evento.target.value)}
                required
              />
            </label>

            <label className="campo">
              <span>Fecha *</span>
              <input
                type="date"
                name="fecha"
                value={formulario.fecha}
                onChange={(evento) => cambiarCampo('fecha', evento.target.value)}
                required
              />
            </label>

            <label className="campo">
              <span>Hora *</span>
              <input
                type="time"
                name="hora"
                value={formulario.hora}
                onChange={(evento) => cambiarCampo('hora', evento.target.value)}
                required
              />
            </label>

            <label className="campo campo-ancho">
              <span>Motivo *</span>
              <input
                name="motivo"
                value={formulario.motivo}
                onChange={(evento) => cambiarCampo('motivo', evento.target.value)}
                placeholder="Ej. Control general"
                required
              />
            </label>
          </div>

          <div className="acciones">
            <button type="submit" className="boton boton-primario" disabled={guardando}>
              {guardando ? 'Agendando…' : 'Guardar cita'}
            </button>
          </div>
        </form>
      )}

      <div className="tarjeta barra-busqueda">
        <label className="campo">
          <span>Filtrar por estado</span>
          <select
            value={filtro}
            onChange={(evento) => setFiltro(evento.target.value as FiltroEstado)}
          >
            <option value="todas">Todas</option>
            {ESTADOS_CITA.map((estado) => (
              <option key={estado} value={estado}>
                {ETIQUETAS_ESTADO[estado]}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="boton"
          onClick={() => setRecargas((n) => n + 1)}
          disabled={cargando}
        >
          Actualizar
        </button>
      </div>

      <div className="tarjeta" aria-busy={cargando}>
        {cargando ? (
          <p className="ayuda" aria-live="polite">
            Cargando citas…
          </p>
        ) : error && citas.length === 0 ? (
          <p className="ayuda">No se pudo cargar la lista de citas.</p>
        ) : citas.length === 0 ? (
          <p className="ayuda">
            {esPaciente
              ? 'Tu cuenta no tiene citas registradas.'
              : 'Todavía no hay citas registradas.'}
          </p>
        ) : citasVisibles.length === 0 ? (
          <p className="ayuda">
            No hay citas con estado "{ETIQUETAS_ESTADO[filtro as EstadoCita]}".
          </p>
        ) : (
          <div className="tabla-scroll">
            <table className="tabla">
              <caption className="ayuda ayuda-pequena">
                {citasVisibles.length} cita(s)
                {filtro !== 'todas' ? ` con estado "${ETIQUETAS_ESTADO[filtro]}"` : ''}
              </caption>
              <thead>
                <tr>
                  <th scope="col">Paciente</th>
                  <th scope="col">Médico</th>
                  <th scope="col">Fecha y hora</th>
                  <th scope="col">Motivo</th>
                  <th scope="col">Estado</th>
                  {!esPaciente && <th scope="col">Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {citasVisibles.map((cita) => (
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
                            void cambiarEstado(cita, evento.target.value as EstadoCita)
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
                    {!esPaciente && (
                      <td>
                        <Link
                          className="enlace"
                          to={`/citas/${cita.id}`}
                          aria-label={`Ver detalle de la cita ${cita.id}`}
                        >
                          Ver detalle
                        </Link>
                      </td>
                    )}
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
