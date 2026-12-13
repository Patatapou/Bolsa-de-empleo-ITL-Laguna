import { Router } from 'express';
import { login, me, register } from '../controllers/auth.controller.js';
import { auth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiters.js';
import { validar } from '../middleware/validate.js';
import { loginSchema, registroSchema } from '../utils/authSchemas.js';

const router = Router();

router.post('/register', authLimiter, validar(registroSchema), register);
router.post('/login', authLimiter, validar(loginSchema), login);
router.get('/me', auth, me);

export default router;
