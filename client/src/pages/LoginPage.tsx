// ============================================
// Pantalla de inicio de sesión (ruta pública /login).
// - Llama a iniciarSesion() del AuthProvider (POST /api/auth/login).
// - Si ya hay sesión, redirige a la ruta de origen o al inicio.
// - Un 401 aquí significa credenciales incorrectas (no cierra sesión).
// ============================================

import { useEffect, useId, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { detallesDeError, mensajeDeError } from '../api/errors'
import { useAuth } from '../auth/useAuth'

interface EstadoUbicacion {
  desde?: string
}

export function LoginPage() {
  const { autenticado, iniciarSesion } = useAuth()
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const desde = (ubicacion.state as EstadoUbicacion | null)?.desde ?? '/'

  const idError = useId()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [detalles, setDetalles] = useState<string[]>([])
  const [enviando, setEnviando] = useState(false)

  // Si la sesión ya existe (o se acaba de iniciar), salimos del login.
  useEffect(() => {
    if (autenticado) navegar(desde, { replace: true })
  }, [autenticado, desde, navegar])

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setError('')
    setDetalles([])
    setEnviando(true)

    try {
      await iniciarSesion({ email: email.trim(), password })
      navegar(desde, { replace: true })
    } catch (e) {
      setError(mensajeDeError(e))
      setDetalles(detallesDeError(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="pantalla-login">
      <form
        className="tarjeta formulario formulario-login"
        onSubmit={enviar}
        aria-labelledby="titulo-login"
        aria-busy={enviando}
      >
        <div>
          <p className="eyebrow">Policlínico ULEAM</p>
          <h1 id="titulo-login">Iniciar sesión</h1>
          <p className="ayuda">
            Gestiona pacientes y citas según el rol de tu cuenta.
          </p>
        </div>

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

        <label className="campo">
          <span>Correo electrónico</span>
          <input
            type="email"
            name="email"
            value={email}
            onChange={(evento) => setEmail(evento.target.value)}
            autoComplete="username"
            placeholder="usuario@uleam.edu.ec"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? idError : undefined}
            autoFocus
            required
          />
        </label>

        <label className="campo">
          <span>Contraseña</span>
          <input
            type="password"
            name="password"
            value={password}
            onChange={(evento) => setPassword(evento.target.value)}
            autoComplete="current-password"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? idError : undefined}
            required
          />
        </label>

        <button type="submit" className="boton boton-primario" disabled={enviando}>
          {enviando ? 'Ingresando…' : 'Ingresar'}
        </button>

        <p className="ayuda ayuda-pequena">
          Administrador inicial: <code>admin@uleam.edu.ec</code> /{' '}
          <code>Admin12345</code>
        </p>
      </form>
    </div>
  )
}
