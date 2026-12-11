import { Router } from 'express';
import { databaseStatus } from '../config/database.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    database: databaseStatus(),
  });
});

export default router;
