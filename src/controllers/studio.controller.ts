import { Request, Response } from 'express';
import * as StudioRepository from '../repositories/studio.repository';
import { sendSuccess, sendError, sendNotFound } from '../utils/response';

/** GET /studios */
export const getAllStudios = async (_req: Request, res: Response) => {
  try {
    const studios = await StudioRepository.findAll();
    return sendSuccess(res, studios);
  } catch {
    return sendError(res, 'Failed to fetch studios');
  }
};

/** GET /studios/:id */
export const getStudioById = async (req: Request, res: Response) => {
  try {
    const studio = await StudioRepository.findById(req.params.id);
    if (!studio) return sendNotFound(res, 'Studio');
    return sendSuccess(res, studio);
  } catch {
    return sendError(res, 'Failed to fetch studio');
  }
};

/** GET /studios/:id/movies */
export const getStudioMovies = async (req: Request, res: Response) => {
  try {
    const movies = await StudioRepository.findMovies(req.params.id);
    return sendSuccess(res, movies);
  } catch {
    return sendError(res, 'Failed to fetch movies');
  }
};
