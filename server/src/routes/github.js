import { Router } from 'express';
import * as githubService from '../services/githubService.js';

const router = Router();

router.get('/summary', async (_req, res, next) => {
  try {
    res.json(await githubService.getGitHubSummary());
  } catch (e) {
    next(e);
  }
});

router.get('/', async (_req, res, next) => {
  try {
    res.json(await githubService.listRepos());
  } catch (e) {
    next(e);
  }
});

router.post('/', async (req, res, next) => {
  try {
    res.status(201).json(await githubService.createRepo(req.body));
  } catch (e) {
    next(e);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    res.json(await githubService.updateRepo(req.params.id, req.body));
  } catch (e) {
    next(e);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await githubService.deleteRepo(req.params.id);
    res.status(204).send();
  } catch (e) {
    next(e);
  }
});

export default router;
