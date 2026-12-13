import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth.js';
import Boton from './Boton.jsx';
import Insignia from './Insignia.jsx';
import Marca from './Marca.jsx';

const ENLACES = [
  { a: '/', texto: 'Inicio', fin: true },
  { a: '/vacantes', texto: 'Vacantes' },
  { a: '/vacantes/nueva', texto: 'Publicar' },
];

function claseEnlace({ isActive }) {
  return isActive ? 'navegacion__enlace navegacion__enlace--activo' : 'navegacion__enlace';
}

export default function Layout() {
  const { usuario, autenticado, esAdmin, cerrarSesion } = useAuth();
  const navegar = useNavigate();

  function salir() {
    cerrarSesion();
    navegar('/');
  }

  return (
    <div className="aplicacion">
      <a className="salto-contenido" href="#contenido">
        Saltar al contenido
      </a>

      <header className="cabecera">
        <div className="contenedor cabecera__interior">
          <Marca />

          <nav className="navegacion" aria-label="Navegación principal">
            {ENLACES.map((enlace) => (
              <NavLink key={enlace.a} to={enlace.a} end={enlace.fin} className={claseEnlace}>
                {enlace.texto}
              </NavLink>
            ))}
          </nav>

          <div className="cabecera__sesion">
            {autenticado ? (
              <>
                <span className="cabecera__saludo">
                  {usuario.nombre}
                  <Insignia variante={esAdmin ? 'admin' : 'usuario'}>{usuario.rol}</Insignia>
                </span>
                <Boton variante="fantasma" onClick={salir}>
                  Salir
                </Boton>
              </>
            ) : (
              <>
                <NavLink to="/login" className="navegacion__enlace">
                  Entrar
                </NavLink>
                <NavLink to="/registro" className="boton boton--primario boton--compacto">
                  Crear cuenta
                </NavLink>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="contenido" className="contenido">
        <Outlet />
      </main>

      <footer className="pie">
        <div className="contenedor pie__interior">
          <p>
            <strong>Bolsa de empleo ITL / Laguna</strong>. Proyecto académico de Desarrollo Web
            FullStack I.
          </p>
          <p className="pie__nota">Datos de ejemplo ficticios de la Comarca Lagunera.</p>
        </div>
      </footer>
    </div>
  );
}
