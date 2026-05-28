import { Router } from 'express';
import * as weeklyService from '../services/weeklyService.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    res.json(await weeklyService.listWeeklyPlans());
  } catch (e) {
    next(e);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const plan = await weeklyService.getWeeklyPlan(req.params.id);
    if (!plan) return res.status(404).json({ error: 'Weekly plan not found' });
    res.json(plan);
  } catch (e) {
    next(e);
  }
});

router.post('/', async (req, res, next) => {
  try {
    res.status(201).json(await weeklyService.createWeeklyPlan(req.body));
  } catch (e) {
    next(e);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    res.json(await weeklyService.updateWeeklyPlan(req.params.id, req.body));
  } catch (e) {
    next(e);
  }
});

router.post('/:id/complete', async (req, res, next) => {
  try {
    res.json(await weeklyService.markWeekComplete(req.params.id, req.body.reflection));
  } catch (e) {
    next(e);
  }
});

router.post('/:id/breakdowns', async (req, res, next) => {
  try {
    res.status(201).json(await weeklyService.addDailyBreakdown(req.params.id, req.body));
  } catch (e) {
    next(e);
  }
});

router.put('/breakdowns/:id', async (req, res, next) => {
  try {
    res.json(await weeklyService.updateDailyBreakdown(req.params.id, req.body));
  } catch (e) {
    next(e);
  }
});

router.post('/:id/recalculate', async (req, res, next) => {
  try {
    const plan = await weeklyService.recalculateWeeklyHours(req.params.id);
    res.json(weeklyService.formatWeeklyPlan(plan));
  } catch (e) {
    next(e);
  }
});

export default router;
