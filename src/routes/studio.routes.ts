import { Router } from 'express';
import * as StudioController from '../controllers/studio.controller';

const router = Router();

// Phase 1 — Basic GET
router.get('/', StudioController.getAllStudios);
router.get('/:id', StudioController.getStudioById);

// Phase 2 — Graph Traversal: movies produced by this studio
router.get('/:id/movies', StudioController.getStudioMovies);

export default router;
