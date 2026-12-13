import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { Usuario } from '../src/models/Usuario.js';
import { Vacante } from '../src/models/Vacante.js';

const app = createApp();

const VACANTE_BASE = {
  titulo: 'Desarrollador Full Stack',
  empresa: 'Tecnología Lagunera',
  descripcion: 'Construye aplicaciones web con React, Node.js y MongoDB.',
  modalidad: 'remoto',
  municipio: 'Torreón',
  salario: 22000,
  requisitos: 'Experiencia con JavaScript.',
  contacto: 'empleos@tecnolagunera.mx',
};

async function crearUsuario({ correo, rol = 'usuario' }) {
  const usuario = await Usuario.create({
    nombre: `Usuario ${rol}`,
    correo,
    contrasena: 'secreta123',
    rol,
  });

  const token = jwt.sign({ sub: usuario.id, rol }, env.JWT_SECRET, { expiresIn: '1h' });

  return { usuario, token };
}

function crearVacante(datos = {}, autor) {
  return Vacante.create({ ...VACANTE_BASE, ...datos, autor });
}

function conToken(peticion, token) {
  return peticion.set('Authorization', `Bearer ${token}`);
}

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Usuario.init();
  await Vacante.init();
});

afterAll(async () => {
  await mongoose.disconnect();
});

beforeEach(async () => {
  await Promise.all([Usuario.deleteMany({}), Vacante.deleteMany({})]);
});

describe('GET /api/vacantes', () => {
  it('devuelve solo vacantes activas con metadatos de paginación', async () => {
    const { usuario } = await crearUsuario({ correo: 'autor@example.com' });
    await crearVacante({ titulo: 'Activa 1' }, usuario._id);
    await crearVacante({ titulo: 'Activa 2' }, usuario._id);
    await crearVacante({ titulo: 'Inactiva', activa: false }, usuario._id);

    const respuesta = await request(app).get('/api/vacantes');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toMatchObject({ total: 2, pagina: 1, limite: 10, paginas: 1 });
    expect(respuesta.body.vacantes).toHaveLength(2);
    expect(respuesta.body.vacantes.map((vacante) => vacante.titulo)).not.toContain('Inactiva');
    expect(respuesta.body.vacantes[0].autor).toEqual({
      id: usuario.id,
      nombre: usuario.nombre,
    });
  });

  it('ordena por fecha de creación descendente', async () => {
    const { usuario } = await crearUsuario({ correo: 'autor@example.com' });
    const vieja = await crearVacante({ titulo: 'Vieja' }, usuario._id);
    await crearVacante({ titulo: 'Nueva' }, usuario._id);
    await Vacante.collection.updateOne(
      { _id: vieja._id },
      { $set: { createdAt: new Date(Date.now() - 60000) } },
    );

    const respuesta = await request(app).get('/api/vacantes');

    expect(respuesta.body.vacantes.map((vacante) => vacante.titulo)).toEqual(['Nueva', 'Vieja']);
  });

  it('pagina los resultados', async () => {
    const { usuario } = await crearUsuario({ correo: 'autor@example.com' });
    for (const titulo of ['A', 'B', 'C']) await crearVacante({ titulo }, usuario._id);

    const primera = await request(app).get('/api/vacantes?limit=2');
    const segunda = await request(app).get('/api/vacantes?limit=2&page=2');

    expect(primera.body).toMatchObject({ total: 3, pagina: 1, limite: 2, paginas: 2 });
    expect(primera.body.vacantes).toHaveLength(2);
    expect(segunda.body.vacantes).toHaveLength(1);
  });

  it('filtra por modalidad y municipio', async () => {
    const { usuario } = await crearUsuario({ correo: 'autor@example.com' });
    await crearVacante(
      { titulo: 'Remota', modalidad: 'remoto', municipio: 'Torreón' },
      usuario._id,
    );
    await crearVacante(
      { titulo: 'Presencial', modalidad: 'presencial', municipio: 'Lerdo' },
      usuario._id,
    );

    const porModalidad = await request(app).get('/api/vacantes?modalidad=remoto');
    const porMunicipio = await request(app).get('/api/vacantes?municipio=Lerdo');

    expect(porModalidad.body.total).toBe(1);
    expect(porModalidad.body.vacantes[0].titulo).toBe('Remota');
    expect(porMunicipio.body.total).toBe(1);
    expect(porMunicipio.body.vacantes[0].titulo).toBe('Presencial');
  });

  it('busca por texto sin distinguir mayúsculas y escapa expresiones regulares', async () => {
    const { usuario } = await crearUsuario({ correo: 'autor@example.com' });
    await crearVacante({ titulo: 'Desarrollador Full Stack' }, usuario._id);

    const busqueda = await request(app).get('/api/vacantes?q=desarroll');
    const expresion = await request(app).get('/api/vacantes?q=.*');

    expect(busqueda.body.total).toBe(1);
    expect(busqueda.body.vacantes[0].titulo).toBe('Desarrollador Full Stack');
    expect(expresion.body.total).toBe(0);
  });

  it('rechaza filtros con operadores de MongoDB', async () => {
    const porModalidad = await request(app).get('/api/vacantes?modalidad[$ne]=remoto');
    const porBusqueda = await request(app).get('/api/vacantes?q[$regex]=.*');

    expect(porModalidad.status).toBe(400);
    expect(porModalidad.body.message).toContain('Campos no permitidos');
    expect(porBusqueda.status).toBe(400);
    expect(porBusqueda.body.message).toContain('Campos no permitidos');
  });

  it.each([
    ['página cero', 'page=0', 'La página debe ser mayor o igual a 1'],
    ['límite excesivo', 'limit=500', 'El límite no puede superar 50'],
    ['modalidad inválida', 'modalidad=teletrabajo', 'La modalidad no es válida'],
  ])('valida %s', async (_caso, consulta, mensajeEsperado) => {
    const respuesta = await request(app).get(`/api/vacantes?${consulta}`);

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.message).toContain(mensajeEsperado);
  });
});

describe('GET /api/vacantes/:id', () => {
  it('devuelve el detalle con el autor y sin campos internos', async () => {
    const { usuario } = await crearUsuario({ correo: 'autor@example.com' });
    const vacante = await crearVacante({}, usuario._id);

    const respuesta = await request(app).get(`/api/vacantes/${vacante.id}`);

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.vacante).toMatchObject({
      id: vacante.id,
      titulo: VACANTE_BASE.titulo,
      salario: VACANTE_BASE.salario,
      activa: true,
      autor: { id: usuario.id, nombre: usuario.nombre },
    });
    expect(JSON.stringify(respuesta.body)).not.toMatch(/"__v"|"_id"/);
  });

  it.each([
    ['id inválido', 'no-es-un-id'],
    ['id inexistente', '6750f0c2a1b2c3d4e5f60718'],
  ])('responde 404 con %s', async (_caso, id) => {
    const respuesta = await request(app).get(`/api/vacantes/${id}`);

    expect(respuesta.status).toBe(404);
    expect(respuesta.body).toEqual({ message: 'Vacante no encontrada' });
  });

  it('responde 404 si la vacante está inactiva', async () => {
    const { usuario } = await crearUsuario({ correo: 'autor@example.com' });
    const vacante = await crearVacante({ activa: false }, usuario._id);

    const respuesta = await request(app).get(`/api/vacantes/${vacante.id}`);

    expect(respuesta.status).toBe(404);
    expect(respuesta.body).toEqual({ message: 'Vacante no encontrada' });
  });
});

describe('POST /api/vacantes', () => {
  it('responde 401 sin token', async () => {
    const respuesta = await request(app).post('/api/vacantes').send(VACANTE_BASE);

    expect(respuesta.status).toBe(401);
    expect(respuesta.body).toEqual({ message: 'No autorizado' });
  });

  it('crea la vacante con el autor del token', async () => {
    const { usuario, token } = await crearUsuario({ correo: 'autor@example.com' });

    const respuesta = await conToken(request(app).post('/api/vacantes'), token).send(VACANTE_BASE);

    expect(respuesta.status).toBe(201);
    expect(respuesta.body.vacante).toMatchObject({
      titulo: VACANTE_BASE.titulo,
      activa: true,
      autor: { id: usuario.id, nombre: usuario.nombre },
    });

    const guardada = await Vacante.findById(respuesta.body.vacante.id);
    expect(guardada.autor.toString()).toBe(usuario.id);
  });

  it('convierte el salario vacío en ausente', async () => {
    const { token } = await crearUsuario({ correo: 'autor@example.com' });

    const respuesta = await conToken(request(app).post('/api/vacantes'), token).send({
      ...VACANTE_BASE,
      salario: '',
      requisitos: '',
    });

    expect(respuesta.status).toBe(201);
    expect(respuesta.body.vacante.salario).toBeUndefined();
    expect(respuesta.body.vacante.requisitos).toBeUndefined();
  });

  it('rechaza que el cuerpo intente fijar el autor', async () => {
    const { usuario, token } = await crearUsuario({ correo: 'autor@example.com' });

    const respuesta = await conToken(request(app).post('/api/vacantes'), token).send({
      ...VACANTE_BASE,
      autor: usuario.id,
    });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.message).toContain('Campos no permitidos: autor');
  });

  it.each([
    ['sin título', { ...VACANTE_BASE, titulo: undefined }, 'título es obligatorio'],
    ['modalidad inválida', { ...VACANTE_BASE, modalidad: 'teletrabajo' }, 'modalidad no es válida'],
    ['municipio inválido', { ...VACANTE_BASE, municipio: 'Marte' }, 'municipio no es válido'],
    ['salario negativo', { ...VACANTE_BASE, salario: -1 }, 'salario no puede ser negativo'],
    ['contacto corto', { ...VACANTE_BASE, contacto: 'abc' }, 'contacto debe tener al menos 5'],
  ])('valida %s', async (_caso, datos, mensajeEsperado) => {
    const { token } = await crearUsuario({ correo: 'autor@example.com' });

    const respuesta = await conToken(request(app).post('/api/vacantes'), token).send(datos);

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.message).toContain(mensajeEsperado);
  });
});

describe('PUT /api/vacantes/:id', () => {
  it('permite al autor una actualización parcial', async () => {
    const { usuario, token } = await crearUsuario({ correo: 'autor@example.com' });
    const vacante = await crearVacante({}, usuario._id);

    const respuesta = await conToken(request(app).put(`/api/vacantes/${vacante.id}`), token).send({
      titulo: 'Título actualizado',
      activa: false,
    });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.vacante).toMatchObject({
      titulo: 'Título actualizado',
      descripcion: VACANTE_BASE.descripcion,
      activa: false,
    });
  });

  it('impide editar a otro usuario', async () => {
    const { usuario } = await crearUsuario({ correo: 'autor@example.com' });
    const { token } = await crearUsuario({ correo: 'otro@example.com' });
    const vacante = await crearVacante({}, usuario._id);

    const respuesta = await conToken(request(app).put(`/api/vacantes/${vacante.id}`), token).send({
      titulo: 'Hackeada',
    });

    expect(respuesta.status).toBe(403);
    expect(respuesta.body).toEqual({ message: 'No tienes permiso para editar esta vacante' });

    const guardada = await Vacante.findById(vacante.id);
    expect(guardada.titulo).toBe(VACANTE_BASE.titulo);
  });

  it('permite editar a un admin', async () => {
    const { usuario } = await crearUsuario({ correo: 'autor@example.com' });
    const { token } = await crearUsuario({ correo: 'admin@example.com', rol: 'admin' });
    const vacante = await crearVacante({}, usuario._id);

    const respuesta = await conToken(request(app).put(`/api/vacantes/${vacante.id}`), token).send({
      municipio: 'Lerdo',
    });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.vacante.municipio).toBe('Lerdo');
  });

  it('responde 401 sin token', async () => {
    const { usuario } = await crearUsuario({ correo: 'autor@example.com' });
    const vacante = await crearVacante({}, usuario._id);

    const respuesta = await request(app).put(`/api/vacantes/${vacante.id}`).send({ titulo: 'X' });

    expect(respuesta.status).toBe(401);
    expect(respuesta.body).toEqual({ message: 'No autorizado' });
  });

  it('rechaza un cuerpo vacío', async () => {
    const { usuario, token } = await crearUsuario({ correo: 'autor@example.com' });
    const vacante = await crearVacante({}, usuario._id);

    const respuesta = await conToken(request(app).put(`/api/vacantes/${vacante.id}`), token).send(
      {},
    );

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.message).toBe('Envía al menos un campo para actualizar');
  });

  it('rechaza que el cuerpo intente cambiar el autor', async () => {
    const { usuario, token } = await crearUsuario({ correo: 'autor@example.com' });
    const otro = await crearUsuario({ correo: 'otro@example.com' });
    const vacante = await crearVacante({}, usuario._id);

    const respuesta = await conToken(request(app).put(`/api/vacantes/${vacante.id}`), token).send({
      autor: otro.usuario.id,
    });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.message).toContain('Campos no permitidos: autor');
  });

  it.each([
    ['id inválido', 'no-es-un-id'],
    ['id inexistente', '6750f0c2a1b2c3d4e5f60718'],
  ])('responde 404 con %s', async (_caso, id) => {
    const { token } = await crearUsuario({ correo: 'autor@example.com' });

    const respuesta = await conToken(request(app).put(`/api/vacantes/${id}`), token).send({
      titulo: 'X',
    });

    expect(respuesta.status).toBe(404);
    expect(respuesta.body).toEqual({ message: 'Vacante no encontrada' });
  });
});

describe('DELETE /api/vacantes/:id', () => {
  it('impide eliminar a un usuario aunque sea el autor', async () => {
    const { usuario, token } = await crearUsuario({ correo: 'autor@example.com' });
    const vacante = await crearVacante({}, usuario._id);

    const respuesta = await conToken(request(app).delete(`/api/vacantes/${vacante.id}`), token);

    expect(respuesta.status).toBe(403);
    expect(respuesta.body).toEqual({ message: 'No tienes permiso para realizar esta acción' });
    expect(await Vacante.countDocuments()).toBe(1);
  });

  it('permite eliminar a un admin y la vacante deja de existir', async () => {
    const { usuario } = await crearUsuario({ correo: 'autor@example.com' });
    const { token } = await crearUsuario({ correo: 'admin@example.com', rol: 'admin' });
    const vacante = await crearVacante({}, usuario._id);

    const respuesta = await conToken(request(app).delete(`/api/vacantes/${vacante.id}`), token);
    const detalle = await request(app).get(`/api/vacantes/${vacante.id}`);

    expect(respuesta.status).toBe(204);
    expect(respuesta.text).toBe('');
    expect(detalle.status).toBe(404);
    expect(await Vacante.countDocuments()).toBe(0);
  });

  it('responde 401 sin token', async () => {
    const { usuario } = await crearUsuario({ correo: 'autor@example.com' });
    const vacante = await crearVacante({}, usuario._id);

    const respuesta = await request(app).delete(`/api/vacantes/${vacante.id}`);

    expect(respuesta.status).toBe(401);
    expect(respuesta.body).toEqual({ message: 'No autorizado' });
  });

  it.each([
    ['id inválido', 'no-es-un-id'],
    ['id inexistente', '6750f0c2a1b2c3d4e5f60718'],
  ])('responde 404 con %s', async (_caso, id) => {
    const { token } = await crearUsuario({ correo: 'admin@example.com', rol: 'admin' });

    const respuesta = await conToken(request(app).delete(`/api/vacantes/${id}`), token);

    expect(respuesta.status).toBe(404);
    expect(respuesta.body).toEqual({ message: 'Vacante no encontrada' });
  });
});

describe('GET /api/catalogos', () => {
  it('expone modalidades y municipios en español', async () => {
    const respuesta = await request(app).get('/api/catalogos');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.modalidades).toEqual(['presencial', 'remoto', 'híbrido']);
    expect(respuesta.body.municipios).toContain('Torreón');
    expect(respuesta.body.municipios).toContain('Gómez Palacio');
  });
});
