import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Alerta from '../components/Alerta.jsx';
import Boton from '../components/Boton.jsx';
import Campo from '../components/Campo.jsx';
import Cargando from '../components/Cargando.jsx';
import Selector from '../components/Selector.jsx';
import { useAuth } from '../context/useAuth.js';
import { useCatalogos } from '../hooks/useCatalogos.js';
import { crearVacante } from '../services/api.js';
import { hayErrores, validarVacante } from '../utils/validacion.js';

const VALORES_INICIALES = {
  titulo: '',
  empresa: '',
  descripcion: '',
  modalidad: '',
  municipio: '',
  contacto: '',
  salario: '',
  requisitos: '',
};

function etiquetaModalidad(valor) {
  return valor.charAt(0).toUpperCase() + valor.slice(1);
}

export default function AltaVacante() {
  const { usuario } = useAuth();
  const ubicacion = useLocation();
  const navegar = useNavigate();
  const { datos: catalogos, cargando: cargandoCatalogos, error: errorCatalogos, reintentar } =
    useCatalogos();

  const [valores, setValores] = useState(VALORES_INICIALES);
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [enviando, setEnviando] = useState(false);

  function cambiar(campo) {
    return (evento) => {
      const { value } = evento.target;
      setValores((previos) => ({ ...previos, [campo]: value }));

      if (errores[campo]) {
        setErrores((previos) => ({ ...previos, [campo]: '' }));
      }
    };
  }

  async function enviar(evento) {
    evento.preventDefault();

    if (enviando) return;

    const nuevosErrores = validarVacante(valores);
    setErrores(nuevosErrores);

    if (hayErrores(nuevosErrores)) {
      const primerCampo = Object.keys(nuevosErrores).find((campo) => nuevosErrores[campo]);
      document.getElementById(`vacante-${primerCampo}`)?.focus();
      return;
    }

    const datos = {
      titulo: valores.titulo.trim(),
      empresa: valores.empresa.trim(),
      descripcion: valores.descripcion.trim(),
      modalidad: valores.modalidad,
      municipio: valores.municipio,
      contacto: valores.contacto.trim(),
    };

    if (valores.salario.trim()) datos.salario = Number(valores.salario);
    if (valores.requisitos.trim()) datos.requisitos = valores.requisitos.trim();

    setEnviando(true);
    setErrorServidor('');

    try {
      const vacante = await crearVacante(datos);
      navegar(`/vacantes/${vacante.id}`, { state: { aviso: 'Vacante publicada' } });
    } catch (error) {
      if (error.estado === 401) {
        navegar('/login', { state: { desde: `${ubicacion.pathname}${ubicacion.search}` } });
      } else {
        setErrorServidor(error.message);
      }
    } finally {
      setEnviando(false);
    }
  }

  if (cargandoCatalogos && !catalogos) {
    return (
      <div className="contenedor pagina">
        <Cargando mensaje="Cargando catálogos…" />
      </div>
    );
  }

  if (errorCatalogos) {
    return (
      <div className="contenedor pagina">
        <h1 className="pagina__titulo">Nueva vacante</h1>
        <Alerta tipo="error" titulo="No pudimos cargar los catálogos">
          {errorCatalogos}
        </Alerta>
        <div className="pagina-404__acciones">
          <Boton variante="secundario" onClick={reintentar}>
            Reintentar
          </Boton>
          <Link to="/vacantes" className="boton boton--fantasma">
            Volver al listado
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="contenedor pagina-formulario">
      <header className="pagina-formulario__encabezado">
        <p className="pagina__antetitulo">Publicar</p>
        <h1 className="pagina__titulo">Nueva vacante</h1>
        <p className="pagina__texto">
          Publicas como <strong>{usuario.nombre}</strong>. La oferta aparecerá en el listado público
          en cuanto la envíes.
        </p>
      </header>

      {errorServidor && (
        <Alerta tipo="error" titulo="No pudimos publicar la vacante">
          {errorServidor}
        </Alerta>
      )}

      <div className="alta__cuerpo">
        <div className="panel-formulario">
          <form className="formulario formulario--vacante" onSubmit={enviar} noValidate>
          <div className="formulario__rejilla">
            <Campo
              id="vacante-titulo"
              etiqueta="Título del puesto"
              value={valores.titulo}
              onChange={cambiar('titulo')}
              error={errores.titulo}
              maxLength={120}
              placeholder="Desarrollador Full Stack"
              ayuda="Entre 1 y 120 caracteres."
              required
            />

            <Campo
              id="vacante-empresa"
              etiqueta="Empresa"
              value={valores.empresa}
              onChange={cambiar('empresa')}
              error={errores.empresa}
              maxLength={120}
              placeholder="Nombre de la empresa"
              ayuda="Entre 1 y 120 caracteres."
              required
            />

            <Selector
              id="vacante-modalidad"
              etiqueta="Modalidad"
              value={valores.modalidad}
              onChange={cambiar('modalidad')}
              error={errores.modalidad}
              required
            >
              <option value="">Elige una modalidad</option>
              {catalogos.modalidades.map((valor) => (
                <option key={valor} value={valor}>
                  {etiquetaModalidad(valor)}
                </option>
              ))}
            </Selector>

            <Selector
              id="vacante-municipio"
              etiqueta="Municipio"
              value={valores.municipio}
              onChange={cambiar('municipio')}
              error={errores.municipio}
              required
            >
              <option value="">Elige un municipio</option>
              {catalogos.municipios.map((valor) => (
                <option key={valor} value={valor}>
                  {valor}
                </option>
              ))}
            </Selector>

            <Campo
              id="vacante-salario"
              etiqueta="Salario mensual"
              tipo="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={valores.salario}
              onChange={cambiar('salario')}
              error={errores.salario}
              placeholder="22000"
              ayuda="Opcional. Cantidad en pesos, sin centavos."
            />

            <Campo
              id="vacante-contacto"
              etiqueta="Contacto para postular"
              value={valores.contacto}
              onChange={cambiar('contacto')}
              error={errores.contacto}
              maxLength={300}
              placeholder="correo@empresa.mx o teléfono"
              ayuda="Entre 5 y 300 caracteres."
              required
            />

            <Campo
              id="vacante-descripcion"
              etiqueta="Descripción"
              multilinea
              filas={7}
              className="campo--ancho"
              value={valores.descripcion}
              onChange={cambiar('descripcion')}
              error={errores.descripcion}
              maxLength={2000}
              placeholder="Qué hará la persona, con qué equipo trabajará y en qué condiciones."
              ayuda="Obligatoria. Máximo 2000 caracteres."
              required
            />

            <Campo
              id="vacante-requisitos"
              etiqueta="Requisitos"
              multilinea
              filas={5}
              className="campo--ancho"
              value={valores.requisitos}
              onChange={cambiar('requisitos')}
              error={errores.requisitos}
              maxLength={1000}
              placeholder="Estudios, experiencia, herramientas o idiomas deseables."
              ayuda="Opcional. Máximo 1000 caracteres."
            />
          </div>

          <div className="formulario__acciones">
            <Boton tipo="submit" cargando={enviando}>
              {enviando ? 'Publicando…' : 'Publicar vacante'}
            </Boton>
            <Link to="/vacantes" className="boton boton--fantasma">
              Cancelar
            </Link>
          </div>
        </form>
        </div>

        <aside className="alta__consejos" aria-labelledby="consejos-alta">
          <h2 id="consejos-alta">Antes de publicar</h2>
          <ul className="alta__lista">
            <li>Sé específico en el título: el puesto se entiende mejor que una categoría amplia.</li>
            <li>Describe las tareas, el equipo y las condiciones reales del trabajo.</li>
            <li>Deja un correo o teléfono que revises con frecuencia.</li>
            <li>El salario es opcional, pero ayuda a que lleguen solicitudes más informadas.</li>
          </ul>
          <p className="alta__nota">
            La vacante aparecerá en el listado público en cuanto la envíes.
          </p>
        </aside>
      </div>
    </div>
  );
}
