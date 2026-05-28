import { Router } from 'express';
import * as skillService from '../services/skillService.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    res.json(await skillService.listSkills(req.query.sort || 'weakest'));
  } catch (e) {
    next(e);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const skill = await skillService.getSkill(req.params.id);
    if (!skill) return res.status(404).json({ error: 'Skill not found' });
    res.json(skill);
  } catch (e) {
    next(e);
  }
});

router.post('/', async (req, res, next) => {
  try {
    res.status(201).json(await skillService.createSkill(req.body));
  } catch (e) {
    next(e);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    res.json(await skillService.updateSkill(req.params.id, req.body));
  } catch (e) {
    next(e);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await skillService.deleteSkill(req.params.id);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});

export default router;
