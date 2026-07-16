import { Router } from 'express';
import * as GraphController from '../controllers/graph.controller';

const router = Router();

// GET /graph/overview  — all nodes + links for D3 graph visualization
router.get('/overview', GraphController.getGraphOverview);


// GET /graph/shortest-path?from=actor-1&to=actor-13
router.get('/shortest-path', GraphController.getShortestPath);

// GET /graph/most-connected-actor
router.get('/most-connected-actor', GraphController.getMostConnectedActor);

// GET /graph/most-popular-genre
router.get('/most-popular-genre', GraphController.getMostPopularGenre);

// GET /graph/recommend/:movieId
router.get('/recommend/:movieId', GraphController.getRecommendations);

// GET /graph/frequent-collaborators/:directorId
router.get('/frequent-collaborators/:directorId', GraphController.getFrequentCollaborators);

export default router;
