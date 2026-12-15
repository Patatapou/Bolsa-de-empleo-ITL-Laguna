import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth.js';
import { useCatalogos } from '../hooks/useCatalogos.js';
import heroLaguna from '../images/hero-laguna.svg';
import logo from '../images/logo-tec.png';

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
  const modalidades = catalogos?.modalidades?.length ?? 3;

  return (
    <>
      <section className="portada">
        <div className="contenedor portada__interior">
          <div className="portada__contenido">
            <p className="portada__antetitulo">
              Bolsa de empleo · Instituto Tecnológico de La Laguna
            </p>
            <h1 className="portada__titulo">Trabajo cerca de casa.</h1>
            <p className="portada__texto">
              Vacantes de empresas de la Comarca Lagunera para estudiantes y egresados del Instituto
              Tecnológico de La Laguna.
            </p>

            <div className="portada__datos">
              <div>
                <strong>{municipios.length}</strong>
                <span>municipios</span>
              </div>
              <div>
                <strong>{modalidades}</strong>
                <span>modalidades</span>
              </div>
              <div>
                <strong>ITL</strong>
                <span>comunidad lagunera</span>
              </div>
            </div>

            <div className="portada__acciones">
              <Link to="/vacantes" className="boton boton--primario boton--grande">
                Ver vacantes
              </Link>
              <a href="#como-funciona" className="boton boton--secundario boton--grande">
                Cómo funciona
              </a>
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

          <figure className="portada__figura">
            <img
              className="portada__ilustracion"
              src={heroLaguna}
              alt="Mapa ilustrado de la Comarca Lagunera con los municipios conectados entre sí."
            />
            <figcaption className="portada__sello">
              <img className="portada__sello-logo" src={logo} alt="" />
              <span>
                <strong>Instituto Tecnológico de La Laguna</strong>
                <span>Bolsa de empleo</span>
              </span>
            </figcaption>
          </figure>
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
        <div className="contenedor seccion__empresas">
          <h2 id="para-empresas">Publica la vacante de tu empresa</h2>
          <div className="seccion__empresas-texto">
            <p>
              El formulario pide título, descripción, modalidad, municipio y una forma de contacto.
              La oferta aparece en el listado público y queda ligada a la cuenta que la publicó.
            </p>
            <p className="texto-suave">
              Solo el personal administrador del sitio puede retirar una vacante del listado.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
