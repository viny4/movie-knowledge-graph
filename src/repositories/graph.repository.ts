import { getSession } from '../config/neo4j';
import { toNative } from '../utils/mapper';
import { Node, Integer } from 'neo4j-driver';

// ---------------------------------------------------------------------------
// GET /graph/overview  — all nodes + relationships for D3 visualization
// ---------------------------------------------------------------------------

/**
 * Returns every Movie, Actor and Director node plus their relationships
 * in the { nodes, links } shape that D3 force-directed graphs expect.
 *
 * Runs two queries in parallel using separate sessions:
 *   1. All nodes (Movie | Actor | Director)
 *   2. All ACTED_IN and DIRECTED_BY relationships
 */
export async function graphOverview() {
  const toNum = (v: unknown): number | undefined => {
    if (v === null || v === undefined) return undefined;
    if (v instanceof Integer) return v.toNumber();
    return Number(v);
  };

  const nodeSession = getSession('READ');
  const linkSession = getSession('READ');

  try {
    const [nodesResult, linksResult] = await Promise.all([
      nodeSession.run(`
        MATCH (n)
        WHERE n:Movie OR n:Actor OR n:Director
        RETURN
          coalesce(n.movieId, n.actorId, n.directorId) AS id,
          coalesce(n.title, n.name)                    AS label,
          labels(n)[0]                                 AS type,
          n.rating      AS rating,
          n.releaseYear AS releaseYear,
          n.country     AS country
      `),
      linkSession.run(`
        MATCH (a:Actor)-[:ACTED_IN]->(m:Movie)
        RETURN a.actorId AS source, m.movieId AS target, 'ACTED_IN' AS type
        UNION ALL
        MATCH (m:Movie)-[:DIRECTED_BY]->(d:Director)
        RETURN m.movieId AS source, d.directorId AS target, 'DIRECTED_BY' AS type
      `),
    ]);

    const nodes = nodesResult.records.map((r) => ({
      id:          r.get('id') as string,
      label:       r.get('label') as string,
      type:        (r.get('type') as string).toLowerCase(),
      rating:      toNum(r.get('rating')),
      releaseYear: toNum(r.get('releaseYear')),
      country:     r.get('country') as string | null,
    }));

    const links = linksResult.records.map((r) => ({
      source: r.get('source') as string,
      target: r.get('target') as string,
      type:   r.get('type')   as string,
    }));

    return { nodes, links };
  } finally {
    await Promise.all([nodeSession.close(), linkSession.close()]);
  }
}

// =============================================================================
// Graph Repository  (Phase 4 — Graph Algorithms)
// =============================================================================
// This is where Neo4j's graph database power really shines.
// Queries here use graph algorithms that are impossible (or very slow) in SQL:
//   - shortestPath()  → Breadth-First Search across relationships
//   - Degree Centrality → count relationships per node
//   - Collaborative Filtering → recommend via shared neighbours
// =============================================================================

// ---------------------------------------------------------------------------
// GET /graph/shortest-path?from=actorId&to=actorId
// ---------------------------------------------------------------------------

/**
 * Find the shortest connection between two actors.
 *
 * Cypher concept: Neo4j's built-in shortestPath() function runs BFS.
 * Actors are connected THROUGH movies, so the path alternates:
 *   Actor → Movie → Actor → Movie → Actor
 *
 * We use [*..20] to limit traversal depth (avoid full graph scan).
 * Undirected (-[*..20]-) is used so we can traverse regardless of
 * relationship direction stored in the graph.
 *
 * The result is processed to return a human-readable path array, showing
 * each node's type (Actor or Movie), ID, and name/title.
 *
 *   MATCH (from:Actor {actorId: $from}), (to:Actor {actorId: $to})
 *   MATCH path = shortestPath((from)-[*..20]-(to))
 *   RETURN
 *     [node IN nodes(path) | {
 *       id:   coalesce(node.actorId, node.movieId),
 *       name: coalesce(node.name, node.title),
 *       type: labels(node)[0]
 *     }] AS pathNodes,
 *     [rel IN relationships(path) | type(rel)] AS relationships,
 *     length(path) AS hops
 */
export async function shortestPath(from: string, to: string) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `
      MATCH (from:Actor {actorId: $from}), (to:Actor {actorId: $to})
      MATCH path = shortestPath((from)-[*..20]-(to))
      RETURN
        [node IN nodes(path) | {
          id:   coalesce(node.actorId, node.movieId, node.directorId),
          name: coalesce(node.name, node.title),
          type: labels(node)[0]
        }] AS pathNodes,
        [rel IN relationships(path) | type(rel)] AS relationships,
        length(path) AS hops
      `,
      { from, to }
    );

    if (result.records.length === 0) return null;

    const record = result.records[0];
    return {
      pathNodes:     record.get('pathNodes'),
      relationships: record.get('relationships'),
      hops:          record.get('hops').toNumber(),
    };
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /graph/most-connected-actor
// ---------------------------------------------------------------------------

/**
 * Find the actor who has appeared in the most movies (degree centrality).
 *
 * Cypher concept: Degree centrality — count outbound ACTED_IN relationships.
 * ORDER BY + LIMIT 1 retrieves only the top node.
 *
 *   MATCH (a:Actor)-[:ACTED_IN]->(m:Movie)
 *   WITH a, count(m) AS movieCount
 *   ORDER BY movieCount DESC
 *   LIMIT 1
 *   RETURN a, movieCount
 */
export async function mostConnectedActor() {
  const session = getSession('READ');
  try {
    const result = await session.run(`
      MATCH (a:Actor)-[:ACTED_IN]->(m:Movie)
      WITH a, count(m) AS movieCount
      ORDER BY movieCount DESC
      LIMIT 1
      RETURN a, movieCount
    `);

    if (result.records.length === 0) return null;

    const record = result.records[0];
    return {
      ...(toNative(record.get('a')) as object),
      movieCount: record.get('movieCount').toNumber(),
    };
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /graph/most-popular-genre
// ---------------------------------------------------------------------------

/**
 * Find the genre with the most movies (highest in-degree on Genre nodes).
 *
 * Cypher concept: Count inbound BELONGS_TO relationships to Genre nodes.
 *
 *   MATCH (g:Genre)<-[:BELONGS_TO]-(m:Movie)
 *   WITH g, count(m) AS movieCount
 *   ORDER BY movieCount DESC
 *   LIMIT 1
 *   RETURN g, movieCount
 */
export async function mostPopularGenre() {
  const session = getSession('READ');
  try {
    const result = await session.run(`
      MATCH (g:Genre)<-[:BELONGS_TO]-(m:Movie)
      WITH g, count(m) AS movieCount
      ORDER BY movieCount DESC
      LIMIT 1
      RETURN g, movieCount
    `);

    if (result.records.length === 0) return null;

    const record = result.records[0];
    return {
      ...(toNative(record.get('g')) as object),
      movieCount: record.get('movieCount').toNumber(),
    };
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /graph/recommend/:movieId
// ---------------------------------------------------------------------------

/**
 * Recommend movies based on shared actors, director, and genres.
 *
 * Cypher concept: Collaborative filtering through shared graph neighbours.
 *
 * For each candidate movie we score how many nodes it shares with the target:
 *   - Each shared actor contributes 3 points  (strongest signal)
 *   - Each shared director contributes 2 points
 *   - Each shared genre contributes 1 point   (weakest signal — too broad)
 *
 * The three OPTIONAL MATCHes independently look for shared neighbours.
 * WITH aggregates the counts. WHERE filters out zero-score candidates.
 * ORDER BY score DESC returns the best matches first.
 *
 *   MATCH (m:Movie {movieId: $movieId})
 *   MATCH (candidate:Movie) WHERE candidate.movieId <> $movieId
 *   OPTIONAL MATCH (m)-[:BELONGS_TO]->(g:Genre)<-[:BELONGS_TO]-(candidate)
 *   OPTIONAL MATCH (m)-[:DIRECTED_BY]->(d:Director)<-[:DIRECTED_BY]-(candidate)
 *   OPTIONAL MATCH (shared:Actor)-[:ACTED_IN]->(m), (shared)-[:ACTED_IN]->(candidate)
 *   WITH candidate,
 *     count(DISTINCT g)      AS genreScore,
 *     count(DISTINCT d)      AS directorScore,
 *     count(DISTINCT shared) AS actorScore
 *   WHERE genreScore + directorScore + actorScore > 0
 *   RETURN candidate, genreScore, directorScore, actorScore,
 *     (genreScore + directorScore * 2 + actorScore * 3) AS score
 *   ORDER BY score DESC
 *   LIMIT 10
 */
export async function recommendMovies(movieId: string) {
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
        count(DISTINCT shared) AS actorScore

      WHERE genreScore + directorScore + actorScore > 0

      RETURN candidate,
        genreScore,
        directorScore,
        actorScore,
        (genreScore + directorScore * 2 + actorScore * 3) AS score

      ORDER BY score DESC
      LIMIT 10
      `,
      { movieId }
    );

    return result.records.map((r) => ({
      ...(toNative(r.get('candidate')) as object),
      genreScore:    r.get('genreScore').toNumber(),
      directorScore: r.get('directorScore').toNumber(),
      actorScore:    r.get('actorScore').toNumber(),
      score:         r.get('score').toNumber(),
    }));
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// GET /graph/frequent-collaborators/:directorId
// ---------------------------------------------------------------------------

/**
 * Find actors who have worked most often with a specific director.
 *
 * Cypher concept: 2-hop traversal, then aggregate and filter.
 *
 * Path: Director ←DIRECTED_BY← Movie ←ACTED_IN← Actor
 *
 * We count how many distinct movies each actor shares with the director.
 * Only actors with ≥ 2 collaborations are returned (frequent = repeat work).
 *
 *   MATCH (d:Director {directorId: $directorId})<-[:DIRECTED_BY]-(m:Movie)<-[:ACTED_IN]-(a:Actor)
 *   WITH a,
 *     count(DISTINCT m)    AS collaborations,
 *     collect(DISTINCT m.title) AS movies
 *   WHERE collaborations >= 2
 *   RETURN a, collaborations, movies
 *   ORDER BY collaborations DESC
 */
export async function frequentCollaborators(directorId: string) {
  const session = getSession('READ');
  try {
    const result = await session.run(
      `
      MATCH (d:Director {directorId: $directorId})<-[:DIRECTED_BY]-(m:Movie)<-[:ACTED_IN]-(a:Actor)
      WITH a,
        count(DISTINCT m)         AS collaborations,
        collect(DISTINCT m.title) AS movies
      WHERE collaborations >= 2
      RETURN a, collaborations, movies
      ORDER BY collaborations DESC
      `,
      { directorId }
    );

    return result.records.map((r) => ({
      ...(toNative(r.get('a')) as object),
      collaborations: r.get('collaborations').toNumber(),
      movies:         r.get('movies'),
    }));
  } finally {
    await session.close();
  }
}
