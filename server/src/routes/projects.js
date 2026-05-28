import { Router } from 'express';
import * as projectService from '../services/projectService.js';

const router = Router();

router.get('/analytics', async (_req, res, next) => {
  try {
    res.json(await projectService.getProjectAnalytics());
  } catch (e) {
    next(e);
  }
});

router.get('/', async (_req, res, next) => {
  try {
    res.json(await projectService.listProjects());
  } catch (e) {
    next(e);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const project = await projectService.getProject(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json(project);
  } catch (e) {
    next(e);
  }
});

router.post('/', async (req, res, next) => {
  try {
    res.status(201).json(await projectService.createProject(req.body));
  } catch (e) {
    next(e);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    res.json(await projectService.updateProject(req.params.id, req.body));
  } catch (e) {
    next(e);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await projectService.deleteProject(req.params.id);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});

export default router;
