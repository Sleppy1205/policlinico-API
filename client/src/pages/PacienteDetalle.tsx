import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { detallesDeError, mensajeDeError } from '../api/errors'
import { pacientesApi } from '../api/pacientes'
import { useAuth } from '../auth/useAuth'
import { SEXOS, type CrearPacienteDto, type Paciente, type Sexo } from '../types'

export function PacienteDetalle() {
  const { id } = useParams()
  const idPaciente = Number(id)
  const navegar = useNavigate()
  const { puede } = useAuth()

  const [paciente, setPaciente] = useState<Paciente | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [detalles, setDetalles] = useState<string[]>([])
  const [mensaje, setMensaje] = useState('')

  const [editando, setEditando] = useState(false)
  const [formulario, setFormulario] = useState<CrearPacienteDto | null>(null)
  const [guardando, setGuardando] = useState(false)

  const cargar = useCallback(async () => {
    if (!Number.isInteger(idPaciente) || idPaciente <= 0) {
      setError('No encontrado: el ID del paciente no es válido.')
      setCargando(false)
      return
    }

    setCargando(true)
    setError('')
    setDetalles([])

    try {
      const datos = await pacientesApi.obtener(idPaciente)
      setPaciente(datos)
      setFormulario({
        nombre: datos.nombre,
        cedula: datos.cedula,
        telefono: datos.telefono,
        email: datos.email,
        fechaNac: datos.fechaNac,
        sexo: datos.sexo,
        alergias: datos.alergias ?? '',
      })
    } catch (e) {
      setError(mensajeDeError(e))
      setDetalles(detallesDeError(e))
      setPaciente(null)
    } finally {
      setCargando(false)
    }
  }, [idPaciente])

  useEffect(() => {
    void cargar()
  }, [cargar])

  function cambiar<K extends keyof CrearPacienteDto>(
    campo: K,
    valor: CrearPacienteDto[K],
  ) {
    setFormulario((actual) => (actual ? { ...actual, [campo]: valor } : actual))
  }

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!formulario) return

    setGuardando(true)
    setError('')
    setDetalles([])
    setMensaje('')

    try {
      const actualizado = await pacientesApi.actualizar(idPaciente, {
        ...formulario,
        nombre: formulario.nombre.trim(),
        telefono: formulario.telefono.trim(),
        email: formulario.email.trim(),
        alergias: formulario.alergias?.trim() || undefined,
      })
      setPaciente(actualizado)
      setEditando(false)
      setMensaje('Paciente actualizado correctamente.')
    } catch (e) {
      setError(mensajeDeError(e))
      setDetalles(detallesDeError(e))
    } finally {
      setGuardando(false)
    }
  }

  async function eliminar() {
    if (!paciente) return
    if (!window.confirm(`¿Eliminar al paciente "${paciente.nombre}"?`)) return

    setError('')
    setDetalles([])

    try {
      await pacientesApi.eliminar(paciente.id)
      navegar('/pacientes', { replace: true })
    } catch (e) {
      setError(mensajeDeError(e))
      setDetalles(detallesDeError(e))
    }
  }

  return (
    <section className="pila">
      <div className="cabecera-seccion">
        <div>
          <p className="eyebrow">Ficha del paciente</p>
          <h1>{paciente ? paciente.nombre : 'Detalle'}</h1>
        </div>
        <Link className="boton boton-suave" to="/pacientes">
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

      {cargando && <p className="ayuda">Cargando ficha…</p>}

      {!cargando && paciente && (
        <div className="tarjeta">
          <dl className="datos">
            <div>
              <dt>ID</dt>
              <dd>{paciente.id}</dd>
            </div>
            <div>
              <dt>Cédula</dt>
              <dd>{paciente.cedula}</dd>
            </div>
            <div>
              <dt>Teléfono</dt>
              <dd>{paciente.telefono}</dd>
            </div>
            <div>
              <dt>Correo</dt>
              <dd>{paciente.email}</dd>
            </div>
            <div>
              <dt>Fecha de nacimiento</dt>
              <dd>{paciente.fechaNac}</dd>
            </div>
            <div>
              <dt>Sexo</dt>
              <dd className="capitalizar">{paciente.sexo}</dd>
            </div>
            <div className="dato-ancho">
              <dt>Alergias</dt>
              <dd>{paciente.alergias || 'Sin alergias registradas'}</dd>
            </div>
          </dl>

          <div className="acciones">
            {puede('pacientes:editar') && (
              <button
                type="button"
                className="boton boton-primario"
                onClick={() => setEditando((valor) => !valor)}
              >
                {editando ? 'Cancelar edición' : 'Editar paciente'}
              </button>
            )}
            {puede('pacientes:eliminar') && (
              <button
                type="button"
                className="boton boton-peligro"
                onClick={() => void eliminar()}
              >
                Eliminar paciente
              </button>
            )}
          </div>
        </div>
      )}

      {editando && formulario && puede('pacientes:editar') && (
        <form className="tarjeta formulario" onSubmit={guardar}>
          <h2>Editar datos</h2>
          <div className="rejilla-formulario">
            <label className="campo">
              <span>Nombre completo</span>
              <input
                value={formulario.nombre}
                onChange={(evento) => cambiar('nombre', evento.target.value)}
                required
              />
            </label>

            <label className="campo">
              <span>Cédula</span>
              <input
                value={formulario.cedula}
                onChange={(evento) => cambiar('cedula', evento.target.value)}
                inputMode="numeric"
                pattern="\d{10}"
                maxLength={10}
                required
              />
            </label>

            <label className="campo">
              <span>Teléfono</span>
              <input
                value={formulario.telefono}
                onChange={(evento) => cambiar('telefono', evento.target.value)}
                inputMode="numeric"
                pattern="\d{7,15}"
                maxLength={15}
                required
              />
            </label>

            <label className="campo">
              <span>Correo</span>
              <input
                type="email"
                value={formulario.email}
                onChange={(evento) => cambiar('email', evento.target.value)}
                required
              />
            </label>

            <label className="campo">
              <span>Fecha de nacimiento</span>
              <input
                type="date"
                value={formulario.fechaNac}
                onChange={(evento) => cambiar('fechaNac', evento.target.value)}
                required
              />
            </label>

            <label className="campo">
              <span>Sexo</span>
              <select
                value={formulario.sexo}
                onChange={(evento) =>
                  cambiar('sexo', evento.target.value as Sexo)
                }
              >
                {SEXOS.map((sexo) => (
                  <option key={sexo} value={sexo}>
                    {sexo === 'masculino' ? 'Masculino' : 'Femenino'}
                  </option>
                ))}
              </select>
            </label>

            <label className="campo campo-ancho">
              <span>Alergias</span>
              <textarea
                rows={2}
                value={formulario.alergias ?? ''}
                onChange={(evento) => cambiar('alergias', evento.target.value)}
              />
            </label>
          </div>

          <div className="acciones">
            <button
              type="submit"
              className="boton boton-primario"
              disabled={guardando}
            >
              {guardando ? 'Guardando…' : 'Guardar cambios'}
            </button>
          </div>
        </form>
      )}

      {!cargando && !paciente && !error && (
        <p className="ayuda">No se encontró el paciente.</p>
      )}
    </section>
  )
}
