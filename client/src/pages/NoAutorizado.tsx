import { Link } from 'react-router-dom'

export function NoAutorizado() {
  return (
    <div className="pantalla-login">
      <div className="tarjeta pila">
        <p className="eyebrow">Error 403</p>
        <h1>Acceso denegado</h1>
        <p className="ayuda">
          Tu rol no tiene permiso para esta sección. Si crees que es un error,
          inicia sesión con una cuenta autorizada.
        </p>
        <Link className="boton boton-primario" to="/">
          Volver al inicio
        </Link>
      </div>
    </div>
  )
}
