// ============================================
// Colección paginada de pacientes (GET /api/pacientes).
// - Búsqueda por nombre o cédula (search), orden y paginación.
// - El registro de pacientes vive en /pacientes/nuevo (PacienteNuevoPage).
// - Roles con acceso: administrador, médico y recepcionista.
// ============================================

import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { detallesDeError, mensajeDeError } from '../api/errors'
import { pacientesApi } from '../api/pacientes'
import { useAuth } from '../auth/useAuth'
import type { ConsultaPacientes, Paciente, Pagina } from '../types'

const LIMITE = 10

type CampoOrden = NonNullable<ConsultaPacientes['orderBy']>
type DireccionOrden = NonNullable<ConsultaPacientes['orderDir']>

const OPCIONES_ORDEN: { valor: CampoOrden; etiqueta: string }[] = [
  { valor: 'creadoEn', etiqueta: 'Fecha de registro' },
  { valor: 'nombre', etiqueta: 'Nombre' },
  { valor: 'cedula', etiqueta: 'Cédula' },
  { valor: 'fechaNac', etiqueta: 'Fecha de nacimiento' },
]

export function PacientesPage() {
  const { puede } = useAuth()

  const [pagina, setPagina] = useState<Pagina<Paciente> | null>(null)
  const [numeroPagina, setNumeroPagina] = useState(1)
  const [busqueda, setBusqueda] = useState('')
  const [textoBusqueda, setTextoBusqueda] = useState('')
  const [orden, setOrden] = useState<CampoOrden>('creadoEn')
  const [direccion, setDireccion] = useState<DireccionOrden>('DESC')
  const [recargas, setRecargas] = useState(0)

  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [detalles, setDetalles] = useState<string[]>([])

  // Carga la página pedida. La bandera "vigente" descarta respuestas
  // viejas si el usuario cambia de página o búsqueda antes de que lleguen.
  useEffect(() => {
    let vigente = true

    async function cargar() {
      setCargando(true)
      setError('')
      setDetalles([])

      try {
        const datos = await pacientesApi.listar({
          page: numeroPagina,
          limit: LIMITE,
          search: busqueda || undefined,
          orderBy: orden,
          orderDir: direccion,
        })
        if (vigente) setPagina(datos)
      } catch (e) {
        if (!vigente) return
        setError(mensajeDeError(e))
        setDetalles(detallesDeError(e))
        setPagina(null)
      } finally {
        if (vigente) setCargando(false)
      }
    }

    void cargar()
    return () => {
      vigente = false
    }
  }, [numeroPagina, busqueda, orden, direccion, recargas])

  function buscar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setNumeroPagina(1)
    setBusqueda(textoBusqueda.trim())
  }

  function limpiarBusqueda() {
    setTextoBusqueda('')
    setBusqueda('')
    setNumeroPagina(1)
  }

  const totalPaginas = Math.max(1, pagina?.totalPages ?? 1)
  const sinResultados = !cargando && !error && (!pagina || pagina.data.length === 0)

  return (
    <section className="pila" aria-labelledby="titulo-pacientes">
      <header className="cabecera-seccion">
        <div>
          <h1 id="titulo-pacientes">Pacientes</h1>
          <p className="ayuda" aria-live="polite">
            {pagina
              ? `${pagina.total} paciente(s) ${busqueda ? 'encontrados' : 'registrados'}.`
              : 'Colección paginada de pacientes.'}
          </p>
        </div>
        {puede('pacientes:crear') && (
          <Link className="boton boton-primario" to="/pacientes/nuevo">
            Registrar paciente
          </Link>
        )}
      </header>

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
          <div className="acciones">
            <button
              type="button"
              className="boton"
              onClick={() => setRecargas((n) => n + 1)}
            >
              Reintentar
            </button>
          </div>
        </div>
      )}

      <form
        className="tarjeta barra-busqueda"
        onSubmit={buscar}
        role="search"
        aria-label="Buscar pacientes"
      >
        <label className="campo">
          <span>Buscar por nombre o cédula</span>
          <input
            type="search"
            value={textoBusqueda}
            onChange={(evento) => setTextoBusqueda(evento.target.value)}
            placeholder="Ej. Juan o 1300000002"
          />
        </label>

        <label className="campo">
          <span>Ordenar por</span>
          <select
            value={orden}
            onChange={(evento) => {
              setOrden(evento.target.value as CampoOrden)
              setNumeroPagina(1)
            }}
          >
            {OPCIONES_ORDEN.map((opcion) => (
              <option key={opcion.valor} value={opcion.valor}>
                {opcion.etiqueta}
              </option>
            ))}
          </select>
        </label>

        <label className="campo">
          <span>Dirección</span>
          <select
            value={direccion}
            onChange={(evento) => {
              setDireccion(evento.target.value as DireccionOrden)
              setNumeroPagina(1)
            }}
          >
            <option value="ASC">Ascendente</option>
            <option value="DESC">Descendente</option>
          </select>
        </label>

        <button type="submit" className="boton">
          Buscar
        </button>
        {busqueda && (
          <button type="button" className="boton boton-suave" onClick={limpiarBusqueda}>
            Limpiar
          </button>
        )}
      </form>

      <div className="tarjeta" aria-busy={cargando}>
        {cargando ? (
          <p className="ayuda" aria-live="polite">
            Cargando pacientes…
          </p>
        ) : error ? (
          <p className="ayuda">No se pudo cargar la lista de pacientes.</p>
        ) : sinResultados || !pagina ? (
          <p className="ayuda">
            {busqueda
              ? `No hay pacientes que coincidan con "${busqueda}".`
              : 'Todavía no hay pacientes registrados.'}
          </p>
        ) : (
          <>
            <div className="tabla-scroll">
              <table className="tabla">
                <caption className="ayuda ayuda-pequena">
                  Lista de pacientes
                  {busqueda ? ` que coinciden con "${busqueda}"` : ''}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Nombre</th>
                    <th scope="col">Cédula</th>
                    <th scope="col">Teléfono</th>
                    <th scope="col">Correo</th>
                    <th scope="col">Sexo</th>
                    <th scope="col">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {pagina.data.map((paciente) => (
                    <tr key={paciente.id}>
                      <td>{paciente.nombre}</td>
                      <td>{paciente.cedula}</td>
                      <td>{paciente.telefono}</td>
                      <td>{paciente.email}</td>
                      <td className="capitalizar">{paciente.sexo}</td>
                      <td>
                        <Link
                          className="enlace"
                          to={`/pacientes/${paciente.id}`}
                          aria-label={`Ver detalle de ${paciente.nombre}`}
                        >
                          Ver detalle
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <nav className="paginacion" aria-label="Paginación de pacientes">
              <button
                type="button"
                className="boton boton-suave"
                onClick={() => setNumeroPagina((actual) => Math.max(1, actual - 1))}
                disabled={numeroPagina <= 1}
              >
                Anterior
              </button>
              <span className="ayuda" aria-current="page">
                Página {pagina.page} de {totalPaginas}
              </span>
              <button
                type="button"
                className="boton boton-suave"
                onClick={() => setNumeroPagina((actual) => actual + 1)}
                disabled={numeroPagina >= totalPaginas}
              >
                Siguiente
              </button>
            </nav>
          </>
        )}
      </div>
    </section>
  )
}
