import { Router } from 'express';
import * as MovieController from '../controllers/movie.controller';

const router = Router();

// ---------------------------------------------------------------------------
// Phase 1 — Basic CRUD
// ---------------------------------------------------------------------------
router.get('/', MovieController.getAllMovies);

// IMPORTANT: '/language/:language' MUST be registered BEFORE '/:id'
// Otherwise Express will treat "language" as the :id parameter value.
router.get('/language/:language', MovieController.getMoviesByLanguage);

router.get('/:id', MovieController.getMovieById);

router.post('/', MovieController.createMovie);
router.put('/:id', MovieController.updateMovie);
router.delete('/:id', MovieController.deleteMovie);

// ---------------------------------------------------------------------------
// Phase 2 — Graph Traversal (relationships from a Movie node)
// ---------------------------------------------------------------------------
router.get('/:id/actors',   MovieController.getMovieActors);
router.get('/:id/director', MovieController.getMovieDirector);
router.get('/:id/genres',   MovieController.getMovieGenres);

// ---------------------------------------------------------------------------
// Phase 3 — Multi-Hop (find similar movies)
// ---------------------------------------------------------------------------
router.get('/:id/similar', MovieController.getSimilarMovies);

export default router;
