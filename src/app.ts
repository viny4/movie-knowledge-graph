import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import 'dotenv/config';

import movieRoutes    from './routes/movie.routes';
import actorRoutes    from './routes/actor.routes';
import directorRoutes from './routes/director.routes';
import genreRoutes    from './routes/genre.routes';
import studioRoutes   from './routes/studio.routes';
import graphRoutes    from './routes/graph.routes';

const app = express();

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------
app.use(cors());
app.use(express.json());

// Serve the frontend from public/ — http://localhost:3000
app.use(express.static(path.join(__dirname, '../public')));

// ---------------------------------------------------------------------------
// Health check
// ---------------------------------------------------------------------------
app.get('/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } });
});

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
app.use('/movies',    movieRoutes);
app.use('/actors',    actorRoutes);
app.use('/directors', directorRoutes);
app.use('/genres',    genreRoutes);
app.use('/studios',   studioRoutes);
app.use('/graph',     graphRoutes);

// ---------------------------------------------------------------------------
// 404 Handler
// ---------------------------------------------------------------------------
app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

// ---------------------------------------------------------------------------
// Global Error Handler
// ---------------------------------------------------------------------------
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

export default app;
