import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Alerta from '../components/Alerta.jsx';
import Boton from '../components/Boton.jsx';
import Cargando from '../components/Cargando.jsx';
import Insignia from '../components/Insignia.jsx';
import { useAuth } from '../context/useAuth.js';
import { eliminarVacante, obtenerVacante } from '../services/api.js';
import { esCorreo, formatearFecha, formatearSalario, rutaDeRegreso } from '../utils/formato.js';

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

function NoDisponible() {
  return (
    <div className="contenedor pagina">
      <p className="pagina__antetitulo">Vacante</p>
      <h1 className="pagina__titulo">Esta vacante ya no está disponible</h1>
      <p className="pagina__texto">
        Puede que se haya eliminado o que el enlace esté mal escrito. El resto del listado sigue
        abierto.
      </p>
      <div className="pagina-404__acciones">
        <Link to="/vacantes" className="boton boton--primario">
          Ver vacantes
        </Link>
        <Link to="/" className="boton boton--secundario">
          Ir al inicio
        </Link>
      </div>
    </div>
  );
}

function Contenido({ id }) {
  const { esAdmin } = useAuth();
  const ubicacion = useLocation();
  const navegar = useNavigate();

  const [resultado, setResultado] = useState(null);
  const [intento, setIntento] = useState(0);
  const [confirmando, setConfirmando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState('');
  const [aviso] = useState(() => ubicacion.state?.aviso ?? '');
  const desde = rutaDeRegreso(ubicacion.state?.desde);
  const rutaActual = `${ubicacion.pathname}${ubicacion.search}`;

  useEffect(() => {
    const control = new AbortController();
    let vigente = true;

    obtenerVacante(id, { signal: control.signal })
      .then((vacante) => {
        if (vigente) setResultado({ vacante });
      })
      .catch((error) => {
        if (!vigente || error.name === 'CanceledError' || error.name === 'AbortError') return;
        setResultado({ error });
      });

    return () => {
      vigente = false;
      control.abort();
    };
  }, [id, intento]);

  if (!resultado) {
    return <Cargando mensaje="Cargando vacante…" />;
  }

  if (resultado.error) {
    if (resultado.error.estado === 404) {
      return <NoDisponible />;
    }

    return (
      <div className="contenedor pagina">
        <Alerta tipo="error" titulo="No pudimos cargar la vacante">
          {resultado.error.message}
        </Alerta>
        <div className="pagina-404__acciones">
          <Boton
            variante="secundario"
            onClick={() => {
              setResultado(null);
              setIntento((valor) => valor + 1);
            }}
          >
            Reintentar
          </Boton>
          <Link to="/vacantes" className="boton boton--fantasma">
            Volver al listado
          </Link>
        </div>
      </div>
    );
  }

  const vacante = resultado.vacante;

  async function eliminar() {
    setEliminando(true);
    setErrorEliminar('');

    try {
      await eliminarVacante(vacante.id);
      navegar(desde, { state: { aviso: 'Vacante eliminada del listado' } });
    } catch (error) {
      if (error.estado === 401) {
        navegar('/login', { state: { desde: rutaActual } });
      } else if (error.estado === 403) {
        setErrorEliminar('No tienes permiso para eliminar vacantes.');
      } else {
        setErrorEliminar(error.message);
      }
    } finally {
      setEliminando(false);
    }
  }

  return (
    <div className="contenedor detalle-vacante">
      <Link to={desde} className="detalle-vacante__volver">
        Volver al listado
      </Link>

      {aviso && <Alerta tipo="exito">{aviso}</Alerta>}

      <header className="detalle-vacante__cabecera">
        <div className="detalle-vacante__empresa-fila">
          <div className="detalle-vacante__marca" aria-hidden="true">
            {iniciales(vacante.empresa)}
          </div>
          <div>
            <p className="detalle-vacante__empresa">{vacante.empresa}</p>
            <p className="detalle-vacante__meta">
              Publicada el{' '}
              <time dateTime={vacante.createdAt}>{formatearFecha(vacante.createdAt)}</time>
              {vacante.autor?.nombre && (
                <>
                  {' '}
                  por <strong>{vacante.autor.nombre}</strong>
                </>
              )}
            </p>
          </div>
        </div>

        <h1>{vacante.titulo}</h1>

        <div className="detalle-vacante__etiquetas">
          <Insignia variante={vacante.modalidad}>{vacante.modalidad}</Insignia>
          <Insignia variante="neutra">{vacante.municipio}</Insignia>
        </div>
      </header>

      <div className="detalle-vacante__cuerpo">
        <div className="detalle-vacante__texto">
          <section aria-labelledby="descripcion-vacante">
            <h2 id="descripcion-vacante">Descripción</h2>
            <p className="texto-largo">{vacante.descripcion}</p>
          </section>

          {vacante.requisitos && (
            <section aria-labelledby="requisitos-vacante">
              <h2 id="requisitos-vacante">Requisitos</h2>
              <p className="texto-largo">{vacante.requisitos}</p>
            </section>
          )}
        </div>

        <aside className="detalle-vacante__lateral">
          {vacante.salario !== null && vacante.salario !== undefined && (
            <div className="detalle-vacante__salario">
              <span>Salario mensual</span>
              <strong>{formatearSalario(vacante.salario)}</strong>
            </div>
          )}

          <section className="detalle-vacante__postular" aria-labelledby="postular-vacante">
            <h2 id="postular-vacante">Cómo postular</h2>
            <p>Envía tu solicitud directamente a:</p>
            {esCorreo(vacante.contacto) ? (
              <>
                <a
                  className="boton boton--primario detalle-vacante__postular-boton"
                  href={`mailto:${vacante.contacto}`}
                >
                  Postular por correo
                </a>
                <p className="detalle-vacante__contacto-linea">
                  o escribe a <a href={`mailto:${vacante.contacto}`}>{vacante.contacto}</a>
                </p>
              </>
            ) : (
              <p className="detalle-vacante__contacto">{vacante.contacto}</p>
            )}
          </section>
        </aside>
      </div>

      {esAdmin && (
        <section className="detalle-vacante__admin" aria-labelledby="admin-vacante">
          <h2 id="admin-vacante">Administración</h2>

          {errorEliminar && (
            <Alerta tipo="error" titulo="No se pudo eliminar la vacante">
              {errorEliminar}
            </Alerta>
          )}

          {!confirmando ? (
            <div className="detalle-vacante__admin-acciones">
              <Link to={`/vacantes/${vacante.id}/editar`} className="boton boton--secundario">
                Editar vacante
              </Link>
              <Boton variante="peligro" onClick={() => setConfirmando(true)}>
                Eliminar vacante
              </Boton>
            </div>
          ) : (
            <div className="confirmacion" role="group" aria-label="Confirmar eliminación">
              <p>¿Eliminar esta vacante? Esta acción no se puede deshacer.</p>
              <div className="confirmacion__acciones">
                <Boton variante="peligro" cargando={eliminando} onClick={eliminar}>
                  {eliminando ? 'Eliminando…' : 'Sí, eliminar'}
                </Boton>
                <Boton
                  variante="fantasma"
                  disabled={eliminando}
                  onClick={() => {
                    setConfirmando(false);
                    setErrorEliminar('');
                  }}
                >
                  Cancelar
                </Boton>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

export default function DetalleVacante() {
  const { id } = useParams();

  return <Contenido key={id} id={id} />;
}
