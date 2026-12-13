import { Router } from 'express';
import { catalogos } from '../controllers/vacante.controller.js';

const router = Router();

router.get('/', catalogos);

export default router;
