import { Link } from 'react-router-dom';

export default function Marca() {
  return (
    <Link to="/" className="marca">
      <span className="marca__siglas">ITL</span>
      <span className="marca__texto">
        <span className="marca__titulo">Bolsa de empleo</span>
        <span className="marca__subtitulo">ITL / Laguna</span>
      </span>
    </Link>
  );
}
