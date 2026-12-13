import mongoose from 'mongoose';
import { MODALIDADES, MUNICIPIOS } from '../utils/catalogos.js';

const vacanteSchema = new mongoose.Schema(
  {
    titulo: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    empresa: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    descripcion: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    modalidad: {
      type: String,
      required: true,
      enum: MODALIDADES,
    },
    municipio: {
      type: String,
      required: true,
      enum: MUNICIPIOS,
    },
    salario: {
      type: Number,
      min: 0,
    },
    requisitos: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    contacto: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    activa: {
      type: Boolean,
      default: true,
    },
    autor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_documento, resultado) {
        resultado.id = resultado._id.toString();
        delete resultado._id;
        delete resultado.__v;

        const autor = resultado.autor;

        if (autor instanceof mongoose.Types.ObjectId) {
          resultado.autor = autor.toString();
        } else if (autor && typeof autor === 'object') {
          const idAutor = autor._id ?? autor.id;
          resultado.autor = { id: idAutor.toString(), nombre: autor.nombre };
        }

        return resultado;
      },
    },
  },
);

vacanteSchema.index({ activa: 1, createdAt: -1 });
vacanteSchema.index({ modalidad: 1 });
vacanteSchema.index({ municipio: 1 });

export const Vacante = mongoose.model('Vacante', vacanteSchema);
