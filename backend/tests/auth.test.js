import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { Usuario } from '../src/models/Usuario.js';

const app = createApp();

const REGISTRO = {
  nombre: 'María López',
  correo: 'maria@example.com',
  contrasena: 'secreta123',
};

function registrar(datos = REGISTRO) {
  return request(app).post('/api/auth/register').send(datos);
}

function login(datos = { correo: REGISTRO.correo, contrasena: REGISTRO.contrasena }) {
  return request(app).post('/api/auth/login').send(datos);
}

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Usuario.init();
});

afterAll(async () => {
  await mongoose.disconnect();
});

beforeEach(async () => {
  await Usuario.deleteMany({});
});

describe('POST /api/auth/register', () => {
  it('crea el usuario y devuelve token sin exponer la contraseña', async () => {
    const respuesta = await registrar();

    expect(respuesta.status).toBe(201);
    expect(respuesta.body.token).toEqual(expect.any(String));
    expect(respuesta.body.usuario).toMatchObject({
      nombre: REGISTRO.nombre,
      correo: REGISTRO.correo,
      rol: 'usuario',
    });
    expect(respuesta.body.usuario.id).toEqual(expect.any(String));
    expect(JSON.stringify(respuesta.body)).not.toMatch(/contrasena|\$2[aby]\$/);
  });

  it('normaliza el correo y guarda solo el hash', async () => {
    await registrar({ ...REGISTRO, correo: '  MARIA@EXAMPLE.COM ' });

    const guardado = await Usuario.findOne({ correo: 'maria@example.com' }).select('+contrasena');

    expect(guardado).toBeTruthy();
    expect(guardado.contrasena).not.toBe(REGISTRO.contrasena);
    expect(await bcrypt.compare(REGISTRO.contrasena, guardado.contrasena)).toBe(true);
  });

  it('no selecciona la contraseña por defecto', async () => {
    await registrar();

    const guardado = await Usuario.findOne({ correo: REGISTRO.correo });

    expect(guardado.contrasena).toBeUndefined();
  });

  it('rechaza un correo duplicado con mensaje claro', async () => {
    await registrar();

    const respuesta = await registrar();

    expect(respuesta.status).toBe(409);
    expect(respuesta.body).toEqual({ message: 'Ya existe una cuenta con ese correo' });
  });

  it('siempre crea rol usuario aunque el cuerpo intente elevarlo', async () => {
    const respuesta = await registrar({ ...REGISTRO, rol: 'admin' });

    expect(respuesta.status).toBe(201);
    expect(respuesta.body.usuario.rol).toBe('usuario');

    const guardado = await Usuario.findOne({ correo: REGISTRO.correo });
    expect(guardado.rol).toBe('usuario');
  });

  it.each([
    ['nombre demasiado corto', { ...REGISTRO, nombre: 'A' }, 'al menos 2 caracteres'],
    ['correo inválido', { ...REGISTRO, correo: 'no-es-correo' }, 'correo no es válido'],
    ['contraseña corta', { ...REGISTRO, contrasena: 'corta' }, 'al menos 8 caracteres'],
    [
      'sin nombre',
      { correo: REGISTRO.correo, contrasena: REGISTRO.contrasena },
      'nombre es obligatorio',
    ],
  ])('valida %s', async (_caso, datos, mensajeEsperado) => {
    const respuesta = await registrar(datos);

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.message).toContain(mensajeEsperado);
  });
});

describe('POST /api/auth/login', () => {
  it('inicia sesión con credenciales correctas y no expone la contraseña', async () => {
    await registrar();

    const respuesta = await login();

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.token).toEqual(expect.any(String));
    expect(respuesta.body.usuario.correo).toBe(REGISTRO.correo);
    expect(JSON.stringify(respuesta.body)).not.toMatch(/contrasena|\$2[aby]\$/);
  });

  it('usa el mismo mensaje genérico para contraseña incorrecta y correo inexistente', async () => {
    await registrar();

    const contrasenaIncorrecta = await login({
      correo: REGISTRO.correo,
      contrasena: 'incorrecta123',
    });
    const correoInexistente = await login({
      correo: 'nadie@example.com',
      contrasena: REGISTRO.contrasena,
    });

    expect(contrasenaIncorrecta.status).toBe(401);
    expect(correoInexistente.status).toBe(401);
    expect(contrasenaIncorrecta.body).toEqual({ message: 'Credenciales inválidas' });
    expect(correoInexistente.body).toEqual({ message: 'Credenciales inválidas' });
  });

  it('valida los campos obligatorios', async () => {
    const respuesta = await login({});

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.message).toContain('correo es obligatorio');
  });
});

describe('GET /api/auth/me', () => {
  it('devuelve el usuario con un token válido', async () => {
    const registro = await registrar();

    const respuesta = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${registro.body.token}`);

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.usuario).toMatchObject({
      correo: REGISTRO.correo,
      rol: 'usuario',
    });
    expect(JSON.stringify(respuesta.body)).not.toMatch(/contrasena|\$2[aby]\$/);
  });

  it.each([
    ['sin token', null],
    ['con token inválido', 'Bearer no-es-un-token'],
    ['con esquema incorrecto', 'Token abc.def.ghi'],
  ])('responde 401 %s', async (_caso, encabezado) => {
    let peticion = request(app).get('/api/auth/me');
    if (encabezado) peticion = peticion.set('Authorization', encabezado);

    const respuesta = await peticion;

    expect(respuesta.status).toBe(401);
    expect(respuesta.body).toEqual({ message: 'No autorizado' });
  });

  it('responde 401 con un token expirado', async () => {
    const registro = await registrar();
    const token = jwt.sign({ sub: registro.body.usuario.id }, env.JWT_SECRET, {
      expiresIn: -1,
    });

    const respuesta = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(respuesta.status).toBe(401);
    expect(respuesta.body).toEqual({ message: 'No autorizado' });
  });

  it('responde 401 si el usuario del token ya no existe', async () => {
    await registrar();
    const token = jwt.sign({ sub: new mongoose.Types.ObjectId().toString() }, env.JWT_SECRET, {
      expiresIn: '1h',
    });

    const respuesta = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(respuesta.status).toBe(401);
    expect(respuesta.body).toEqual({ message: 'No autorizado' });
  });
});
