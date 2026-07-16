import { getSession } from '../config/neo4j';
import { toNative } from '../utils/mapper';

// =============================================================================
// Director Repository
// =============================================================================

// ---------------------------------------------------------------------------
// GET /directors
// ---------------------------------------------------------------------------

/**
 *   MATCH (d:Director)
 *   RETURN d
 *   ORDER BY d.name
 */
export async function findAll() {
  const session = getSession('READ');
  try {
    const result = await session.run(`
      MATCH (d:Director)
      RETURN d
      ORDER BY d.name
    `);

    return result.records.map((r) => toNative(r.get('d')));
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /directors/:id
// ---------------------------------------------------------------------------

/**
 *   MATCH (d:Director {directorId: $directorId})
 *   RETURN d
 */
export async function findById(directorId: string) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `
      MATCH (d:Director {directorId: $directorId})
      RETURN d
      `,
      { directorId }
    );

    if (result.records.length === 0) return null;
    return toNative(result.records[0].get('d'));
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /directors/:id/movies  (Phase 2 — Graph Traversal)
// ---------------------------------------------------------------------------

/**
 * Return all movies directed by a director.
 *
 * Cypher concept: Follow DIRECTED_BY inbound from Director to Movie.
 * Note the direction: Movie → DIRECTED_BY → Director, so we traverse "backwards"
 * from the Director node to find Movies that point to it.
 *
 *   MATCH (m:Movie)-[:DIRECTED_BY]->(d:Director {directorId: $directorId})
 *   RETURN m
 *   ORDER BY m.releaseYear DESC
 */
export async function findMovies(directorId: string) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `
      MATCH (m:Movie)-[:DIRECTED_BY]->(d:Director {directorId: $directorId})
      RETURN m
      ORDER BY m.releaseYear DESC
      `,
      { directorId }
    );

    return result.records.map((r) => toNative(r.get('m')));
  } finally {
    await session.close();
  }
}
