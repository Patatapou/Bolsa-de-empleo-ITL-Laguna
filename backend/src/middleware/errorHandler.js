/* eslint-disable no-console */

export function notFoundHandler(_req, res) {
  res.status(404).json({ message: 'Ruta no encontrada' });
}

export function errorHandler(error, _req, res, _next) {
  const status = Number.isInteger(error.statusCode) ? error.statusCode : 500;
  const message = status >= 500 ? 'Error interno del servidor' : error.message;

  if (process.env.NODE_ENV !== 'production') {
    console.error(error);
  }

  res.status(status).json({ message });
}
