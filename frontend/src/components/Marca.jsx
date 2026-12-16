import { Link } from 'react-router-dom';
import logo from '../images/logo-tec.png';

export default function Marca() {
  return (
    <Link to="/" className="marca">
      <img className="marca__logo" src={logo} alt="" />
      <span className="marca__texto">
        <span className="marca__titulo">Bolsa de empleo</span>
        <span className="marca__subtitulo">ITL / Laguna</span>
      </span>
    </Link>
  );
}
