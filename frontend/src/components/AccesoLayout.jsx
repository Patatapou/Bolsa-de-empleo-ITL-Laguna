import { Link } from 'react-router-dom';
import logo from '../images/logo-tec.png';

export default function AccesoLayout({ children }) {
  return (
    <div className="acceso">
      <div className="contenedor acceso__interior">
        <aside className="acceso__panel">
          <Link to="/" className="acceso__marca">
            <img src={logo} alt="" />
            <span>
              <strong>Bolsa de empleo</strong>
              <span>ITL / Laguna</span>
            </span>
          </Link>

          <h2>Talento lagunero, oportunidades cercanas.</h2>
          <p>
            Un espacio para que las empresas de la Comarca publiquen sus vacantes y los estudiantes
            del ITL encuentren su siguiente paso.
          </p>

          <ul className="acceso__lista">
            <li>Publica una vacante en minutos.</li>
            <li>Llega a estudiantes y egresados de la región.</li>
            <li>Recibe solicitudes directo en tu correo.</li>
          </ul>

          <p className="acceso__nota">Instituto Tecnológico de La Laguna</p>
        </aside>

        <div className="acceso__formulario">{children}</div>
      </div>
    </div>
  );
}
