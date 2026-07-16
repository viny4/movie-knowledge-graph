import { getSession } from '../config/neo4j';
import { toNative } from '../utils/mapper';

// =============================================================================
// Genre Repository
// =============================================================================

// ---------------------------------------------------------------------------
// GET /genres
// ---------------------------------------------------------------------------

/**
 *   MATCH (g:Genre)
 *   RETURN g
 *   ORDER BY g.name
 */
export async function findAll() {
  const session = getSession('READ');
  try {
    const result = await session.run(`
      MATCH (g:Genre)
      RETURN g
      ORDER BY g.name
    `);

    return result.records.map((r) => toNative(r.get('g')));
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /genres/:id
// ---------------------------------------------------------------------------

/**
 *   MATCH (g:Genre {genreId: $genreId})
 *   RETURN g
 */
export async function findById(genreId: string) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `
      MATCH (g:Genre {genreId: $genreId})
      RETURN g
      `,
      { genreId }
    );

    if (result.records.length === 0) return null;
    return toNative(result.records[0].get('g'));
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /genres/:id/movies  (Phase 2 — Graph Traversal)
// ---------------------------------------------------------------------------

/**
 * Return all movies that belong to a genre.
 *
 * Cypher concept: Follow BELONGS_TO inbound from Genre to Movie.
 *
 *   MATCH (m:Movie)-[:BELONGS_TO]->(g:Genre {genreId: $genreId})
 *   RETURN m
 *   ORDER BY m.rating DESC
 */
export async function findMovies(genreId: string) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `
      MATCH (m:Movie)-[:BELONGS_TO]->(g:Genre {genreId: $genreId})
      RETURN m
      ORDER BY m.rating DESC
      `,
      { genreId }
    );

    return result.records.map((r) => toNative(r.get('m')));
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /genres/:id/directors  (Phase 3 — Multi-Hop)
// ---------------------------------------------------------------------------

/**
 * Find directors who have made movies in a given genre.
 *
 * Cypher concept: 2-hop traversal:
 *   Genre ←BELONGS_TO← Movie →DIRECTED_BY→ Director
 *
 *   MATCH (g:Genre {genreId: $genreId})<-[:BELONGS_TO]-(m:Movie)-[:DIRECTED_BY]->(d:Director)
 *   RETURN DISTINCT d,
 *     count(m)            AS movieCount,
 *     collect(m.title)    AS movies
 *   ORDER BY movieCount DESC
 */
export async function findDirectors(genreId: string) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `
      MATCH (g:Genre {genreId: $genreId})<-[:BELONGS_TO]-(m:Movie)-[:DIRECTED_BY]->(d:Director)
      RETURN DISTINCT d,
        count(m)         AS movieCount,
        collect(m.title) AS movies
      ORDER BY movieCount DESC
      `,
      { genreId }
    );

    return result.records.map((r) => ({
      ...(toNative(r.get('d')) as object),
      movieCount: r.get('movieCount').toNumber(),
      movies:     r.get('movies'),
    }));
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /genres/:id/studios  (Phase 3 — Multi-Hop)
// ---------------------------------------------------------------------------

/**
 * Find studios that have produced movies in a given genre.
 *
 * Cypher concept: 2-hop traversal:
 *   Genre ←BELONGS_TO← Movie →PRODUCED_BY→ Studio
 *
 *   MATCH (g:Genre {genreId: $genreId})<-[:BELONGS_TO]-(m:Movie)-[:PRODUCED_BY]->(s:Studio)
 *   RETURN DISTINCT s,
 *     count(m)         AS movieCount,
 *     collect(m.title) AS movies
 *   ORDER BY movieCount DESC
 */
export async function findStudios(genreId: string) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `
      MATCH (g:Genre {genreId: $genreId})<-[:BELONGS_TO]-(m:Movie)-[:PRODUCED_BY]->(s:Studio)
      RETURN DISTINCT s,
        count(m)         AS movieCount,
        collect(m.title) AS movies
      ORDER BY movieCount DESC
      `,
      { genreId }
    );

    return result.records.map((r) => ({
      ...(toNative(r.get('s')) as object),
      movieCount: r.get('movieCount').toNumber(),
      movies:     r.get('movies'),
    }));
  } finally {
    await session.close();
  }
}
