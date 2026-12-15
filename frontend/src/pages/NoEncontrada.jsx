import { Link } from 'react-router-dom';

export default function NoEncontrada() {
  return (
    <div className="contenedor">
      <div className="pagina-404">
        <p className="pagina-404__codigo">404</p>
        <h1>Esta página no existe</h1>
        <p className="pagina-404__texto">
          Puede que el enlace esté mal escrito o que el contenido ya no esté disponible.
        </p>
        <div className="pagina-404__acciones">
          <Link to="/" className="boton boton--primario">
            Volver al inicio
          </Link>
          <Link to="/vacantes" className="boton boton--secundario">
            Ver vacantes
          </Link>
        </div>
      </div>
    </div>
  );
}
