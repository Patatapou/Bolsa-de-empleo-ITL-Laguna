import { Link } from 'react-router-dom';

export default function Marca() {
  return (
    <Link to="/" className="marca" aria-label="Bolsa de empleo ITL / Laguna, ir al inicio">
      <span className="marca__siglas" aria-hidden="true">
        ITL
      </span>
      <span className="marca__texto">
        <span className="marca__titulo">Bolsa de empleo</span>
        <span className="marca__subtitulo">ITL / Laguna</span>
      </span>
    </Link>
  );
}
