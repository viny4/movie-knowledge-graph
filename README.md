# 🎬 Movie Knowledge Graph API

A backend API for learning **Neo4j**, **Cypher**, and **graph traversal** — built with Node.js, TypeScript, and Express.

Instead of relational tables, movies, actors, directors, genres, and studios are stored as **nodes** with **relationships** between them. Queries traverse the graph rather than joining tables.

---

## Tech Stack

| Layer       | Technology            |
|-------------|----------------------|
| Runtime     | Node.js              |
| Language    | TypeScript           |
| Framework   | Express              |
| Database    | Neo4j                |
| Driver      | neo4j-driver v5      |
| Validation  | Zod                  |
| Package mgr | pnpm                 |

---

## Project Structure

```
src/
├── config/
│   └── neo4j.ts           ← Driver singleton + session factory
│
├── controllers/
│   ├── movie.controller.ts
│   ├── actor.controller.ts
│   ├── director.controller.ts
│   ├── genre.controller.ts
│   ├── studio.controller.ts
│   └── graph.controller.ts
│
├── repositories/           ← Cypher queries live here
│   ├── movie.repository.ts
│   ├── actor.repository.ts
│   ├── director.repository.ts
│   ├── genre.repository.ts
│   ├── studio.repository.ts
│   └── graph.repository.ts
│
├── routes/
│   ├── movie.routes.ts
│   ├── actor.routes.ts
│   ├── director.routes.ts
│   ├── genre.routes.ts
│   ├── studio.routes.ts
│   └── graph.routes.ts
│
├── seed/
│   └── seed.ts            ← Creates constraints + inserts all data
│
├── utils/
│   ├── mapper.ts          ← Converts Neo4j types to plain JS
│   └── response.ts        ← JSON response helpers
│
├── app.ts                 ← Express app + middleware
└── server.ts              ← Start server + Neo4j connectivity check
```

---

## Graph Schema

```
(Actor)-[:ACTED_IN]->(Movie)
(Movie)-[:DIRECTED_BY]->(Director)
(Movie)-[:BELONGS_TO]->(Genre)
(Movie)-[:PRODUCED_BY]->(Studio)
```

### Nodes

| Node     | Properties                                      |
|----------|-------------------------------------------------|
| Movie    | movieId, title, releaseYear, duration, rating, language |
| Actor    | actorId, name, birthYear, country               |
| Director | directorId, name, birthYear, country            |
| Genre    | genreId, name                                   |
| Studio   | studioId, name, country                         |

### Dataset

- **20 movies** — Inception, The Dark Knight, Interstellar, Titanic, Avatar, The Matrix, John Wick series, Avengers, Joker, Parasite, Whiplash, La La Land, Fight Club, Shawshank, Godfather, Pulp Fiction, Goodfellas
- **35 actors** — Leonardo DiCaprio, Keanu Reeves, Cillian Murphy, Robert Downey Jr., etc.
- **14 directors** — Christopher Nolan, James Cameron, Quentin Tarantino, Martin Scorsese, etc.
- **10 genres** — Action, Sci-Fi, Drama, Thriller, Crime, Romance, Adventure, Mystery, Comedy, Biography
- **8 studios** — Warner Bros., Paramount, Marvel Studios, Lionsgate, etc.

---

## Setup

### Prerequisites

- Node.js 18+
- pnpm
- Neo4j Desktop or Neo4j Community Edition running locally

### 1. Clone & install

```bash
cd movie-knowledge-graph
pnpm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
NEO4J_URI=bolt://localhost:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=your_password_here
NEO4J_DATABASE=neo4j
PORT=3000
```

### 3. Seed the database

```bash
pnpm seed
```

This creates:
- Unique constraints on all node IDs
- All 20 movies, 35 actors, 14 directors, 10 genres, 8 studios
- All ACTED_IN, DIRECTED_BY, BELONGS_TO, PRODUCED_BY relationships

The seed script is **idempotent** — safe to run multiple times (uses `MERGE`).

### 4. Start the server

```bash
pnpm dev
```

### Available Scripts

Here is a list of all commands you can run in this project:

```bash
pnpm dev        # Starts the development server with hot-reloading
pnpm seed       # Fills the Neo4j database with initial nodes & relationships
pnpm clear      # Wipes the entire Neo4j database clean (deletes all nodes & relationships)
pnpm build      # Compiles the TypeScript code into the dist/ folder
pnpm start      # Runs the compiled production code
```

---

## API Reference

Base URL: `http://localhost:3000`

### Phase 1 — CRUD

| Method | Endpoint              | Description                              |
|--------|-----------------------|------------------------------------------|
| GET    | `/movies`             | All movies                               |
| GET    | `/movies/:id`         | Movie + actors + director + genres + studio |
| POST   | `/movies`             | Create a movie                           |
| PUT    | `/movies/:id`         | Update movie properties                  |
| DELETE | `/movies/:id`         | Delete movie + all its relationships     |
| GET    | `/actors`             | All actors                               |
| GET    | `/actors/:id`         | Single actor                             |
| GET    | `/directors`          | All directors                            |
| GET    | `/directors/:id`      | Single director                          |
| GET    | `/genres`             | All genres                               |
| GET    | `/genres/:id`         | Single genre                             |
| GET    | `/studios`            | All studios                              |
| GET    | `/studios/:id`        | Single studio                            |

### Phase 2 — Graph Traversal

| Method | Endpoint                    | Cypher Concept                        |
|--------|-----------------------------|---------------------------------------|
| GET    | `/actors/:id/movies`        | Actor →ACTED_IN→ Movie                |
| GET    | `/directors/:id/movies`     | Movie →DIRECTED_BY→ Director          |
| GET    | `/genres/:id/movies`        | Movie →BELONGS_TO→ Genre              |
| GET    | `/studios/:id/movies`       | Movie →PRODUCED_BY→ Studio            |
| GET    | `/movies/:id/actors`        | Movie ←ACTED_IN← Actor               |
| GET    | `/movies/:id/director`      | Movie →DIRECTED_BY→ Director          |
| GET    | `/movies/:id/genres`        | Movie →BELONGS_TO→ Genre              |

### Phase 3 — Multi-Hop Queries

| Method | Endpoint                    | Cypher Concept                        |
|--------|-----------------------------|---------------------------------------|
| GET    | `/actors/:id/co-actors`     | Actor →Movie← Actor (2-hop)           |
| GET    | `/movies/:id/similar`       | Movie shared Genre/Director/Actor     |
| GET    | `/genres/:id/directors`     | Genre ← Movie → Director (2-hop)      |
| GET    | `/genres/:id/studios`       | Genre ← Movie → Studio (2-hop)        |
| GET    | `/movies/language/:lang`    | Filter by language property           |

### Phase 4 — Graph Algorithms

| Method | Endpoint                                  | Algorithm                            |
|--------|-------------------------------------------|--------------------------------------|
| GET    | `/graph/shortest-path?from=&to=`          | BFS via shortestPath()               |
| GET    | `/graph/most-connected-actor`             | Degree centrality                    |
| GET    | `/graph/most-popular-genre`               | Degree centrality on Genre           |
| GET    | `/graph/recommend/:movieId`               | Collaborative filtering              |
| GET    | `/graph/frequent-collaborators/:dirId`    | Aggregation over 2-hop path          |

---

## Sample Cypher Queries

Paste these directly into **Neo4j Browser** to learn the graph:

```cypher
-- All movies
MATCH (m:Movie) RETURN m LIMIT 10

-- Movies directed by Christopher Nolan (dir-1)
MATCH (m:Movie)-[:DIRECTED_BY]->(d:Director {directorId: 'dir-1'})
RETURN m.title, d.name

-- 2-hop: Find co-actors of Leonardo DiCaprio (actor-1)
MATCH (a:Actor {actorId: 'actor-1'})-[:ACTED_IN]->(m:Movie)<-[:ACTED_IN]-(coActor:Actor)
WHERE coActor <> a
RETURN DISTINCT coActor.name, collect(m.title) AS sharedMovies

-- Shortest path between Leonardo DiCaprio and Samuel L. Jackson
MATCH (from:Actor {actorId: 'actor-1'}), (to:Actor {actorId: 'actor-30'})
MATCH path = shortestPath((from)-[*..20]-(to))
RETURN [node IN nodes(path) | coalesce(node.name, node.title)] AS path

-- Movies similar to Inception (shared genre/director/actor)
MATCH (m:Movie {movieId: 'movie-1'})
MATCH (candidate:Movie) WHERE candidate.movieId <> m.movieId
OPTIONAL MATCH (m)-[:BELONGS_TO]->(g:Genre)<-[:BELONGS_TO]-(candidate)
WITH candidate, count(DISTINCT g) AS shared
WHERE shared > 0
RETURN candidate.title, shared
ORDER BY shared DESC

-- Most connected actor (degree centrality)
MATCH (a:Actor)-[:ACTED_IN]->(m:Movie)
WITH a, count(m) AS movieCount
ORDER BY movieCount DESC LIMIT 5
RETURN a.name, movieCount

-- Graph overview
MATCH (n) RETURN labels(n)[0] AS type, count(n) AS count ORDER BY type
```

---

## Postman

Import `postman_collection.json` from the project root to get all 25+ endpoints pre-configured.

---

## Key Concepts Demonstrated

| Concept                  | Where used                                     |
|--------------------------|------------------------------------------------|
| Node properties          | Movie, Actor, Director, Genre, Studio nodes    |
| Outbound traversal       | Actor →ACTED_IN→ Movie                         |
| Inbound traversal        | Movie ←ACTED_IN← Actor                         |
| 2-hop multi-hop          | Actor → Movie → Actor (co-actors)              |
| OPTIONAL MATCH           | Movie details (director may be absent)         |
| collect(DISTINCT)        | Aggregate related nodes into arrays            |
| shortestPath()           | BFS between two actor nodes                    |
| Degree centrality        | Count relationships per node                   |
| Collaborative filtering  | Recommend by shared graph neighbours           |
| MERGE                    | Idempotent node/relationship creation          |
| DETACH DELETE            | Remove node + all its relationships            |
| SET m += $props          | Partial property update                        |
