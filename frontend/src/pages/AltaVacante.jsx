import { Link } from 'react-router-dom';
import Alerta from '../components/Alerta.jsx';
import { useAuth } from '../context/useAuth.js';

export default function AltaVacante() {
  const { usuario } = useAuth();

  return (
    <div className="contenedor">
      <div className="pagina">
        <h1 className="pagina__titulo">Nueva vacante</h1>
        <p className="pagina__texto">
          Sesión iniciada como <strong>{usuario.nombre}</strong>. El formulario de publicación se
          habilita en la Fase 6 del proyecto.
        </p>

        <Alerta tipo="info" titulo="Contenido en preparación">
          Mientras tanto puedes revisar el <Link to="/">inicio</Link> o cerrar sesión desde la barra
          superior.
        </Alerta>
      </div>
    </div>
  );
}
