import { HttpError } from '../utils/httpError.js';

function detalleDeErrores(issues) {
  return issues
    .map((issue) => {
      if (issue.code === 'unrecognized_keys') {
        return `Campos no permitidos: ${issue.keys.join(', ')}`;
      }

      return issue.message;
    })
    .join('. ');
}

export function validar(schema) {
  return (req, _res, next) => {
    const resultado = schema.safeParse(req.body);

    if (!resultado.success) {
      const detalle = detalleDeErrores(resultado.error.issues);
      return next(new HttpError(400, detalle || 'Datos inválidos'));
    }

    req.body = resultado.data;
    next();
  };
}

export function validarQuery(schema) {
  return (req, _res, next) => {
    const resultado = schema.safeParse(req.query);

    if (!resultado.success) {
      const detalle = detalleDeErrores(resultado.error.issues);
      return next(new HttpError(400, detalle || 'Parámetros inválidos'));
    }

    req.consulta = resultado.data;
    next();
  };
}
