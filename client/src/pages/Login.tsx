import { useEffect, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { detallesDeError, mensajeDeError } from '../api/errors'
import { useAuth } from '../auth/useAuth'

interface EstadoUbicacion {
  desde?: string
}

export function Login() {
  const { autenticado, iniciarSesion } = useAuth()
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const desde = (ubicacion.state as EstadoUbicacion | null)?.desde ?? '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [detalles, setDetalles] = useState<string[]>([])
  const [enviando, setEnviando] = useState(false)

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
      <form className="tarjeta formulario formulario-login" onSubmit={enviar}>
        <div>
          <p className="eyebrow">Policlínico ULEAM</p>
          <h1>Iniciar sesión</h1>
          <p className="ayuda">
            Gestiona pacientes y citas según el rol de tu cuenta.
          </p>
        </div>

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

        <label className="campo">
          <span>Correo electrónico</span>
          <input
            type="email"
            value={email}
            onChange={(evento) => setEmail(evento.target.value)}
            autoComplete="username"
            placeholder="usuario@uleam.edu.ec"
            required
          />
        </label>

        <label className="campo">
          <span>Contraseña</span>
          <input
            type="password"
            value={password}
            onChange={(evento) => setPassword(evento.target.value)}
            autoComplete="current-password"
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
