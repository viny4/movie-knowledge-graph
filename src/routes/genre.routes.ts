import { Router } from 'express';
import * as GenreController from '../controllers/genre.controller';

const router = Router();

// Phase 1 — Basic GET
router.get('/', GenreController.getAllGenres);
router.get('/:id', GenreController.getGenreById);

// Phase 2 — Graph Traversal: movies in this genre
router.get('/:id/movies', GenreController.getGenreMovies);

// Phase 3 — Multi-Hop: directors & studios linked through movies
router.get('/:id/directors', GenreController.getGenreDirectors);
router.get('/:id/studios',   GenreController.getGenreStudios);

export default router;
