import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CLAVE_TOKEN,
  CLAVE_USUARIO,
  iniciarSesion as iniciarSesionApi,
  obtenerSesion,
  registrarExpiracionSesion,
  registrarUsuario,
} from '../services/api.js';
import { AuthContext } from './AuthContext.js';

function leerUsuarioGuardado() {
  try {
    const bruto = localStorage.getItem(CLAVE_USUARIO);
    return bruto ? JSON.parse(bruto) : null;
  } catch {
    return null;
  }
}

function limpiarAlmacenamiento() {
  localStorage.removeItem(CLAVE_TOKEN);
  localStorage.removeItem(CLAVE_USUARIO);
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(leerUsuarioGuardado);
  const [cargando, setCargando] = useState(() => Boolean(localStorage.getItem(CLAVE_TOKEN)));

  const cerrarSesion = useCallback(() => {
    limpiarAlmacenamiento();
    setUsuario(null);
  }, []);

  const guardarSesion = useCallback(({ token, usuario: usuarioSesion }) => {
    localStorage.setItem(CLAVE_TOKEN, token);
    localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuarioSesion));
    setUsuario(usuarioSesion);
    return usuarioSesion;
  }, []);

  useEffect(() => {
    registrarExpiracionSesion(() => {
      limpiarAlmacenamiento();
      setUsuario(null);
    });
  }, []);

  useEffect(() => {
    if (!localStorage.getItem(CLAVE_TOKEN)) {
      return undefined;
    }

    let vigente = true;

    obtenerSesion()
      .then((usuarioActual) => {
        if (!vigente) return;
        localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuarioActual));
        setUsuario(usuarioActual);
      })
      .catch(() => {
        if (!vigente) return;
        limpiarAlmacenamiento();
        setUsuario(null);
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, []);

  const iniciarSesion = useCallback(
    async (credenciales) => guardarSesion(await iniciarSesionApi(credenciales)),
    [guardarSesion],
  );

  const registrar = useCallback(
    async (datos) => guardarSesion(await registrarUsuario(datos)),
    [guardarSesion],
  );

  const valor = useMemo(
    () => ({
      usuario,
      cargando,
      autenticado: Boolean(usuario),
      esAdmin: usuario?.rol === 'admin',
      iniciarSesion,
      registrar,
      cerrarSesion,
    }),
    [usuario, cargando, iniciarSesion, registrar, cerrarSesion],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
