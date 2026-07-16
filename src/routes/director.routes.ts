import { Router } from 'express';
import * as DirectorController from '../controllers/director.controller';

const router = Router();

// Phase 1 — Basic GET
router.get('/', DirectorController.getAllDirectors);
router.get('/:id', DirectorController.getDirectorById);

// Phase 2 — Graph Traversal: movies directed by this director
router.get('/:id/movies', DirectorController.getDirectorMovies);

export default router;
