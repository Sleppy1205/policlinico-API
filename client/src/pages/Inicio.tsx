import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { ETIQUETAS_ROL } from '../auth/permisos'

export function Inicio() {
  const { usuario, puede } = useAuth()

  if (!usuario) return null

  return (
    <section className="pila">
      <div className="tarjeta">
        <p className="eyebrow">Panel principal</p>
        <h1>Hola, {usuario.nombre}</h1>
        <p className="ayuda">
          Sesión activa como <strong>{ETIQUETAS_ROL[usuario.rol]}</strong>. Los
          accesos que ves dependen de tu rol y la API valida cada operación.
        </p>
      </div>

      <div className="rejilla">
        {puede('pacientes:leer') && (
          <article className="tarjeta">
            <h2>Pacientes</h2>
            <p className="ayuda">
              Consulta la colección paginada, busca por nombre o cédula y abre la
              ficha de cada paciente.
            </p>
            <Link className="boton boton-primario" to="/pacientes">
              Ver pacientes
            </Link>
          </article>
        )}

        {(puede('citas:leer') || puede('citas:propias')) && (
          <article className="tarjeta">
            <h2>{puede('citas:propias') ? 'Mis citas' : 'Citas'}</h2>
            <p className="ayuda">
              {puede('citas:propias')
                ? 'Revisa las citas asociadas al correo de tu cuenta.'
                : 'Agenda citas, revisa su detalle y actualiza su estado.'}
            </p>
            <Link className="boton boton-primario" to="/citas">
              {puede('citas:propias') ? 'Ver mis citas' : 'Ver citas'}
            </Link>
          </article>
        )}
      </div>

      <div className="tarjeta">
        <h2>Flujos cubiertos por el cliente</h2>
        <ul className="lista">
          <li>Login con JWT y sesión persistida (se descarta al expirar el token).</li>
          <li>Colección y detalle de pacientes y citas.</li>
          <li>Escrituras permitidas por rol (crear paciente, agendar o cambiar el estado de una cita).</li>
          <li>Mensajes claros para errores 400, 401, 403, 404 y 409 de la API.</li>
        </ul>
      </div>
    </section>
  )
}
