import { z } from 'zod';
import { MODALIDADES, MUNICIPIOS } from './catalogos.js';

const textoObligatorio = (campo, maximo) =>
  z
    .string({ message: `El campo ${campo} es obligatorio` })
    .trim()
    .min(1, { message: `El campo ${campo} es obligatorio` })
    .max(maximo, { message: `El campo ${campo} no puede superar los ${maximo} caracteres` });

const salarioOpcional = z.preprocess(
  (valor) => (valor === '' || valor === null ? undefined : valor),
  z.coerce
    .number({ message: 'El salario debe ser un número' })
    .min(0, { message: 'El salario no puede ser negativo' })
    .optional(),
);

const requisitosOpcional = z.preprocess(
  (valor) => (valor === '' || valor === null ? undefined : valor),
  z
    .string({ message: 'Los requisitos deben ser texto' })
    .trim()
    .max(1000, { message: 'Los requisitos no pueden superar los 1000 caracteres' })
    .optional(),
);

const vacanteSchema = z
  .object({
    titulo: textoObligatorio('título', 120),
    empresa: textoObligatorio('empresa', 120),
    descripcion: textoObligatorio('descripción', 2000),
    modalidad: z.enum(MODALIDADES, { message: 'La modalidad no es válida' }),
    municipio: z.enum(MUNICIPIOS, { message: 'El municipio no es válido' }),
    salario: salarioOpcional,
    requisitos: requisitosOpcional,
    contacto: z
      .string({ message: 'El contacto es obligatorio' })
      .trim()
      .min(5, { message: 'El contacto debe tener al menos 5 caracteres' })
      .max(300, { message: 'El contacto no puede superar los 300 caracteres' }),
    activa: z.boolean({ message: 'El campo activa debe ser booleano' }).optional(),
  })
  .strict();

export const crearVacanteSchema = vacanteSchema;

export const editarVacanteSchema = vacanteSchema
  .partial()
  .refine((datos) => Object.keys(datos).length > 0, {
    message: 'Envía al menos un campo para actualizar',
  });

export const listarVacantesQuerySchema = z
  .object({
    modalidad: z.enum(MODALIDADES, { message: 'La modalidad no es válida' }).optional(),
    municipio: z.enum(MUNICIPIOS, { message: 'El municipio no es válido' }).optional(),
    q: z
      .string({ message: 'La búsqueda debe ser texto' })
      .trim()
      .max(80, { message: 'La búsqueda no puede superar los 80 caracteres' })
      .optional(),
    page: z.coerce
      .number({ message: 'La página debe ser un número' })
      .int({ message: 'La página debe ser un número entero' })
      .min(1, { message: 'La página debe ser mayor o igual a 1' })
      .default(1),
    limit: z.coerce
      .number({ message: 'El límite debe ser un número' })
      .int({ message: 'El límite debe ser un número entero' })
      .min(1, { message: 'El límite debe ser mayor o igual a 1' })
      .max(50, { message: 'El límite no puede superar 50' })
      .default(10),
  })
  .strict();
