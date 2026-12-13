import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth.js';
import { useCatalogos } from '../hooks/useCatalogos.js';

// Respaldo si el API no responde; el catálogo real llega de GET /catalogos.
const MUNICIPIOS_RESPALDO = [
  'Torreón',
  'Gómez Palacio',
  'Lerdo',
  'Matamoros',
  'Francisco I. Madero',
  'San Pedro',
];

const PASOS = [
  {
    titulo: 'Crea tu cuenta',
    texto: 'Con tu correo y una contraseña. El registro siempre crea una cuenta de usuario.',
  },
  {
    titulo: 'Busca o publica',
    texto: 'Filtra por municipio y modalidad, o publica la vacante de tu empresa.',
  },
  {
    titulo: 'Postula',
    texto: 'Cada vacante indica a dónde enviar tu solicitud y qué pide el puesto.',
  },
];

export default function Inicio() {
  const { autenticado, usuario } = useAuth();
  const { datos: catalogos } = useCatalogos();
  const municipios = catalogos?.municipios ?? MUNICIPIOS_RESPALDO;

  return (
    <>
      <section className="portada">
        <div className="contenedor portada__interior">
          <h1 className="portada__titulo">Trabajo cerca de casa.</h1>
          <p className="portada__texto">
            Vacantes de empresas de la Comarca Lagunera para estudiantes y egresados del Instituto
            Tecnológico de La Laguna.
          </p>

          <div className="portada__acciones">
            <Link to="/vacantes" className="boton boton--primario boton--grande">
              Ver vacantes
            </Link>
            <Link to="/vacantes/nueva" className="boton boton--secundario boton--grande">
              Publicar vacante
            </Link>
          </div>

          {autenticado ? (
            <p className="portada__sesion">
              Sesión iniciada como <strong>{usuario.nombre}</strong> ({usuario.rol}).
            </p>
          ) : (
            <p className="portada__sesion">
              ¿Representas a una empresa? <Link to="/registro">Crea una cuenta</Link> para
              publicar.
            </p>
          )}
        </div>

        <div className="franja-municipios">
          <div className="contenedor franja-municipios__interior">
            <p className="franja-municipios__intro">Publicamos en</p>
            <ul className="franja-municipios__lista">
              {municipios.map((municipio) => (
                <li key={municipio}>{municipio}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="seccion contenedor" aria-labelledby="como-funciona">
        <div className="seccion__encabezado">
          <h2 id="como-funciona">Cómo funciona</h2>
          <p>Sin registros eternos ni intermediarios.</p>
        </div>

        <ol className="pasos">
          {PASOS.map((paso, indice) => (
            <li key={paso.titulo} className="pasos__item">
              <span className="pasos__numero" aria-hidden="true">
                {indice + 1}
              </span>
              <h3>{paso.titulo}</h3>
              <p>{paso.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="seccion seccion--franja" aria-labelledby="para-empresas">
        <div className="contenedor seccion__dos-columnas">
          <div>
            <h2 id="para-empresas">Publica la vacante de tu empresa</h2>
            <p>
              El formulario pide título, descripción, modalidad, municipio y una forma de contacto.
              La oferta aparece en el listado público y queda ligada a la cuenta que la publicó.
            </p>
            <p className="texto-suave">
              Solo el personal administrador del sitio puede retirar una vacante del listado.
            </p>
          </div>
          <div className="seccion__acciones">
            <Link to="/vacantes/nueva" className="boton boton--primario">
              Publicar vacante
            </Link>
            <Link to="/login" className="boton boton--fantasma">
              Ya tengo cuenta
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
