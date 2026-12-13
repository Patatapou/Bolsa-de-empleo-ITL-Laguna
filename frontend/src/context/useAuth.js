import { useCallback, useContext } from 'react';
import { AuthContext } from './AuthContext.js';

export function useAuth() {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }

  return contexto;
}

export function useCerrarSesion() {
  const { cerrarSesion } = useAuth();
  return useCallback(() => cerrarSesion(), [cerrarSesion]);
}
