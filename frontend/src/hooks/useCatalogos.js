import { useCallback, useEffect, useState } from 'react';
import { obtenerCatalogos } from '../services/api.js';

let cache = null;
let peticionEnCurso = null;

function cargarCatalogos() {
  if (cache) return Promise.resolve(cache);

  if (!peticionEnCurso) {
    peticionEnCurso = obtenerCatalogos()
      .then((datos) => {
        cache = datos;
        return datos;
      })
      .finally(() => {
        peticionEnCurso = null;
      });
  }

  return peticionEnCurso;
}

/**
 * Catálogos compartidos por Inicio, filtros y alta. La primera llamada llena
 * el caché del módulo; las siguientes la reutilizan sin volver a pedir el API.
 */
export function useCatalogos() {
  const [estado, setEstado] = useState(() =>
    cache
      ? { datos: cache, cargando: false, error: '' }
      : { datos: null, cargando: true, error: '' },
  );
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (cache) return undefined;

    let vigente = true;

    cargarCatalogos()
      .then((datos) => {
        if (vigente) setEstado({ datos, cargando: false, error: '' });
      })
      .catch((error) => {
        if (vigente) setEstado({ datos: null, cargando: false, error: error.message });
      });

    return () => {
      vigente = false;
    };
  }, [intento]);

  const reintentar = useCallback(() => {
    setEstado({ datos: cache, cargando: !cache, error: '' });
    setIntento((valor) => valor + 1);
  }, []);

  return { ...estado, reintentar };
}
