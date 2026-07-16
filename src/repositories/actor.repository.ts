import { getSession } from '../config/neo4j';
import { toNative } from '../utils/mapper';

// =============================================================================
// Actor Repository
// =============================================================================

// ---------------------------------------------------------------------------
// GET /actors
// ---------------------------------------------------------------------------

/**
 * Return all actors ordered alphabetically.
 *
 *   MATCH (a:Actor)
 *   RETURN a
 *   ORDER BY a.name
 */
export async function findAll() {
  const session = getSession('READ');
  try {
    const result = await session.run(`
      MATCH (a:Actor)
      RETURN a
      ORDER BY a.name
    `);

    return result.records.map((r) => toNative(r.get('a')));
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /actors/:id
// ---------------------------------------------------------------------------

/**
 * Return a single actor by actorId.
 *
 *   MATCH (a:Actor {actorId: $actorId})
 *   RETURN a
 */
export async function findById(actorId: string) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `
      MATCH (a:Actor {actorId: $actorId})
      RETURN a
      `,
      { actorId }
    );

    if (result.records.length === 0) return null;
    return toNative(result.records[0].get('a'));
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /actors/:id/movies  (Phase 2 — Graph Traversal)
// ---------------------------------------------------------------------------

/**
 * Return all movies an actor has appeared in.
 *
 * Cypher concept: Follow ACTED_IN outbound from Actor to Movie.
 *
 *   MATCH (a:Actor {actorId: $actorId})-[:ACTED_IN]->(m:Movie)
 *   RETURN m
 *   ORDER BY m.releaseYear DESC
 */
export async function findMovies(actorId: string) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `
      MATCH (a:Actor {actorId: $actorId})-[:ACTED_IN]->(m:Movie)
      RETURN m
      ORDER BY m.releaseYear DESC
      `,
      { actorId }
    );

    return result.records.map((r) => toNative(r.get('m')));
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /actors/:id/co-actors  (Phase 3 — Multi-Hop)
// ---------------------------------------------------------------------------

/**
 * Find actors who appeared in at least one of the same movies.
 *
 * Cypher concept: 2-hop traversal through a shared Movie node.
 *
 *   Actor A  ──ACTED_IN──►  Movie  ◄──ACTED_IN──  Actor B
 *
 * We traverse:
 *   1. From Actor A outbound via ACTED_IN to find shared movies.
 *   2. From each shared movie inbound via ACTED_IN to find co-actors.
 *
 * WHERE coActor <> a ensures the actor doesn't appear as their own co-actor.
 * collect(DISTINCT m.title) aggregates all movies they shared.
 *
 *   MATCH (a:Actor {actorId: $actorId})-[:ACTED_IN]->(m:Movie)<-[:ACTED_IN]-(coActor:Actor)
 *   WHERE coActor <> a
 *   RETURN DISTINCT coActor,
 *     collect(DISTINCT m.title) AS sharedMovies,
 *     count(DISTINCT m)         AS moviesTogether
 *   ORDER BY moviesTogether DESC, coActor.name
 */
export async function findCoActors(actorId: string) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `
      MATCH (a:Actor {actorId: $actorId})-[:ACTED_IN]->(m:Movie)<-[:ACTED_IN]-(coActor:Actor)
      WHERE coActor <> a
      RETURN DISTINCT coActor,
        collect(DISTINCT m.title) AS sharedMovies,
        count(DISTINCT m)         AS moviesTogether
      ORDER BY moviesTogether DESC, coActor.name
      `,
      { actorId }
    );

    return result.records.map((r) => ({
      ...(toNative(r.get('coActor')) as object),
      sharedMovies:   r.get('sharedMovies'),
      moviesTogether: r.get('moviesTogether').toNumber(),
    }));
  } finally {
    await session.close();
  }
}
