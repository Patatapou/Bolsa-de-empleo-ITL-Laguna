import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import Alerta from '../components/Alerta.jsx';
import Boton from '../components/Boton.jsx';
import Campo from '../components/Campo.jsx';
import Cargando from '../components/Cargando.jsx';
import Selector from '../components/Selector.jsx';
import { useAuth } from '../context/useAuth.js';
import { useCatalogos } from '../hooks/useCatalogos.js';
import { actualizarVacante, obtenerVacante } from '../services/api.js';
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

function valoresDeVacante(vacante) {
  return {
    titulo: vacante.titulo ?? '',
    empresa: vacante.empresa ?? '',
    descripcion: vacante.descripcion ?? '',
    modalidad: vacante.modalidad ?? '',
    municipio: vacante.municipio ?? '',
    contacto: vacante.contacto ?? '',
    salario: vacante.salario === null || vacante.salario === undefined ? '' : String(vacante.salario),
    requisitos: vacante.requisitos ?? '',
  };
}

export default function EditarVacante() {
  const { id } = useParams();
  const { esAdmin } = useAuth();
  const navegar = useNavigate();
  const { datos: catalogos, cargando: cargandoCatalogos, error: errorCatalogos, reintentar } =
    useCatalogos();

  const [vacante, setVacante] = useState(null);
  const [valores, setValores] = useState(VALORES_INICIALES);
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    let vigente = true;

    obtenerVacante(id)
      .then((resultado) => {
        if (!vigente) return;
        setVacante(resultado);
        setValores(valoresDeVacante(resultado));
      })
      .catch((error) => {
        if (vigente) setErrorServidor(error.message);
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, [id]);

  if (!esAdmin) {
    return <Navigate to={`/vacantes/${id}`} replace />;
  }

  function cambiar(campo) {
    return (evento) => {
      const { value } = evento.target;
      setValores((previos) => ({ ...previos, [campo]: value }));

      if (errores[campo]) {
        setErrores((previos) => ({ ...previos, [campo]: '' }));
      }
    };
  }

  async function guardar(evento) {
    evento.preventDefault();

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
      activa: vacante.activa,
    };

    if (valores.salario.trim()) datos.salario = Number(valores.salario);
    if (valores.requisitos.trim()) datos.requisitos = valores.requisitos.trim();

    setGuardando(true);
    setErrorServidor('');

    try {
      const actualizada = await actualizarVacante(id, datos);
      navegar(`/vacantes/${actualizada.id}`, {
        replace: true,
        state: { aviso: 'Vacante actualizada' },
      });
    } catch (error) {
      if (error.estado === 404) {
        setErrorServidor('La vacante ya no está disponible.');
      } else if (error.estado === 403) {
        setErrorServidor('No tienes permiso para editar esta vacante.');
      } else {
        setErrorServidor(error.message);
      }
    } finally {
      setGuardando(false);
    }
  }

  if (cargando || cargandoCatalogos) {
    return (
      <div className="contenedor pagina">
        <Cargando mensaje="Cargando datos de la vacante…" />
      </div>
    );
  }

  if (errorCatalogos) {
    return (
      <div className="contenedor pagina">
        <Alerta tipo="error" titulo="No pudimos cargar los catálogos">
          {errorCatalogos}
        </Alerta>
        <Boton variante="secundario" onClick={reintentar}>
          Reintentar
        </Boton>
      </div>
    );
  }

  if (errorServidor && !vacante) {
    return (
      <div className="contenedor pagina">
        <Alerta tipo="error" titulo="No pudimos cargar la vacante">
          {errorServidor}
        </Alerta>
        <Link to="/vacantes" className="boton boton--fantasma">
          Volver al listado
        </Link>
      </div>
    );
  }

  return (
    <div className="contenedor pagina-formulario">
      <header className="pagina-formulario__encabezado">
        <p className="pagina__antetitulo">Administración</p>
        <h1 className="pagina__titulo">Editar vacante</h1>
        <p className="pagina__texto">
          Actualiza la información de <strong>{vacante.titulo}</strong>. Los cambios se reflejan
          inmediatamente en el listado.
        </p>
      </header>

      {errorServidor && (
        <Alerta tipo="error" titulo="No pudimos guardar los cambios">
          {errorServidor}
        </Alerta>
      )}

      <div className="panel-formulario">
        <form className="formulario formulario--vacante" onSubmit={guardar} noValidate>
          <div className="formulario__rejilla">
            <Campo
              id="vacante-titulo"
              etiqueta="Título del puesto"
              value={valores.titulo}
              onChange={cambiar('titulo')}
              error={errores.titulo}
              maxLength={120}
              required
            />
            <Campo
              id="vacante-empresa"
              etiqueta="Empresa"
              value={valores.empresa}
              onChange={cambiar('empresa')}
              error={errores.empresa}
              maxLength={120}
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
              value={valores.salario}
              onChange={cambiar('salario')}
              error={errores.salario}
            />
            <Campo
              id="vacante-contacto"
              etiqueta="Contacto para postular"
              value={valores.contacto}
              onChange={cambiar('contacto')}
              error={errores.contacto}
              maxLength={300}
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
            />
          </div>

          <div className="formulario__acciones">
            <Boton tipo="submit" cargando={guardando}>
              {guardando ? 'Guardando…' : 'Guardar cambios'}
            </Boton>
            <Link to={`/vacantes/${id}`} className="boton boton--fantasma">
              Cancelar
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
