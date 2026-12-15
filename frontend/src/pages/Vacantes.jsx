import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import Alerta from '../components/Alerta.jsx';
import Boton from '../components/Boton.jsx';
import Cargando from '../components/Cargando.jsx';
import Campo from '../components/Campo.jsx';
import EstadoVacio from '../components/EstadoVacio.jsx';
import Insignia from '../components/Insignia.jsx';
import Selector from '../components/Selector.jsx';
import { useCatalogos } from '../hooks/useCatalogos.js';
import { listarVacantes } from '../services/api.js';
import { formatearFecha, formatearSalario } from '../utils/formato.js';

const TAMANO_PAGINA = 10;

function etiquetaModalidad(valor) {
  return valor.charAt(0).toUpperCase() + valor.slice(1);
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

function Buscador({ q, alBuscar }) {
  const [texto, setTexto] = useState(q);

  function enviar(evento) {
    evento.preventDefault();
    alBuscar(texto.trim().slice(0, 80));
  }

  return (
    <form className="filtros__busqueda" role="search" onSubmit={enviar}>
      <Campo
        id="filtro-q"
        etiqueta="Buscar"
        value={texto}
        onChange={(evento) => setTexto(evento.target.value)}
        maxLength={80}
        placeholder="Puesto, empresa o palabra clave"
      />
      <Boton tipo="submit" variante="secundario">
        Buscar
      </Boton>
    </form>
  );
}

function Resultados({ modalidad, municipio, q, pagina, desde, hayFiltros, alCambiarPagina, alLimpiar }) {
  const [resultado, setResultado] = useState(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const control = new AbortController();
    let vigente = true;

    listarVacantes({
      modalidad,
      municipio,
      q,
      page: pagina,
      limit: TAMANO_PAGINA,
      signal: control.signal,
    })
      .then((datos) => {
        if (vigente) setResultado({ datos });
      })
      .catch((error) => {
        if (!vigente || error.name === 'CanceledError' || error.name === 'AbortError') return;
        setResultado({ error });
      });

    return () => {
      vigente = false;
      control.abort();
    };
  }, [modalidad, municipio, q, pagina, intento]);

  if (!resultado) {
    return <Cargando mensaje="Buscando vacantes…" />;
  }

  if (resultado.error) {
    return (
      <div className="listado__error">
        <Alerta tipo="error" titulo="No pudimos cargar las vacantes">
          {resultado.error.message}
        </Alerta>
        <Boton
          variante="secundario"
          onClick={() => {
            setResultado(null);
            setIntento((valor) => valor + 1);
          }}
        >
          Reintentar
        </Boton>
      </div>
    );
  }

  const { vacantes, total, pagina: paginaActual, paginas, limite } = resultado.datos;

  if (!total) {
    return (
      <>
        <p className="listado__resumen" aria-live="polite">
          0 vacantes
        </p>
        {hayFiltros ? (
          <EstadoVacio
            titulo="No hay vacantes con estos filtros"
            accion={
              <Boton variante="secundario" onClick={alLimpiar}>
                Limpiar filtros
              </Boton>
            }
          >
            Prueba con otra modalidad, otro municipio o una búsqueda más corta.
          </EstadoVacio>
        ) : (
          <EstadoVacio
            titulo="Todavía no hay vacantes publicadas"
            accion={
              <Link to="/vacantes/nueva" className="boton boton--primario">
                Publicar la primera
              </Link>
            }
          >
            Cuando alguien publique una oferta aparecerá aquí.
          </EstadoVacio>
        )}
      </>
    );
  }

  const primero = (paginaActual - 1) * limite + 1;
  const ultimo = primero + vacantes.length - 1;

  if (!vacantes.length) {
    return (
      <>
        <p className="listado__resumen" aria-live="polite">
          {total} vacantes en total
        </p>
        <EstadoVacio
          titulo="Esta página ya no tiene vacantes"
          accion={
            <Boton variante="secundario" onClick={() => alCambiarPagina(1)}>
              Ir a la primera página
            </Boton>
          }
        >
          Hay {total} vacantes publicadas.
        </EstadoVacio>
      </>
    );
  }

  return (
    <>
      <p className="listado__resumen" aria-live="polite">
        Mostrando {primero}–{ultimo} de {total} vacantes
      </p>

      <ul className="lista-vacantes" aria-label="Resultados de vacantes">
        {vacantes.map((vacante) => (
          <li key={vacante.id}>
            <article className="vacante-fila">
              <div className="vacante-fila__marca" aria-hidden="true">
                {iniciales(vacante.empresa)}
              </div>

              <div className="vacante-fila__cuerpo">
                <div className="vacante-fila__etiquetas">
                  <Insignia variante={vacante.modalidad}>{vacante.modalidad}</Insignia>
                  <span className="vacante-fila__municipio">{vacante.municipio}</span>
                </div>

                <h2 className="vacante-fila__titulo">
                  <Link to={`/vacantes/${vacante.id}`} state={{ desde }}>
                    {vacante.titulo}
                  </Link>
                </h2>

                <p className="vacante-fila__empresa">{vacante.empresa}</p>
                <p className="vacante-fila__descripcion">{vacante.descripcion}</p>
              </div>

              <div className="vacante-fila__datos">
                {vacante.salario !== null && vacante.salario !== undefined ? (
                  <p className="vacante-fila__salario">
                    {formatearSalario(vacante.salario)}
                    <span> al mes</span>
                  </p>
                ) : (
                  <p className="vacante-fila__salario vacante-fila__salario--convenir">A convenir</p>
                )}
                <p className="vacante-fila__fecha">
                  <time dateTime={vacante.createdAt}>{formatearFecha(vacante.createdAt)}</time>
                </p>
              </div>
            </article>
          </li>
        ))}
      </ul>

      {paginas > 1 && (
        <nav className="paginacion" aria-label="Paginación de vacantes">
          <Boton
            variante="secundario"
            disabled={paginaActual <= 1}
            onClick={() => alCambiarPagina(paginaActual - 1)}
          >
            Anterior
          </Boton>
          <p className="paginacion__estado">
            Página {paginaActual} de {paginas} · {total} vacantes
          </p>
          <Boton
            variante="secundario"
            disabled={paginaActual >= paginas}
            onClick={() => alCambiarPagina(paginaActual + 1)}
          >
            Siguiente
          </Boton>
        </nav>
      )}
    </>
  );
}

export default function Vacantes() {
  const [parametros, setParametros] = useSearchParams();
  const ubicacion = useLocation();
  const { datos: catalogos, cargando: cargandoCatalogos, error: errorCatalogos, reintentar } =
    useCatalogos();

  const modalidad = parametros.get('modalidad') ?? '';
  const municipio = parametros.get('municipio') ?? '';
  const q = parametros.get('q') ?? '';
  const pagina = Math.max(1, Number.parseInt(parametros.get('page') ?? '1', 10) || 1);

  const hayFiltros = Boolean(modalidad || municipio || q || pagina > 1);
  const desde = `${ubicacion.pathname}${ubicacion.search}`;
  const [aviso] = useState(() => ubicacion.state?.aviso ?? '');

  function actualizarFiltro(clave, valor) {
    const siguiente = new URLSearchParams(parametros);

    if (valor) siguiente.set(clave, valor);
    else siguiente.delete(clave);

    siguiente.delete('page');
    setParametros(siguiente);
  }

  function cambiarPagina(nueva) {
    const siguiente = new URLSearchParams(parametros);

    if (nueva > 1) siguiente.set('page', String(nueva));
    else siguiente.delete('page');

    setParametros(siguiente);
  }

  function limpiar() {
    setParametros(new URLSearchParams());
  }

  return (
    <div className="contenedor pagina-vacantes">
      <header className="pagina-vacantes__encabezado">
        <p className="pagina__antetitulo">Bolsa de empleo ITL / Laguna</p>
        <h1 className="pagina__titulo">Vacantes de la Comarca Lagunera</h1>
        <p className="pagina__texto">
          Ofertas de empresas de la región para estudiantes y egresados del Instituto Tecnológico de
          La Laguna.
        </p>
      </header>

      {aviso && (
        <Alerta tipo="exito" titulo="Listo">
          {aviso}
        </Alerta>
      )}

      {errorCatalogos && (
        <Alerta tipo="error" titulo="No pudimos cargar los filtros">
          {errorCatalogos}{' '}
          <button type="button" className="enlace-boton" onClick={reintentar}>
            Reintentar
          </button>
        </Alerta>
      )}

      <div className="pagina-vacantes__cuerpo">
        <aside className="filtros-panel" aria-labelledby="filtros-titulo">
          <div className="filtros-panel__encabezado">
            <h2 id="filtros-titulo">Filtrar vacantes</h2>
            <p>Ajusta la búsqueda a lo que necesitas.</p>
          </div>

          <div className="filtros" aria-label="Filtros de vacantes">
            <Selector
              id="filtro-modalidad"
              etiqueta="Modalidad"
              value={modalidad}
              onChange={(evento) => actualizarFiltro('modalidad', evento.target.value)}
              disabled={cargandoCatalogos || !catalogos}
            >
              <option value="">Todas</option>
              {catalogos?.modalidades.map((valor) => (
                <option key={valor} value={valor}>
                  {etiquetaModalidad(valor)}
                </option>
              ))}
            </Selector>

            <Selector
              id="filtro-municipio"
              etiqueta="Municipio"
              value={municipio}
              onChange={(evento) => actualizarFiltro('municipio', evento.target.value)}
              disabled={cargandoCatalogos || !catalogos}
            >
              <option value="">Todos</option>
              {catalogos?.municipios.map((valor) => (
                <option key={valor} value={valor}>
                  {valor}
                </option>
              ))}
            </Selector>

            <Buscador key={q} q={q} alBuscar={(texto) => actualizarFiltro('q', texto)} />

            <Boton variante="fantasma" onClick={limpiar} disabled={!hayFiltros}>
              Limpiar
            </Boton>
          </div>
        </aside>

        <section className="resultados" aria-label="Resultados de la búsqueda">
          <Resultados
            key={`${modalidad}|${municipio}|${q}|${pagina}`}
            modalidad={modalidad}
            municipio={municipio}
            q={q}
            pagina={pagina}
            desde={desde}
            hayFiltros={hayFiltros}
            alCambiarPagina={cambiarPagina}
            alLimpiar={limpiar}
          />
        </section>
      </div>
    </div>
  );
}
