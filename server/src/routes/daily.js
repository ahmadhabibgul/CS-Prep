import { Router } from 'express';
import * as dailyService from '../services/dailyService.js';

const router = Router();

router.get('/streak', async (_req, res, next) => {
  try {
    res.json(await dailyService.calculateStreak());
  } catch (e) {
    next(e);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const filters = {
      highProductivity: req.query.highProductivity === 'true',
      lowEnergy: req.query.lowEnergy === 'true',
      from: req.query.from,
      to: req.query.to,
    };
    res.json(await dailyService.listDailyLogs(filters));
  } catch (e) {
    next(e);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const log = await dailyService.getDailyLog(req.params.id);
    if (!log) return res.status(404).json({ error: 'Daily log not found' });
    res.json(log);
  } catch (e) {
    next(e);
  }
});

router.post('/', async (req, res, next) => {
  try {
    res.status(201).json(await dailyService.createDailyLog(req.body));
  } catch (e) {
    next(e);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const log = await dailyService.updateDailyLog(req.params.id, req.body);
    if (!log) return res.status(404).json({ error: 'Daily log not found' });
    res.json(log);
  } catch (e) {
    next(e);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const ok = await dailyService.deleteDailyLog(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Daily log not found' });
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});

export default router;
