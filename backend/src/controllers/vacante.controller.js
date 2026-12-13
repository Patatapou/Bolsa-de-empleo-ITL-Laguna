import { isValidObjectId } from 'mongoose';
import { Vacante } from '../models/Vacante.js';
import { MODALIDADES, MUNICIPIOS } from '../utils/catalogos.js';
import { HttpError } from '../utils/httpError.js';
import { escaparRegex } from '../utils/regex.js';

const AUTOR_MINIMO = 'nombre';

function filtroListado({ modalidad, municipio, q }) {
  const filtro = { activa: true };

  if (modalidad) filtro.modalidad = modalidad;
  if (municipio) filtro.municipio = municipio;

  if (q) {
    const busqueda = new RegExp(escaparRegex(q), 'i');
    filtro.$or = [{ titulo: busqueda }, { empresa: busqueda }, { descripcion: busqueda }];
  }

  return filtro;
}

function comprobarId(id) {
  if (!isValidObjectId(id)) {
    throw new HttpError(404, 'Vacante no encontrada');
  }
}

export async function listar(req, res, next) {
  try {
    const { modalidad, municipio, q, page, limit } = req.consulta;
    const filtro = filtroListado({ modalidad, municipio, q });

    const [vacantes, total] = await Promise.all([
      Vacante.find(filtro)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('autor', AUTOR_MINIMO),
      Vacante.countDocuments(filtro),
    ]);

    res.status(200).json({
      vacantes,
      total,
      pagina: page,
      limite: limit,
      paginas: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
}

export async function detalle(req, res, next) {
  try {
    comprobarId(req.params.id);

    const vacante = await Vacante.findOne({ _id: req.params.id, activa: true }).populate(
      'autor',
      AUTOR_MINIMO,
    );

    if (!vacante) {
      throw new HttpError(404, 'Vacante no encontrada');
    }

    res.status(200).json({ vacante });
  } catch (error) {
    next(error);
  }
}

export async function crear(req, res, next) {
  try {
    const vacante = await Vacante.create({
      ...req.body,
      autor: req.usuario._id,
    });

    await vacante.populate('autor', AUTOR_MINIMO);

    res.status(201).json({ vacante });
  } catch (error) {
    next(error);
  }
}

export async function actualizar(req, res, next) {
  try {
    comprobarId(req.params.id);

    const vacante = await Vacante.findById(req.params.id);

    if (!vacante) {
      throw new HttpError(404, 'Vacante no encontrada');
    }

    const esAutor = vacante.autor.equals(req.usuario._id);

    if (!esAutor && req.usuario.rol !== 'admin') {
      throw new HttpError(403, 'No tienes permiso para editar esta vacante');
    }

    Object.assign(vacante, req.body);
    await vacante.save();
    await vacante.populate('autor', AUTOR_MINIMO);

    res.status(200).json({ vacante });
  } catch (error) {
    next(error);
  }
}

export async function eliminar(req, res, next) {
  try {
    comprobarId(req.params.id);

    const vacante = await Vacante.findByIdAndDelete(req.params.id);

    if (!vacante) {
      throw new HttpError(404, 'Vacante no encontrada');
    }

    res.status(204).end();
  } catch (error) {
    next(error);
  }
}

export function catalogos(_req, res) {
  res.status(200).json({
    modalidades: MODALIDADES,
    municipios: MUNICIPIOS,
  });
}
