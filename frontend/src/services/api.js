import axios from 'axios';

export const CLAVE_TOKEN = 'bolsa_itl_token';
export const CLAVE_USUARIO = 'bolsa_itl_usuario';

export class ErrorApi extends Error {
  constructor(mensaje, estado) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.estado = estado;
  }
}

const URL_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

let alExpirarSesion = () => {};

/** El proveedor de sesión registra aquí qué hacer cuando el API responde 401. */
export function registrarExpiracionSesion(manejador) {
  alExpirarSesion = manejador;
}

const cliente = axios.create({
  baseURL: URL_BASE,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

cliente.interceptors.request.use((configuracion) => {
  const token = localStorage.getItem(CLAVE_TOKEN);

  if (token) {
    configuracion.headers.Authorization = `Bearer ${token}`;
  }

  return configuracion;
});

cliente.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const estado = error.response?.status ?? 0;
    const mensaje =
      error.response?.data?.message ??
      (error.code === 'ECONNABORTED'
        ? 'El servidor tardó demasiado en responder. Inténtalo de nuevo.'
        : 'No se pudo conectar con el servidor. Revisa tu conexión.');

    if (estado === 401) {
      alExpirarSesion();
    }

    return Promise.reject(new ErrorApi(mensaje, estado));
  },
);

export async function registrarUsuario(datos) {
  const { data } = await cliente.post('/auth/register', datos);
  return data;
}

export async function iniciarSesion(datos) {
  const { data } = await cliente.post('/auth/login', datos);
  return data;
}

export async function obtenerSesion() {
  const { data } = await cliente.get('/auth/me');
  return data.usuario;
}

export async function obtenerCatalogos({ signal } = {}) {
  const { data } = await cliente.get('/catalogos', { signal });
  return data;
}

export async function listarVacantes({
  modalidad,
  municipio,
  q,
  page = 1,
  limit = 10,
  signal,
} = {}) {
  const parametros = { page, limit };

  if (modalidad) parametros.modalidad = modalidad;
  if (municipio) parametros.municipio = municipio;
  if (q) parametros.q = q;

  const { data } = await cliente.get('/vacantes', { params: parametros, signal });
  return data;
}

export async function obtenerVacante(id, { signal } = {}) {
  const { data } = await cliente.get(`/vacantes/${id}`, { signal });
  return data.vacante;
}

export async function crearVacante(datos) {
  const { data } = await cliente.post('/vacantes', datos);
  return data.vacante;
}

export async function actualizarVacante(id, datos) {
  const { data } = await cliente.put(`/vacantes/${id}`, datos);
  return data.vacante;
}

export async function eliminarVacante(id) {
  await cliente.delete(`/vacantes/${id}`);
}

export default cliente;
