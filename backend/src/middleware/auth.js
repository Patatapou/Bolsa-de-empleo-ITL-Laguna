import jwt from 'jsonwebtoken';
import { isValidObjectId } from 'mongoose';
import { env } from '../config/env.js';
import { Usuario } from '../models/Usuario.js';
import { HttpError } from '../utils/httpError.js';

function tokenDelEncabezado(req) {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');
  if (tipo !== 'Bearer' || !token) return null;
  return token;
}

export async function auth(req, _res, next) {
  const token = tokenDelEncabezado(req);

  if (!token) {
    return next(new HttpError(401, 'No autorizado'));
  }

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch {
    return next(new HttpError(401, 'No autorizado'));
  }

  const id = typeof payload === 'object' && payload !== null ? payload.sub : null;

  if (!isValidObjectId(id)) {
    return next(new HttpError(401, 'No autorizado'));
  }

  const usuario = await Usuario.findById(id);

  if (!usuario) {
    return next(new HttpError(401, 'No autorizado'));
  }

  req.usuario = usuario;
  next();
}

export function permitirRoles(...roles) {
  return (req, _res, next) => {
    if (!req.usuario) {
      return next(new HttpError(401, 'No autorizado'));
    }

    if (!roles.includes(req.usuario.rol)) {
      return next(new HttpError(403, 'No tienes permiso para realizar esta acción'));
    }

    next();
  };
}
