/* eslint-disable no-console */

import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { env } from '../config/env.js';
import { Usuario } from '../models/Usuario.js';
import { Vacante } from '../models/Vacante.js';

const VACANTES = [
  {
    titulo: 'Desarrollador Full Stack',
    empresa: 'Tecnología Lagunera',
    descripcion:
      'Únete al equipo que digitaliza a las pequeñas empresas de la Comarca Lagunera. Trabajarás con React, Node.js y MongoDB en productos usados a diario en Torreón.',
    modalidad: 'remoto',
    municipio: 'Torreón',
    salario: 22000,
    requisitos: 'Experiencia con JavaScript, React y Node.js. Inglés técnico deseable.',
    contacto: 'empleos@tecnolagunera.mx',
    activa: true,
  },
  {
    titulo: 'Analista de datos',
    empresa: 'Aceros del Norte',
    descripcion:
      'Buscamos a alguien que convierta los datos de producción en decisiones para nuestras plantas de Gómez Palacio.',
    modalidad: 'híbrido',
    municipio: 'Gómez Palacio',
    salario: 20000,
    requisitos: 'SQL, Python y visualización de datos. Experiencia de 1 año.',
    contacto: 'datos@acerosdelnorte.mx',
    activa: true,
  },
  {
    titulo: 'Diseñador UX/UI',
    empresa: 'Estudio Nopal',
    descripcion:
      'Diseña experiencias para clientes de la región desde un estudio pequeño y creativo. Portafolio obligatorio.',
    modalidad: 'remoto',
    municipio: 'Torreón',
    salario: 18000,
    requisitos: 'Figma, investigación de usuarios y diseño responsive.',
    contacto: 'hola@estudionopal.mx',
    activa: true,
  },
  {
    titulo: 'Técnico de soporte',
    empresa: 'Soporte Binario',
    descripcion:
      'Atiende a usuarios de comercios de Lerdo y resuelve incidencias de equipo y redes.',
    modalidad: 'presencial',
    municipio: 'Lerdo',
    salario: 12000,
    requisitos: 'Windows, redes básicas y atención al cliente.',
    contacto: 'Tel. 871 123 4567',
    activa: true,
  },
  {
    titulo: 'Contador general',
    empresa: 'Dulces La Laguna',
    descripcion:
      'Lleva la contabilidad de una empresa familiar con más de 30 años endulzando la región.',
    modalidad: 'presencial',
    municipio: 'Gómez Palacio',
    salario: 16000,
    requisitos: 'Título de contador, experiencia en nómina y SAT.',
    contacto: 'rh@dulceslalaguna.mx',
    activa: true,
  },
  {
    titulo: 'Ingeniero industrial',
    empresa: 'Industrias del Desierto',
    descripcion:
      'Coordina procesos de producción y mejora continua en nuestra planta de Matamoros.',
    modalidad: 'presencial',
    municipio: 'Matamoros',
    salario: 21000,
    requisitos: 'Ingeniería industrial, Six Sigma deseable.',
    contacto: 'reclutamiento@industriasdeldesierto.mx',
    activa: true,
  },
  {
    titulo: 'Asesor comercial',
    empresa: 'Grupo Ferretero Lerdo',
    descripcion:
      'Atiende a constructores y contratistas de la región y da seguimiento a cotizaciones.',
    modalidad: 'presencial',
    municipio: 'Lerdo',
    salario: 10000,
    requisitos: 'Experiencia en ventas y licencia de conducir.',
    contacto: 'ventas@ferreterolerdo.mx',
    activa: true,
  },
  {
    titulo: 'Auxiliar administrativo',
    empresa: 'Clínica San José',
    descripcion:
      'Apoya la recepción y el control de expedientes de una clínica con vocación de servicio.',
    modalidad: 'presencial',
    municipio: 'Torreón',
    salario: 9000,
    requisitos: 'Paquetería Office, organización y trato amable.',
    contacto: 'recepcion@clinicasanjose.mx',
    activa: true,
  },
  {
    titulo: 'Community manager',
    empresa: 'Café El Portal',
    descripcion:
      'Cuenta la historia de nuestro café de San Pedro en redes sociales y crea contenido local.',
    modalidad: 'híbrido',
    municipio: 'San Pedro',
    salario: 11000,
    requisitos: 'Manejo de redes, fotografía básica y redacción.',
    contacto: 'hola@cafeelportal.mx',
    activa: true,
  },
  {
    titulo: 'Técnico en refrigeración',
    empresa: 'Clima Norte',
    descripcion:
      'Da mantenimiento a equipos de aire acondicionado en hogares y comercios de Francisco I. Madero.',
    modalidad: 'presencial',
    municipio: 'Francisco I. Madero',
    salario: 13000,
    requisitos: 'Experiencia en refrigeración y herramienta propia.',
    contacto: 'Tel. 872 555 0198',
    activa: true,
  },
  {
    titulo: 'Operador CNC',
    empresa: 'Metalúrgica Laguna',
    descripcion: 'Opera tornos y fresadoras CNC para piezas que se exportan desde Gómez Palacio.',
    modalidad: 'presencial',
    municipio: 'Gómez Palacio',
    salario: 15000,
    requisitos: 'Lectura de planos y experiencia de 2 años en CNC.',
    contacto: 'produccion@metalurgicalaguna.mx',
    activa: true,
  },
  {
    titulo: 'Practicante de desarrollo',
    empresa: 'Software del Desierto',
    descripcion:
      'Practica en un equipo que construye aplicaciones web para escuelas y negocios de Torreón.',
    modalidad: 'híbrido',
    municipio: 'Torreón',
    requisitos: 'Estudiar últimos semestres de sistemas o afín. Ganas de aprender.',
    contacto: 'practicas@softwaredeldesierto.mx',
    activa: true,
  },
  {
    titulo: 'Almacenista',
    empresa: 'Logística Coahuila',
    descripcion:
      'Controla entradas y salidas de mercancía en nuestro centro de distribución de Matamoros.',
    modalidad: 'presencial',
    municipio: 'Matamoros',
    salario: 9500,
    requisitos: 'Experiencia en almacén y manejo de montacargas deseable.',
    contacto: 'almacen@logisticacoahuila.mx',
    activa: true,
  },
  {
    titulo: 'Electricista industrial',
    empresa: 'Solar Laguna',
    descripcion:
      'Instala y mantiene sistemas eléctricos en proyectos solares de San Pedro y la región.',
    modalidad: 'presencial',
    municipio: 'San Pedro',
    salario: 14000,
    requisitos: 'Certificación eléctrica y experiencia en campo.',
    contacto: 'talento@solarlaguna.mx',
    activa: true,
  },
  {
    titulo: 'Recepcionista bilingüe',
    empresa: 'Instituto Lagunero',
    descripcion:
      'Recibe a estudiantes y atiende llamadas en español e inglés en nuestro campus de Torreón.',
    modalidad: 'presencial',
    municipio: 'Torreón',
    salario: 12000,
    requisitos: 'Inglés conversacional y excelente comunicación.',
    contacto: 'reclutamiento@institutolagunero.mx',
    activa: true,
  },
];

function variableObligatoria(nombre) {
  const valor = process.env[nombre];

  if (!valor) {
    throw new Error(`Falta la variable de entorno ${nombre}`);
  }

  return valor;
}

async function upsertUsuario({ nombre, correo, contrasena, rol }) {
  const existente = await Usuario.findOne({ correo });

  if (existente) {
    existente.nombre = nombre;
    existente.contrasena = contrasena;
    existente.rol = rol;
    await existente.save();
    return existente;
  }

  return Usuario.create({ nombre, correo, contrasena, rol });
}

async function main() {
  if (env.NODE_ENV === 'production' && process.env.SEED_ALLOW_PRODUCTION !== 'true') {
    throw new Error(
      'El seed está bloqueado en producción. Define SEED_ALLOW_PRODUCTION=true solo con autorización de Maik.',
    );
  }

  await connectDatabase(env.MONGO_URI);

  const usuario = await upsertUsuario({
    nombre: 'Usuario Demo',
    correo: variableObligatoria('SEED_USER_EMAIL'),
    contrasena: variableObligatoria('SEED_USER_PASSWORD'),
    rol: 'usuario',
  });

  const admin = await upsertUsuario({
    nombre: 'Admin Demo',
    correo: variableObligatoria('SEED_ADMIN_EMAIL'),
    contrasena: variableObligatoria('SEED_ADMIN_PASSWORD'),
    rol: 'admin',
  });

  let insertadas = 0;

  for (const [indice, datos] of VACANTES.entries()) {
    const autor = indice % 2 === 0 ? admin : usuario;

    const resultado = await Vacante.updateOne(
      { titulo: datos.titulo, empresa: datos.empresa },
      { $setOnInsert: { ...datos, autor: autor._id } },
      { upsert: true },
    );

    if (resultado.upsertedCount > 0) insertadas += 1;
  }

  const total = await Vacante.countDocuments();

  console.log(`Seed completado: ${insertadas} vacantes nuevas, ${total} en total.`);
  console.log(`Usuario de prueba: ${usuario.correo} (rol ${usuario.rol})`);
  console.log(`Admin de prueba: ${admin.correo} (rol ${admin.rol})`);
  console.log('Las contraseñas son las definidas en SEED_USER_PASSWORD y SEED_ADMIN_PASSWORD.');
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
