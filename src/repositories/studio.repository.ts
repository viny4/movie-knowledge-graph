import { getSession } from '../config/neo4j';
import { toNative } from '../utils/mapper';

// =============================================================================
// Studio Repository
// =============================================================================

// ---------------------------------------------------------------------------
// GET /studios
// ---------------------------------------------------------------------------

/**
 *   MATCH (s:Studio)
 *   RETURN s
 *   ORDER BY s.name
 */
export async function findAll() {
  const session = getSession('READ');
  try {
    const result = await session.run(`
      MATCH (s:Studio)
      RETURN s
      ORDER BY s.name
    `);

    return result.records.map((r) => toNative(r.get('s')));
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /studios/:id
// ---------------------------------------------------------------------------

/**
 *   MATCH (s:Studio {studioId: $studioId})
 *   RETURN s
 */
export async function findById(studioId: string) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `
      MATCH (s:Studio {studioId: $studioId})
      RETURN s
      `,
      { studioId }
    );

    if (result.records.length === 0) return null;
    return toNative(result.records[0].get('s'));
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /studios/:id/movies  (Phase 2 — Graph Traversal)
// ---------------------------------------------------------------------------

/**
 * Return all movies produced by a studio.
 *
 * Cypher concept: Follow PRODUCED_BY inbound from Studio to Movie.
 *
 *   MATCH (m:Movie)-[:PRODUCED_BY]->(s:Studio {studioId: $studioId})
 *   RETURN m
 *   ORDER BY m.releaseYear DESC
 */
export async function findMovies(studioId: string) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `
      MATCH (m:Movie)-[:PRODUCED_BY]->(s:Studio {studioId: $studioId})
      RETURN m
      ORDER BY m.releaseYear DESC
      `,
      { studioId }
    );

    return result.records.map((r) => toNative(r.get('m')));
  } finally {
    await session.close();
  }
}
