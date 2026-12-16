import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth.js';
import Boton from './Boton.jsx';
import Insignia from './Insignia.jsx';
import Marca from './Marca.jsx';

const ENLACES = [
  { a: '/', texto: 'Inicio', fin: true },
  { a: '/vacantes', texto: 'Vacantes' },
  { a: '/vacantes/nueva', texto: 'Publicar' },
];

function claseEnlace(activo) {
  return activo ? 'navegacion__enlace navegacion__enlace--activo' : 'navegacion__enlace';
}

function iniciales(nombre) {
  return nombre
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((palabra) => palabra.charAt(0))
    .join('')
    .toUpperCase();
}

export default function Layout() {
  const { usuario, autenticado, esAdmin, cerrarSesion } = useAuth();
  const navegar = useNavigate();
  const { pathname } = useLocation();

  function estaActivo(enlace) {
    if (enlace.a === '/vacantes') {
      return pathname === '/vacantes' || (pathname.startsWith('/vacantes/') && pathname !== '/vacantes/nueva');
    }
    return pathname === enlace.a;
  }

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
              <NavLink
                key={enlace.a}
                to={enlace.a}
                end={enlace.fin}
                className={claseEnlace(estaActivo(enlace))}
              >
                {enlace.texto}
              </NavLink>
            ))}
          </nav>

          <div className="cabecera__sesion">
            {autenticado ? (
              <>
                <span className="cabecera__perfil">
                  <span className="cabecera__avatar" aria-hidden="true">
                    {iniciales(usuario.nombre)}
                  </span>
                  <span className="cabecera__saludo">
                    <span className="cabecera__nombre">{usuario.nombre}</span>
                    {esAdmin && <Insignia variante="admin">Admin</Insignia>}
                  </span>
                </span>
                <Boton variante="fantasma" onClick={salir}>
                  Salir
                </Boton>
              </>
            ) : (
              <>
                <NavLink to="/login" className="navegacion__enlace cabecera__entrar">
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
          <div className="pie__marca">
            <p>
              <strong>Bolsa de empleo ITL / Laguna</strong>
            </p>
            <p className="pie__texto">
              Un puente entre el talento de la Comarca Lagunera y las empresas que buscan crecer
              cerca de casa.
            </p>
          </div>

          <nav className="pie__enlaces" aria-label="Enlaces del pie">
            <Link to="/">Inicio</Link>
            <Link to="/vacantes">Vacantes</Link>
            <Link to="/vacantes/nueva">Publicar</Link>
            {!autenticado && <Link to="/login">Entrar</Link>}
          </nav>

          <p className="pie__nota">
            Proyecto académico de Desarrollo Web FullStack I. Datos de ejemplo ficticios de la
            Comarca Lagunera.
          </p>
        </div>
      </footer>
    </div>
  );
}
