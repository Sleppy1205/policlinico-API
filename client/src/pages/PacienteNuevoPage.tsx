// ============================================
// Registro de un paciente (POST /api/pacientes).
// - Solo administrador y recepcionista (permiso pacientes:crear).
// - Las validaciones del formulario reflejan CrearPacienteDto del backend;
//   la API sigue validando y responde 400 (datos) o 409 (cédula duplicada).
// - Al guardar, redirige a la ficha del paciente nuevo.
// ============================================

import { useId, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { detallesDeError, mensajeDeError } from '../api/errors'
import { pacientesApi } from '../api/pacientes'
import { useAuth } from '../auth/useAuth'
import { SEXOS, type CrearPacienteDto, type Sexo } from '../types'

const FORMULARIO_VACIO: CrearPacienteDto = {
  nombre: '',
  cedula: '',
  telefono: '',
  email: '',
  fechaNac: '',
  sexo: 'masculino',
  alergias: '',
}

/** Fecha de hoy en formato YYYY-MM-DD (hora local) para el atributo max. */
function hoy(): string {
  const fecha = new Date()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${fecha.getFullYear()}-${mes}-${dia}`
}

export function PacienteNuevoPage() {
  const { puede } = useAuth()
  const navegar = useNavigate()

  const idAyudaCedula = useId()
  const idAyudaTelefono = useId()
  const idError = useId()

  const [formulario, setFormulario] = useState<CrearPacienteDto>(FORMULARIO_VACIO)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [detalles, setDetalles] = useState<string[]>([])

  function cambiar<K extends keyof CrearPacienteDto>(
    campo: K,
    valor: CrearPacienteDto[K],
  ) {
    setFormulario((actual) => ({ ...actual, [campo]: valor }))
  }

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setGuardando(true)
    setError('')
    setDetalles([])

    try {
      const nuevo = await pacientesApi.crear({
        ...formulario,
        nombre: formulario.nombre.trim(),
        cedula: formulario.cedula.trim(),
        telefono: formulario.telefono.trim(),
        email: formulario.email.trim(),
        alergias: formulario.alergias?.trim() || undefined,
      })
      navegar(`/pacientes/${nuevo.id}`, {
        replace: true,
        state: { mensaje: `Paciente "${nuevo.nombre}" registrado correctamente.` },
      })
    } catch (e) {
      setError(mensajeDeError(e))
      setDetalles(detallesDeError(e))
      setGuardando(false)
    }
  }

  // La ruta también se protegerá por rol en App.tsx; esto es una segunda barrera.
  if (!puede('pacientes:crear')) {
    return (
      <section className="pila">
        <div className="alerta alerta-error" role="alert">
          <strong>Acceso denegado: tu rol no puede registrar pacientes.</strong>
        </div>
        <Link className="boton boton-suave" to="/pacientes">
          Volver a la lista
        </Link>
      </section>
    )
  }

  return (
    <section className="pila" aria-labelledby="titulo-paciente-nuevo">
      <header className="cabecera-seccion">
        <div>
          <p className="eyebrow">Pacientes</p>
          <h1 id="titulo-paciente-nuevo">Registrar paciente</h1>
          <p className="ayuda">Los campos marcados con * son obligatorios.</p>
        </div>
        <Link className="boton boton-suave" to="/pacientes">
          Volver a la lista
        </Link>
      </header>

      {error && (
        <div id={idError} className="alerta alerta-error" role="alert">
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

      <form
        className="tarjeta formulario"
        onSubmit={guardar}
        aria-labelledby="titulo-paciente-nuevo"
        aria-describedby={error ? idError : undefined}
        aria-busy={guardando}
      >
        <h2>Datos del paciente</h2>
        <div className="rejilla-formulario">
          <label className="campo">
            <span>Nombre completo *</span>
            <input
              name="nombre"
              value={formulario.nombre}
              onChange={(evento) => cambiar('nombre', evento.target.value)}
              autoComplete="name"
              minLength={2}
              maxLength={100}
              autoFocus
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
              autoComplete="tel"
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
              autoComplete="email"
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
              max={hoy()}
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
              placeholder="Ej. Penicilina"
            />
          </label>
        </div>

        <div className="acciones">
          <button type="submit" className="boton boton-primario" disabled={guardando}>
            {guardando ? 'Guardando…' : 'Guardar paciente'}
          </button>
          <button
            type="button"
            className="boton boton-suave"
            onClick={() => {
              setFormulario(FORMULARIO_VACIO)
              setError('')
              setDetalles([])
            }}
            disabled={guardando}
          >
            Limpiar formulario
          </button>
        </div>
      </form>
    </section>
  )
}
