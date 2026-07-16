import { Router } from 'express';
import * as ActorController from '../controllers/actor.controller';

const router = Router();

// Phase 1 — Basic GET
router.get('/', ActorController.getAllActors);
router.get('/:id', ActorController.getActorById);

// Phase 2 — Graph Traversal: movies starring this actor
router.get('/:id/movies', ActorController.getActorMovies);

// Phase 3 — Multi-Hop: actors sharing a movie (2-hop traversal)
router.get('/:id/co-actors', ActorController.getCoActors);

export default router;
