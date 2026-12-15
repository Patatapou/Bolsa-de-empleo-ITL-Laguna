const FORMATO_FECHA = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

const FORMATO_MONEDA = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  maximumFractionDigits: 0,
});

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function formatearFecha(valor) {
  const fecha = new Date(valor);

  if (Number.isNaN(fecha.getTime())) return '';

  return FORMATO_FECHA.format(fecha);
}

export function formatearSalario(valor) {
  if (valor === null || valor === undefined || valor === '') return '';

  return FORMATO_MONEDA.format(Number(valor));
}

export function esCorreo(valor) {
  return CORREO.test(String(valor ?? '').trim());
}

/**
 * Solo acepta rutas internas del listado para evitar que un state manipulado
 * desde el navegador mande al usuario fuera del sitio.
 */
export function rutaDeRegreso(desde, respaldo = '/vacantes') {
  if (typeof desde !== 'string') return respaldo;
  if (!desde.startsWith('/vacantes')) return respaldo;
  if (desde.startsWith('//')) return respaldo;

  return desde;
}
