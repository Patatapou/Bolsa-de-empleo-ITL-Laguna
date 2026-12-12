import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Usuario } from '../models/Usuario.js';
import { HttpError } from '../utils/httpError.js';

const CORREO_DUPLICADO = 'Ya existe una cuenta con ese correo';

function firmarToken(usuario) {
  return jwt.sign({ sub: usuario.id }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

function respuestaAuth(usuario) {
  return {
    token: firmarToken(usuario),
    usuario: usuario.toJSON(),
  };
}

export async function register(req, res, next) {
  try {
    const { nombre, correo, contrasena } = req.body;

    const existente = await Usuario.findOne({ correo });

    if (existente) {
      throw new HttpError(409, CORREO_DUPLICADO);
    }

    const usuario = await Usuario.create({ nombre, correo, contrasena });

    res.status(201).json(respuestaAuth(usuario));
  } catch (error) {
    if (error.code === 11000) {
      return next(new HttpError(409, CORREO_DUPLICADO));
    }

    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { correo, contrasena } = req.body;

    const usuario = await Usuario.findOne({ correo }).select('+contrasena');

    if (!usuario) {
      throw new HttpError(401, 'Credenciales inválidas');
    }

    const coincide = await usuario.compararContrasena(contrasena);

    if (!coincide) {
      throw new HttpError(401, 'Credenciales inválidas');
    }

    res.status(200).json(respuestaAuth(usuario));
  } catch (error) {
    next(error);
  }
}

export function me(req, res) {
  res.status(200).json({ usuario: req.usuario.toJSON() });
}
