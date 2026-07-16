import { Request, Response } from 'express';
import * as GraphRepository from '../repositories/graph.repository';
import { sendSuccess, sendError, sendNotFound } from '../utils/response';

/** GET /graph/overview — all nodes + links for D3 visualization */
export const getGraphOverview = async (_req: Request, res: Response) => {
  try {
    const data = await GraphRepository.graphOverview();
    return sendSuccess(res, data);
  } catch {
    return sendError(res, 'Failed to load graph overview');
  }
};


/** GET /graph/shortest-path?from=actorId&to=actorId */
export const getShortestPath = async (req: Request, res: Response) => {
  const { from, to } = req.query;

  if (!from || !to || typeof from !== 'string' || typeof to !== 'string') {
    return sendError(res, 'Query params "from" (actorId) and "to" (actorId) are required', 400);
  }

  if (from === to) {
    return sendError(res, '"from" and "to" must be different actors', 400);
  }

  try {
    const path = await GraphRepository.shortestPath(from, to);
    if (!path) return sendNotFound(res, 'Path between actors');
    return sendSuccess(res, path);
  } catch {
    return sendError(res, 'Failed to compute shortest path');
  }
};

/** GET /graph/most-connected-actor */
export const getMostConnectedActor = async (_req: Request, res: Response) => {
  try {
    const actor = await GraphRepository.mostConnectedActor();
    if (!actor) return sendNotFound(res, 'Actor');
    return sendSuccess(res, actor);
  } catch {
    return sendError(res, 'Failed to compute most connected actor');
  }
};

/** GET /graph/most-popular-genre */
export const getMostPopularGenre = async (_req: Request, res: Response) => {
  try {
    const genre = await GraphRepository.mostPopularGenre();
    if (!genre) return sendNotFound(res, 'Genre');
    return sendSuccess(res, genre);
  } catch {
    return sendError(res, 'Failed to compute most popular genre');
  }
};

/** GET /graph/recommend/:movieId */
export const getRecommendations = async (req: Request, res: Response) => {
  try {
    const movies = await GraphRepository.recommendMovies(req.params.movieId);
    return sendSuccess(res, movies);
  } catch {
    return sendError(res, 'Failed to generate recommendations');
  }
};

/** GET /graph/frequent-collaborators/:directorId */
export const getFrequentCollaborators = async (req: Request, res: Response) => {
  try {
    const actors = await GraphRepository.frequentCollaborators(req.params.directorId);
    return sendSuccess(res, actors);
  } catch {
    return sendError(res, 'Failed to fetch frequent collaborators');
  }
};
