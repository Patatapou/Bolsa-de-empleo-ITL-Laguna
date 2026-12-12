import { HttpError } from '../utils/httpError.js';

export function validar(schema) {
  return (req, _res, next) => {
    const resultado = schema.safeParse(req.body);

    if (!resultado.success) {
      const detalle = resultado.error.issues.map((issue) => issue.message).join('. ');

      return next(new HttpError(400, detalle || 'Datos inválidos'));
    }

    req.body = resultado.data;
    next();
  };
}
