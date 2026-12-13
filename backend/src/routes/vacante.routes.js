import { Router } from 'express';
import { actualizar, crear, detalle, eliminar, listar } from '../controllers/vacante.controller.js';
import { auth, permitirRoles } from '../middleware/auth.js';
import { validar, validarQuery } from '../middleware/validate.js';
import {
  crearVacanteSchema,
  editarVacanteSchema,
  listarVacantesQuerySchema,
} from '../utils/vacanteSchemas.js';

const router = Router();

router.get('/', validarQuery(listarVacantesQuerySchema), listar);
router.get('/:id', detalle);
router.post('/', auth, validar(crearVacanteSchema), crear);
router.put('/:id', auth, validar(editarVacanteSchema), actualizar);
router.delete('/:id', auth, permitirRoles('admin'), eliminar);

export default router;
