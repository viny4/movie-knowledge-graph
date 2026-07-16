import { getSession } from '../config/neo4j';
import { toNative } from '../utils/mapper';
import { Node } from 'neo4j-driver';

// =============================================================================
// Movie Repository
// =============================================================================
// Each function opens a Neo4j session, runs a Cypher query, maps the result
// to a plain JS object, closes the session, and returns the data.
//
// Cypher Relationship Patterns used here:
//   (Actor)-[:ACTED_IN]->(Movie)
//   (Movie)-[:DIRECTED_BY]->(Director)
//   (Movie)-[:BELONGS_TO]->(Genre)
//   (Movie)-[:PRODUCED_BY]->(Studio)
// =============================================================================

// ---------------------------------------------------------------------------
// GET /movies
// ---------------------------------------------------------------------------

/**
 * Return all movies ordered by release year (newest first).
 *
 * Cypher concept: Simple node scan with ORDER BY.
 *
 *   MATCH (m:Movie)
 *   RETURN m
 *   ORDER BY m.releaseYear DESC
 */
export async function findAll() {
  const session = getSession('READ');
  try {
    const result = await session.run(`
      MATCH (m:Movie)
      RETURN m
      ORDER BY m.releaseYear DESC
    `);

    return result.records.map((record) => toNative(record.get('m')));
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /movies/:id  (full detail — actors, director, genres, studio)
// ---------------------------------------------------------------------------

/**
 * Return one movie with its full related graph: actors, director, genres, studio.
 *
 * Cypher concept: OPTIONAL MATCH to traverse outward relationships.
 * OPTIONAL MATCH is used instead of MATCH so that a movie with no director
 * or no genre still gets returned (instead of the row being dropped).
 *
 * collect(DISTINCT x) aggregates multiple matched nodes into an array while
 * automatically ignoring NULLs.
 *
 *   MATCH (m:Movie {movieId: $movieId})
 *   OPTIONAL MATCH (a:Actor)-[:ACTED_IN]->(m)
 *   OPTIONAL MATCH (m)-[:DIRECTED_BY]->(d:Director)
 *   OPTIONAL MATCH (m)-[:BELONGS_TO]->(g:Genre)
 *   OPTIONAL MATCH (m)-[:PRODUCED_BY]->(s:Studio)
 *   RETURN m,
 *     collect(DISTINCT a) AS actors,
 *     d AS director,
 *     collect(DISTINCT g) AS genres,
 *     s AS studio
 */
export async function findById(movieId: string) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `
      MATCH (m:Movie {movieId: $movieId})
      OPTIONAL MATCH (a:Actor)-[:ACTED_IN]->(m)
      OPTIONAL MATCH (m)-[:DIRECTED_BY]->(d:Director)
      OPTIONAL MATCH (m)-[:BELONGS_TO]->(g:Genre)
      OPTIONAL MATCH (m)-[:PRODUCED_BY]->(s:Studio)
      RETURN m,
        collect(DISTINCT a) AS actors,
        d AS director,
        collect(DISTINCT g) AS genres,
        s AS studio
      `,
      { movieId }
    );

    if (result.records.length === 0) return null;

    const record = result.records[0];
    const movie  = toNative(record.get('m'));
    const dir    = record.get('director');
    const studio = record.get('studio');

    return {
      ...(movie as object),
      actors:   (record.get('actors') as Node[]).map((n) => toNative(n)),
      director: dir    ? toNative(dir)    : null,
      genres:   (record.get('genres') as Node[]).map((n) => toNative(n)),
      studio:   studio ? toNative(studio) : null,
    };
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /movies/:id/actors
// ---------------------------------------------------------------------------

/**
 * Return all actors in a movie.
 *
 * Cypher concept: Inbound traversal — start from Movie, follow ACTED_IN backward.
 *
 *   MATCH (a:Actor)-[:ACTED_IN]->(m:Movie {movieId: $movieId})
 *   RETURN a
 *   ORDER BY a.name
 */
export async function findActors(movieId: string) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `
      MATCH (a:Actor)-[:ACTED_IN]->(m:Movie {movieId: $movieId})
      RETURN a
      ORDER BY a.name
      `,
      { movieId }
    );

    return result.records.map((r) => toNative(r.get('a')));
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /movies/:id/director
// ---------------------------------------------------------------------------

/**
 * Return the director of a movie.
 *
 * Cypher concept: Outbound traversal — start from Movie, follow DIRECTED_BY.
 *
 *   MATCH (m:Movie {movieId: $movieId})-[:DIRECTED_BY]->(d:Director)
 *   RETURN d
 */
export async function findDirector(movieId: string) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `
      MATCH (m:Movie {movieId: $movieId})-[:DIRECTED_BY]->(d:Director)
      RETURN d
      `,
      { movieId }
    );

    if (result.records.length === 0) return null;
    return toNative(result.records[0].get('d'));
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /movies/:id/genres
// ---------------------------------------------------------------------------

/**
 * Return all genres a movie belongs to.
 *
 *   MATCH (m:Movie {movieId: $movieId})-[:BELONGS_TO]->(g:Genre)
 *   RETURN g
 *   ORDER BY g.name
 */
export async function findGenres(movieId: string) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `
      MATCH (m:Movie {movieId: $movieId})-[:BELONGS_TO]->(g:Genre)
      RETURN g
      ORDER BY g.name
      `,
      { movieId }
    );

    return result.records.map((r) => toNative(r.get('g')));
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /movies/:id/similar  (Phase 3 — Multi-hop)
// ---------------------------------------------------------------------------

/**
 * Find movies similar to the given movie.
 *
 * "Similar" means sharing at least one: genre, director, or actor.
 *
 * Cypher concept: Multi-hop traversal with aggregation scoring.
 *
 * We use three OPTIONAL MATCHes (genre, director, actor) and count
 * DISTINCT shared nodes. Movies with more shared nodes rank higher.
 *
 * Score formula: actorScore×3 + directorScore×2 + genreScore×1
 *   → Actors are weighted highest because sharing the same actors is
 *     a stronger signal than sharing a broad genre.
 *
 *   MATCH (m:Movie {movieId: $movieId})
 *   MATCH (candidate:Movie) WHERE candidate.movieId <> $movieId
 *   OPTIONAL MATCH (m)-[:BELONGS_TO]->(g:Genre)<-[:BELONGS_TO]-(candidate)
 *   OPTIONAL MATCH (m)-[:DIRECTED_BY]->(d:Director)<-[:DIRECTED_BY]-(candidate)
 *   OPTIONAL MATCH (shared:Actor)-[:ACTED_IN]->(m), (shared)-[:ACTED_IN]->(candidate)
 *   WITH candidate,
 *     count(DISTINCT g)      AS genreScore,
 *     count(DISTINCT d)      AS directorScore,
 *     count(DISTINCT shared) AS actorScore,
 *     collect(DISTINCT g.name)      AS sharedGenres,
 *     collect(DISTINCT d.name)      AS sharedDirectors,
 *     collect(DISTINCT shared.name) AS sharedActors
 *   WHERE genreScore + directorScore + actorScore > 0
 *   RETURN candidate, sharedGenres, sharedDirectors, sharedActors,
 *     (genreScore + directorScore * 2 + actorScore * 3) AS score
 *   ORDER BY score DESC
 *   LIMIT 10
 */
export async function findSimilar(movieId: string) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `
      MATCH (m:Movie {movieId: $movieId})
      MATCH (candidate:Movie) WHERE candidate.movieId <> $movieId

      OPTIONAL MATCH (m)-[:BELONGS_TO]->(g:Genre)<-[:BELONGS_TO]-(candidate)
      OPTIONAL MATCH (m)-[:DIRECTED_BY]->(d:Director)<-[:DIRECTED_BY]-(candidate)
      OPTIONAL MATCH (shared:Actor)-[:ACTED_IN]->(m), (shared)-[:ACTED_IN]->(candidate)

      WITH candidate,
        count(DISTINCT g)      AS genreScore,
        count(DISTINCT d)      AS directorScore,
        count(DISTINCT shared) AS actorScore,
        collect(DISTINCT g.name)      AS sharedGenres,
        collect(DISTINCT d.name)      AS sharedDirectors,
        collect(DISTINCT shared.name) AS sharedActors

      WHERE genreScore + directorScore + actorScore > 0

      RETURN candidate,
        sharedGenres,
        sharedDirectors,
        sharedActors,
        (genreScore + directorScore * 2 + actorScore * 3) AS score

      ORDER BY score DESC
      LIMIT 10
      `,
      { movieId }
    );

    return result.records.map((r) => ({
      ...(toNative(r.get('candidate')) as object),
      sharedGenres:    r.get('sharedGenres'),
      sharedDirectors: r.get('sharedDirectors'),
      sharedActors:    r.get('sharedActors'),
      score:           r.get('score').toNumber(),
    }));
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /movies/language/:language  (Phase 3)
// ---------------------------------------------------------------------------

/**
 * Return all movies in a given language.
 *
 *   MATCH (m:Movie {language: $language})
 *   RETURN m
 *   ORDER BY m.releaseYear DESC
 */
export async function findByLanguage(language: string) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `
      MATCH (m:Movie {language: $language})
      RETURN m
      ORDER BY m.releaseYear DESC
      `,
      { language }
    );

    return result.records.map((r) => toNative(r.get('m')));
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// POST /movies
// ---------------------------------------------------------------------------

/**
 * Create a new Movie node and optionally link it to Director, Genres, Studio,
 * and Actors.
 *
 * Cypher concept: MERGE ensures idempotency — re-running won't create duplicates.
 * The relationship creation uses MATCH to look up existing nodes by ID.
 *
 *   CREATE (m:Movie {movieId: $movieId, title: $title, ...})
 *   WITH m
 *   MATCH (d:Director {directorId: $directorId})
 *   MERGE (m)-[:DIRECTED_BY]->(d)
 *   ...
 */
export async function create(data: {
  movieId:     string;
  title:       string;
  releaseYear: number;
  duration:    number;
  rating:      number;
  language:    string;
  directorId?: string;
  genreIds?:   string[];
  studioId?:   string;
  actorIds?:   string[];
}) {
  const session = getSession('WRITE');
  try {
    // 1. Create the Movie node
    await session.run(
      `
      CREATE (m:Movie {
        movieId:     $movieId,
        title:       $title,
        releaseYear: $releaseYear,
        duration:    $duration,
        rating:      $rating,
        language:    $language
      })
      `,
      {
        movieId:     data.movieId,
        title:       data.title,
        releaseYear: data.releaseYear,
        duration:    data.duration,
        rating:      data.rating,
        language:    data.language,
      }
    );

    // 2. Link Director
    if (data.directorId) {
      await session.run(
        `
        MATCH (m:Movie {movieId: $movieId})
        MATCH (d:Director {directorId: $directorId})
        MERGE (m)-[:DIRECTED_BY]->(d)
        `,
        { movieId: data.movieId, directorId: data.directorId }
      );
    }

    // 3. Link Genres
    if (data.genreIds && data.genreIds.length > 0) {
      await session.run(
        `
        MATCH (m:Movie {movieId: $movieId})
        UNWIND $genreIds AS gid
        MATCH (g:Genre {genreId: gid})
        MERGE (m)-[:BELONGS_TO]->(g)
        `,
        { movieId: data.movieId, genreIds: data.genreIds }
      );
    }

    // 4. Link Studio
    if (data.studioId) {
      await session.run(
        `
        MATCH (m:Movie {movieId: $movieId})
        MATCH (s:Studio {studioId: $studioId})
        MERGE (m)-[:PRODUCED_BY]->(s)
        `,
        { movieId: data.movieId, studioId: data.studioId }
      );
    }

    // 5. Link Actors
    if (data.actorIds && data.actorIds.length > 0) {
      await session.run(
        `
        MATCH (m:Movie {movieId: $movieId})
        UNWIND $actorIds AS aid
        MATCH (a:Actor {actorId: aid})
        MERGE (a)-[:ACTED_IN]->(m)
        `,
        { movieId: data.movieId, actorIds: data.actorIds }
      );
    }

    return findById(data.movieId);
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// PUT /movies/:id
// ---------------------------------------------------------------------------

/**
 * Update scalar properties on a Movie node.
 *
 * Cypher concept: SET overwrites specific properties (not the entire node).
 * Only provided fields are updated thanks to the += operator.
 *
 *   MATCH (m:Movie {movieId: $movieId})
 *   SET m += $props
 *   RETURN m
 */
export async function update(movieId: string, props: Record<string, unknown>) {
  const session = getSession('WRITE');
  try {
    const result = await session.run(
      `
      MATCH (m:Movie {movieId: $movieId})
      SET m += $props
      RETURN m
      `,
      { movieId, props }
    );

    if (result.records.length === 0) return null;
    return toNative(result.records[0].get('m'));
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// DELETE /movies/:id
// ---------------------------------------------------------------------------

/**
 * Delete a Movie node and ALL its relationships.
 *
 * Cypher concept: DETACH DELETE removes the node AND every relationship
 * connected to it, so we don't need to manually delete relationships first.
 *
 *   MATCH (m:Movie {movieId: $movieId})
 *   DETACH DELETE m
 */
export async function remove(movieId: string) {
  const session = getSession('WRITE');
  try {
    const result = await session.run(
      `
      MATCH (m:Movie {movieId: $movieId})
      DETACH DELETE m
      RETURN count(m) AS deleted
      `,
      { movieId }
    );

    return result.records[0].get('deleted').toNumber() > 0;
  } finally {
    await session.close();
  }
}
