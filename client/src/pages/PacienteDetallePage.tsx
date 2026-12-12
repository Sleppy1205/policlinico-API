// ============================================
// Ficha de un paciente (GET /api/pacientes/:id).
// - Edición parcial (PATCH) para administrador y recepcionista.
// - Eliminación (DELETE) solo para administrador.
// - Muestra el mensaje que envía PacienteNuevoPage al redirigir aquí.
// ============================================

import { useEffect, useId, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ApiError, detallesDeError, mensajeDeError } from '../api/errors'
import { pacientesApi } from '../api/pacientes'
import { useAuth } from '../auth/useAuth'
import { SEXOS, type CrearPacienteDto, type Paciente, type Sexo } from '../types'

interface EstadoUbicacion {
  mensaje?: string
}

/** Copia los datos del paciente al formulario de edición. */
function formularioDesde(paciente: Paciente): CrearPacienteDto {
  return {
    nombre: paciente.nombre,
    cedula: paciente.cedula,
    telefono: paciente.telefono,
    email: paciente.email,
    fechaNac: paciente.fechaNac,
    sexo: paciente.sexo,
    alergias: paciente.alergias ?? '',
  }
}

export function PacienteDetallePage() {
  const { id } = useParams()
  const idPaciente = Number(id)
  const idValido = Number.isInteger(idPaciente) && idPaciente > 0

  const navegar = useNavigate()
  const ubicacion = useLocation()
  const { puede } = useAuth()

  const idAyudaCedula = useId()
  const idAyudaTelefono = useId()

  const [paciente, setPaciente] = useState<Paciente | null>(null)
  const [cargando, setCargando] = useState(idValido)
  // true cuando la API respondió 404 para este ID.
  const [noExisteEnApi, setNoExisteEnApi] = useState(false)
  const [error, setError] = useState('')
  const [detalles, setDetalles] = useState<string[]>([])
  const [mensaje, setMensaje] = useState(
    (ubicacion.state as EstadoUbicacion | null)?.mensaje ?? '',
  )

  const [editando, setEditando] = useState(false)
  const [formulario, setFormulario] = useState<CrearPacienteDto | null>(null)
  const [guardando, setGuardando] = useState(false)
  const [eliminando, setEliminando] = useState(false)

  // Carga la ficha cada vez que cambia el ID de la URL.
  useEffect(() => {
    // Un ID mal formado ni siquiera se consulta: se resuelve en el render.
    if (!idValido) return

    let vigente = true

    async function cargar() {
      setCargando(true)
      setNoExisteEnApi(false)
      setError('')
      setDetalles([])

      try {
        const datos = await pacientesApi.obtener(idPaciente)
        if (!vigente) return
        setPaciente(datos)
        setFormulario(formularioDesde(datos))
      } catch (e) {
        if (!vigente) return
        setPaciente(null)
        if (e instanceof ApiError && e.esNoEncontrado) {
          setNoExisteEnApi(true)
        } else {
          setError(mensajeDeError(e))
          setDetalles(detallesDeError(e))
        }
      } finally {
        if (vigente) setCargando(false)
      }
    }

    void cargar()
    return () => {
      vigente = false
    }
  }, [idPaciente, idValido])

  function cambiar<K extends keyof CrearPacienteDto>(
    campo: K,
    valor: CrearPacienteDto[K],
  ) {
    setFormulario((actual) => (actual ? { ...actual, [campo]: valor } : actual))
  }

  function alternarEdicion() {
    // Al cancelar se descartan los cambios no guardados.
    if (editando && paciente) setFormulario(formularioDesde(paciente))
    setEditando((valor) => !valor)
    setMensaje('')
  }

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!formulario || !paciente) return

    setGuardando(true)
    setError('')
    setDetalles([])
    setMensaje('')

    try {
      const actualizado = await pacientesApi.actualizar(paciente.id, {
        ...formulario,
        nombre: formulario.nombre.trim(),
        cedula: formulario.cedula.trim(),
        telefono: formulario.telefono.trim(),
        email: formulario.email.trim(),
        // Se envía aunque quede vacío para poder borrar alergias registradas.
        alergias: formulario.alergias?.trim() ?? '',
      })
      setPaciente(actualizado)
      setFormulario(formularioDesde(actualizado))
      setEditando(false)
      setMensaje('Paciente actualizado correctamente.')
    } catch (e) {
      setError(mensajeDeError(e))
      setDetalles(detallesDeError(e))
    } finally {
      setGuardando(false)
    }
  }

  // Estados derivados: con un ID inválido no se muestra carga ni ficha.
  const noEncontrado = !idValido || noExisteEnApi
  const enCarga = idValido && cargando
  const pacienteVisible = idValido && !enCarga ? paciente : null

  async function eliminar() {
    if (!paciente) return
    if (!window.confirm(`¿Eliminar al paciente "${paciente.nombre}"? Esta acción no se puede deshacer.`)) {
      return
    }

    setEliminando(true)
    setError('')
    setDetalles([])
    setMensaje('')

    try {
      await pacientesApi.eliminar(paciente.id)
      navegar('/pacientes', { replace: true })
    } catch (e) {
      setError(mensajeDeError(e))
      setDetalles(detallesDeError(e))
      setEliminando(false)
    }
  }

  return (
    <section className="pila" aria-labelledby="titulo-paciente">
      <header className="cabecera-seccion">
        <div>
          <p className="eyebrow">Ficha del paciente</p>
          <h1 id="titulo-paciente">{pacienteVisible ? pacienteVisible.nombre : 'Detalle del paciente'}</h1>
        </div>
        <Link className="boton boton-suave" to="/pacientes">
          Volver a la lista
        </Link>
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

      {enCarga && (
        <p className="ayuda" aria-live="polite">
          Cargando ficha…
        </p>
      )}

      {!enCarga && noEncontrado && (
        <div className="tarjeta pila">
          <h2>Paciente no encontrado</h2>
          <p className="ayuda">
            No existe un paciente con el ID <code>{id}</code>. Puede que haya sido
            eliminado o que el enlace sea incorrecto.
          </p>
          <Link className="boton boton-primario" to="/pacientes">
            Ir a la lista de pacientes
          </Link>
        </div>
      )}

      {pacienteVisible && (
        <div className="tarjeta">
          <dl className="datos">
            <div>
              <dt>ID</dt>
              <dd>{pacienteVisible.id}</dd>
            </div>
            <div>
              <dt>Cédula</dt>
              <dd>{pacienteVisible.cedula}</dd>
            </div>
            <div>
              <dt>Teléfono</dt>
              <dd>{pacienteVisible.telefono}</dd>
            </div>
            <div>
              <dt>Correo</dt>
              <dd>{pacienteVisible.email}</dd>
            </div>
            <div>
              <dt>Fecha de nacimiento</dt>
              <dd>{pacienteVisible.fechaNac}</dd>
            </div>
            <div>
              <dt>Sexo</dt>
              <dd className="capitalizar">{pacienteVisible.sexo}</dd>
            </div>
            <div className="dato-ancho">
              <dt>Alergias</dt>
              <dd>{pacienteVisible.alergias || 'Sin alergias registradas'}</dd>
            </div>
          </dl>

          {(puede('pacientes:editar') || puede('pacientes:eliminar')) && (
            <div className="acciones">
              {puede('pacientes:editar') && (
                <button
                  type="button"
                  className="boton boton-primario"
                  onClick={alternarEdicion}
                  aria-expanded={editando}
                  aria-controls="formulario-edicion-paciente"
                  disabled={eliminando}
                >
                  {editando ? 'Cancelar edición' : 'Editar paciente'}
                </button>
              )}
              {puede('pacientes:eliminar') && (
                <button
                  type="button"
                  className="boton boton-peligro"
                  onClick={() => void eliminar()}
                  disabled={eliminando || guardando}
                >
                  {eliminando ? 'Eliminando…' : 'Eliminar paciente'}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {editando && formulario && pacienteVisible && puede('pacientes:editar') && (
        <form
          id="formulario-edicion-paciente"
          className="tarjeta formulario"
          onSubmit={guardar}
          aria-labelledby="titulo-edicion-paciente"
          aria-busy={guardando}
        >
          <h2 id="titulo-edicion-paciente">Editar datos</h2>
          <div className="rejilla-formulario">
            <label className="campo">
              <span>Nombre completo *</span>
              <input
                name="nombre"
                value={formulario.nombre}
                onChange={(evento) => cambiar('nombre', evento.target.value)}
                minLength={2}
                maxLength={100}
                required
              />
            </label>

            <label className="campo">
              <span>Cédula *</span>
              <input
                name="cedula"
                value={formulario.cedula}
                onChange={(evento) => cambiar('cedula', evento.target.value)}
                inputMode="numeric"
                pattern="\d{10}"
                title="La cédula debe tener exactamente 10 dígitos."
                maxLength={10}
                aria-describedby={idAyudaCedula}
                required
              />
              <small id={idAyudaCedula} className="ayuda ayuda-pequena">
                10 dígitos, sin guiones.
              </small>
            </label>

            <label className="campo">
              <span>Teléfono *</span>
              <input
                type="tel"
                name="telefono"
                value={formulario.telefono}
                onChange={(evento) => cambiar('telefono', evento.target.value)}
                inputMode="numeric"
                pattern="\d{7,15}"
                title="Entre 7 y 15 dígitos."
                maxLength={15}
                aria-describedby={idAyudaTelefono}
                required
              />
              <small id={idAyudaTelefono} className="ayuda ayuda-pequena">
                Entre 7 y 15 dígitos.
              </small>
            </label>

            <label className="campo">
              <span>Correo *</span>
              <input
                type="email"
                name="email"
                value={formulario.email}
                onChange={(evento) => cambiar('email', evento.target.value)}
                required
              />
            </label>

            <label className="campo">
              <span>Fecha de nacimiento *</span>
              <input
                type="date"
                name="fechaNac"
                value={formulario.fechaNac}
                onChange={(evento) => cambiar('fechaNac', evento.target.value)}
                required
              />
            </label>

            <label className="campo">
              <span>Sexo *</span>
              <select
                name="sexo"
                value={formulario.sexo}
                onChange={(evento) => cambiar('sexo', evento.target.value as Sexo)}
                required
              >
                {SEXOS.map((sexo) => (
                  <option key={sexo} value={sexo}>
                    {sexo === 'masculino' ? 'Masculino' : 'Femenino'}
                  </option>
                ))}
              </select>
            </label>

            <label className="campo campo-ancho">
              <span>Alergias (opcional)</span>
              <textarea
                name="alergias"
                rows={2}
                value={formulario.alergias ?? ''}
                onChange={(evento) => cambiar('alergias', evento.target.value)}
              />
            </label>
          </div>

          <div className="acciones">
            <button type="submit" className="boton boton-primario" disabled={guardando}>
              {guardando ? 'Guardando…' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}
