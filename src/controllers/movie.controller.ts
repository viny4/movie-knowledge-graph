import { Request, Response } from 'express';
import { z } from 'zod';
import * as MovieRepository from '../repositories/movie.repository';
import { sendSuccess, sendError, sendNotFound } from '../utils/response';

// ---------------------------------------------------------------------------
// Zod Validators
// ---------------------------------------------------------------------------

const CreateMovieSchema = z.object({
  movieId:     z.string().min(1).optional(), // auto-generated if omitted
  title:       z.string().min(1).max(200),
  releaseYear: z.number().int().min(1888).max(2100),
  duration:    z.number().int().min(1),
  rating:      z.number().min(0).max(10),
  language:    z.string().min(1).max(50),
  directorId:  z.string().optional(),
  genreIds:    z.array(z.string()).optional(),
  studioId:    z.string().optional(),
  actorIds:    z.array(z.string()).optional(),
});

const UpdateMovieSchema = z.object({
  title:       z.string().min(1).max(200).optional(),
  releaseYear: z.number().int().min(1888).max(2100).optional(),
  duration:    z.number().int().min(1).optional(),
  rating:      z.number().min(0).max(10).optional(),
  language:    z.string().min(1).max(50).optional(),
});

// ---------------------------------------------------------------------------
// Controller Functions
// ---------------------------------------------------------------------------

/** GET /movies */
export const getAllMovies = async (_req: Request, res: Response) => {
  try {
    const movies = await MovieRepository.findAll();
    return sendSuccess(res, movies);
  } catch {
    return sendError(res, 'Failed to fetch movies');
  }
};

/** GET /movies/language/:language  (must be registered BEFORE /:id) */
export const getMoviesByLanguage = async (req: Request, res: Response) => {
  const { language } = req.params;
  try {
    const movies = await MovieRepository.findByLanguage(language);
    return sendSuccess(res, movies);
  } catch {
    return sendError(res, 'Failed to fetch movies by language');
  }
};

/** GET /movies/:id */
export const getMovieById = async (req: Request, res: Response) => {
  try {
    const movie = await MovieRepository.findById(req.params.id);
    if (!movie) return sendNotFound(res, 'Movie');
    return sendSuccess(res, movie);
  } catch {
    return sendError(res, 'Failed to fetch movie');
  }
};

/** GET /movies/:id/actors */
export const getMovieActors = async (req: Request, res: Response) => {
  try {
    const actors = await MovieRepository.findActors(req.params.id);
    return sendSuccess(res, actors);
  } catch {
    return sendError(res, 'Failed to fetch actors');
  }
};

/** GET /movies/:id/director */
export const getMovieDirector = async (req: Request, res: Response) => {
  try {
    const director = await MovieRepository.findDirector(req.params.id);
    if (!director) return sendNotFound(res, 'Director');
    return sendSuccess(res, director);
  } catch {
    return sendError(res, 'Failed to fetch director');
  }
};

/** GET /movies/:id/genres */
export const getMovieGenres = async (req: Request, res: Response) => {
  try {
    const genres = await MovieRepository.findGenres(req.params.id);
    return sendSuccess(res, genres);
  } catch {
    return sendError(res, 'Failed to fetch genres');
  }
};

/** GET /movies/:id/similar */
export const getSimilarMovies = async (req: Request, res: Response) => {
  try {
    const movies = await MovieRepository.findSimilar(req.params.id);
    return sendSuccess(res, movies);
  } catch {
    return sendError(res, 'Failed to fetch similar movies');
  }
};

/** POST /movies */
export const createMovie = async (req: Request, res: Response) => {
  const parsed = CreateMovieSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, parsed.error.errors.map((e) => e.message).join(', '), 400);
  }

  const movieId = parsed.data.movieId ?? `movie-${Date.now()}`;

  try {
    const movie = await MovieRepository.create({ ...parsed.data, movieId });
    return sendSuccess(res, movie, 201);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : '';
    if (message.includes('ConstraintValidationFailed')) {
      return sendError(res, 'A movie with this ID already exists', 409);
    }
    return sendError(res, 'Failed to create movie');
  }
};

/** PUT /movies/:id */
export const updateMovie = async (req: Request, res: Response) => {
  const parsed = UpdateMovieSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, parsed.error.errors.map((e) => e.message).join(', '), 400);
  }

  if (Object.keys(parsed.data).length === 0) {
    return sendError(res, 'No fields provided to update', 400);
  }

  try {
    const movie = await MovieRepository.update(req.params.id, parsed.data);
    if (!movie) return sendNotFound(res, 'Movie');
    return sendSuccess(res, movie);
  } catch {
    return sendError(res, 'Failed to update movie');
  }
};

/** DELETE /movies/:id */
export const deleteMovie = async (req: Request, res: Response) => {
  try {
    const deleted = await MovieRepository.remove(req.params.id);
    if (!deleted) return sendNotFound(res, 'Movie');
    return sendSuccess(res, { message: 'Movie deleted successfully' });
  } catch {
    return sendError(res, 'Failed to delete movie');
  }
};
