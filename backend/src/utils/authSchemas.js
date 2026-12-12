import { z } from 'zod';

const correo = z
  .string({ message: 'El correo es obligatorio' })
  .trim()
  .toLowerCase()
  .email({ message: 'El correo no es válido' });

const nombre = z
  .string({ message: 'El nombre es obligatorio' })
  .trim()
  .min(2, { message: 'El nombre debe tener al menos 2 caracteres' })
  .max(80, { message: 'El nombre no puede superar los 80 caracteres' });

export const registroSchema = z.object({
  nombre,
  correo,
  contrasena: z
    .string({ message: 'La contraseña es obligatoria' })
    .min(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
    .max(72, { message: 'La contraseña no puede superar los 72 caracteres' }),
});

export const loginSchema = z.object({
  correo,
  contrasena: z
    .string({ message: 'La contraseña es obligatoria' })
    .min(1, { message: 'La contraseña es obligatoria' }),
});
