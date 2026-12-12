import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { detallesDeError, mensajeDeError } from '../api/errors'
import { pacientesApi } from '../api/pacientes'
import { useAuth } from '../auth/useAuth'
import {
  SEXOS,
  type CrearPacienteDto,
  type Paciente,
  type Pagina,
  type Sexo,
} from '../types'

const LIMITE = 5

const FORMULARIO_VACIO: CrearPacienteDto = {
  nombre: '',
  cedula: '',
  telefono: '',
  email: '',
  fechaNac: '',
  sexo: 'masculino',
  alergias: '',
}

export function Pacientes() {
  const { puede } = useAuth()

  const [pagina, setPagina] = useState<Pagina<Paciente> | null>(null)
  const [numeroPagina, setNumeroPagina] = useState(1)
  const [busqueda, setBusqueda] = useState('')
  const [textoBusqueda, setTextoBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [detalles, setDetalles] = useState<string[]>([])
  const [mensaje, setMensaje] = useState('')

  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [formulario, setFormulario] = useState<CrearPacienteDto>(FORMULARIO_VACIO)
  const [guardando, setGuardando] = useState(false)

  const cargar = useCallback(async (paginaPedida: number, texto: string) => {
    setCargando(true)
    setError('')
    setDetalles([])

    try {
      const datos = await pacientesApi.listar({
        page: paginaPedida,
        limit: LIMITE,
        search: texto || undefined,
      })
      setPagina(datos)
    } catch (e) {
      setError(mensajeDeError(e))
      setDetalles(detallesDeError(e))
      setPagina(null)
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    void cargar(numeroPagina, busqueda)
  }, [cargar, numeroPagina, busqueda])

  function buscar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setNumeroPagina(1)
    setBusqueda(textoBusqueda.trim())
  }

  function cambiar<K extends keyof CrearPacienteDto>(
    campo: K,
    valor: CrearPacienteDto[K],
  ) {
    setFormulario((actual) => ({ ...actual, [campo]: valor }))
  }

  async function crear(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setGuardando(true)
    setError('')
    setDetalles([])
    setMensaje('')

    try {
      const nuevo = await pacientesApi.crear({
        ...formulario,
        nombre: formulario.nombre.trim(),
        cedula: formulario.cedula.trim(),
        telefono: formulario.telefono.trim(),
        email: formulario.email.trim(),
        alergias: formulario.alergias?.trim() || undefined,
      })
      setFormulario(FORMULARIO_VACIO)
      setMostrarFormulario(false)
      setMensaje(`Paciente "${nuevo.nombre}" registrado correctamente.`)
      setNumeroPagina(1)
      await cargar(1, busqueda)
    } catch (e) {
      setError(mensajeDeError(e))
      setDetalles(detallesDeError(e))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <section className="pila">
      <header className="cabecera-seccion">
        <div>
          <h1>Pacientes</h1>
          <p className="ayuda">
            {pagina
              ? `${pagina.total} paciente(s) registrados.`
              : 'Colección paginada de pacientes.'}
          </p>
        </div>
        {puede('pacientes:crear') && (
          <button
            type="button"
            className="boton boton-primario"
            onClick={() => setMostrarFormulario((visible) => !visible)}
          >
            {mostrarFormulario ? 'Cancelar registro' : 'Registrar paciente'}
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

      {mostrarFormulario && puede('pacientes:crear') && (
        <form className="tarjeta formulario" onSubmit={crear}>
          <h2>Nuevo paciente</h2>
          <div className="rejilla-formulario">
            <label className="campo">
              <span>Nombre completo</span>
              <input
                value={formulario.nombre}
                onChange={(evento) => cambiar('nombre', evento.target.value)}
                minLength={2}
                maxLength={100}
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
                title="La cédula debe tener exactamente 10 dígitos."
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
                title="Entre 7 y 15 dígitos."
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
              <span>Alergias (opcional)</span>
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
              {guardando ? 'Guardando…' : 'Guardar paciente'}
            </button>
          </div>
        </form>
      )}

      <form className="tarjeta barra-busqueda" onSubmit={buscar}>
        <label className="campo">
          <span>Buscar por nombre o cédula</span>
          <input
            value={textoBusqueda}
            onChange={(evento) => setTextoBusqueda(evento.target.value)}
            placeholder="Ej. Juan o 1300000002"
          />
        </label>
        <button type="submit" className="boton">
          Buscar
        </button>
        {busqueda && (
          <button
            type="button"
            className="boton boton-suave"
            onClick={() => {
              setTextoBusqueda('')
              setBusqueda('')
              setNumeroPagina(1)
            }}
          >
            Limpiar
          </button>
        )}
      </form>

      <div className="tarjeta">
        {cargando ? (
          <p className="ayuda">Cargando pacientes…</p>
        ) : !pagina || pagina.data.length === 0 ? (
          <p className="ayuda">
            No hay pacientes que coincidan con la búsqueda.
          </p>
        ) : (
          <>
            <div className="tabla-scroll">
              <table className="tabla">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Cédula</th>
                    <th>Teléfono</th>
                    <th>Sexo</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {pagina.data.map((paciente) => (
                    <tr key={paciente.id}>
                      <td>{paciente.nombre}</td>
                      <td>{paciente.cedula}</td>
                      <td>{paciente.telefono}</td>
                      <td className="capitalizar">{paciente.sexo}</td>
                      <td>
                        <Link className="enlace" to={`/pacientes/${paciente.id}`}>
                          Ver detalle
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="paginacion">
              <button
                type="button"
                className="boton boton-suave"
                onClick={() => setNumeroPagina((actual) => Math.max(1, actual - 1))}
                disabled={numeroPagina <= 1}
              >
                Anterior
              </button>
              <span className="ayuda">
                Página {pagina.page} de {Math.max(1, pagina.totalPages)}
              </span>
              <button
                type="button"
                className="boton boton-suave"
                onClick={() => setNumeroPagina((actual) => actual + 1)}
                disabled={numeroPagina >= pagina.totalPages}
              >
                Siguiente
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
