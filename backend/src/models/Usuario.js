import bcrypt from 'bcrypt';
import mongoose from 'mongoose';

const COSTO_BCRYPT = 12;

const usuarioSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: true,
      trim: true,
    },
    correo: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    contrasena: {
      type: String,
      required: true,
      select: false,
    },
    rol: {
      type: String,
      enum: ['usuario', 'admin'],
      default: 'usuario',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_documento, resultado) {
        resultado.id = resultado._id.toString();
        delete resultado._id;
        delete resultado.__v;
        delete resultado.contrasena;
        return resultado;
      },
    },
  },
);

usuarioSchema.pre('save', async function hashContrasena() {
  if (!this.isModified('contrasena')) return;
  this.contrasena = await bcrypt.hash(this.contrasena, COSTO_BCRYPT);
});

usuarioSchema.methods.compararContrasena = function compararContrasena(candidata) {
  return bcrypt.compare(candidata, this.contrasena);
};

export const Usuario = mongoose.model('Usuario', usuarioSchema);
export const ROLES_USUARIO = ['usuario', 'admin'];
