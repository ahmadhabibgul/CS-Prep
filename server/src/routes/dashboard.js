import { Router } from 'express';
import { getDashboardSummary } from '../services/dashboardService.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    res.json(await getDashboardSummary());
  } catch (e) {
    next(e);
  }
});

export default router;
