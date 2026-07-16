import { Request, Response } from 'express';
import * as GenreRepository from '../repositories/genre.repository';
import { sendSuccess, sendError, sendNotFound } from '../utils/response';

/** GET /genres */
export const getAllGenres = async (_req: Request, res: Response) => {
  try {
    const genres = await GenreRepository.findAll();
    return sendSuccess(res, genres);
  } catch {
    return sendError(res, 'Failed to fetch genres');
  }
};

/** GET /genres/:id */
export const getGenreById = async (req: Request, res: Response) => {
  try {
    const genre = await GenreRepository.findById(req.params.id);
    if (!genre) return sendNotFound(res, 'Genre');
    return sendSuccess(res, genre);
  } catch {
    return sendError(res, 'Failed to fetch genre');
  }
};

/** GET /genres/:id/movies */
export const getGenreMovies = async (req: Request, res: Response) => {
  try {
    const movies = await GenreRepository.findMovies(req.params.id);
    return sendSuccess(res, movies);
  } catch {
    return sendError(res, 'Failed to fetch movies');
  }
};

/** GET /genres/:id/directors */
export const getGenreDirectors = async (req: Request, res: Response) => {
  try {
    const directors = await GenreRepository.findDirectors(req.params.id);
    return sendSuccess(res, directors);
  } catch {
    return sendError(res, 'Failed to fetch directors');
  }
};

/** GET /genres/:id/studios */
export const getGenreStudios = async (req: Request, res: Response) => {
  try {
    const studios = await GenreRepository.findStudios(req.params.id);
    return sendSuccess(res, studios);
  } catch {
    return sendError(res, 'Failed to fetch studios');
  }
};
