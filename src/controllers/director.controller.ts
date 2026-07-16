import { Request, Response } from 'express';
import * as DirectorRepository from '../repositories/director.repository';
import { sendSuccess, sendError, sendNotFound } from '../utils/response';

/** GET /directors */
export const getAllDirectors = async (_req: Request, res: Response) => {
  try {
    const directors = await DirectorRepository.findAll();
    return sendSuccess(res, directors);
  } catch {
    return sendError(res, 'Failed to fetch directors');
  }
};

/** GET /directors/:id */
export const getDirectorById = async (req: Request, res: Response) => {
  try {
    const director = await DirectorRepository.findById(req.params.id);
    if (!director) return sendNotFound(res, 'Director');
    return sendSuccess(res, director);
  } catch {
    return sendError(res, 'Failed to fetch director');
  }
};

/** GET /directors/:id/movies */
export const getDirectorMovies = async (req: Request, res: Response) => {
  try {
    const movies = await DirectorRepository.findMovies(req.params.id);
    return sendSuccess(res, movies);
  } catch {
    return sendError(res, 'Failed to fetch movies');
  }
};
