import { Request, Response } from 'express';
import * as ActorRepository from '../repositories/actor.repository';
import { sendSuccess, sendError, sendNotFound } from '../utils/response';

/** GET /actors */
export const getAllActors = async (_req: Request, res: Response) => {
  try {
    const actors = await ActorRepository.findAll();
    return sendSuccess(res, actors);
  } catch {
    return sendError(res, 'Failed to fetch actors');
  }
};

/** GET /actors/:id */
export const getActorById = async (req: Request, res: Response) => {
  try {
    const actor = await ActorRepository.findById(req.params.id);
    if (!actor) return sendNotFound(res, 'Actor');
    return sendSuccess(res, actor);
  } catch {
    return sendError(res, 'Failed to fetch actor');
  }
};

/** GET /actors/:id/movies */
export const getActorMovies = async (req: Request, res: Response) => {
  try {
    const movies = await ActorRepository.findMovies(req.params.id);
    return sendSuccess(res, movies);
  } catch {
    return sendError(res, 'Failed to fetch movies');
  }
};

/** GET /actors/:id/co-actors */
export const getCoActors = async (req: Request, res: Response) => {
  try {
    const coActors = await ActorRepository.findCoActors(req.params.id);
    return sendSuccess(res, coActors);
  } catch {
    return sendError(res, 'Failed to fetch co-actors');
  }
};
