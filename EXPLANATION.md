# Movie Knowledge Graph — Full Project Explanation

---

## Table of Contents

1. [What is Neo4j?](#1-what-is-neo4j)
2. [How Neo4j is Different from SQL](#2-how-neo4j-is-different-from-sql)
3. [The Graph Model — Nodes & Relationships](#3-the-graph-model--nodes--relationships)
4. [What is Cypher?](#4-what-is-cypher)
5. [The Queries Explained — Line by Line](#5-the-queries-explained--line-by-line)
6. [What Data Was Seeded](#6-what-data-was-seeded)
7. [What the API Does](#7-what-the-api-does)
8. [What the UI Shows](#8-what-the-ui-shows)
9. [How Everything Connects Together](#9-how-everything-connects-together)

---

## 1. What is Neo4j?

**Neo4j** is a **graph database**.

Most databases (MySQL, PostgreSQL, SQLite) are **relational** — they store data in tables with rows and columns, and you connect data with JOINs.

Neo4j is completely different. It stores data as a **graph** — meaning it stores **nodes** (things) and **relationships** (connections between things).

Think of it like a **map of connections**, not a spreadsheet.

```
Relational DB (SQL):
┌────────────┐    ┌────────────────┐    ┌────────────┐
│  movies    │    │  movie_actors  │    │  actors    │
│────────────│    │────────────────│    │────────────│
│ id: 1      │←───│ movie_id: 1    │───→│ id: 42     │
│ title: ... │    │ actor_id: 42   │    │ name: ...  │
└────────────┘    └────────────────┘    └────────────┘

Neo4j (Graph):
(Leonardo DiCaprio) ──ACTED_IN──→ (Inception)
```

Instead of three tables and a JOIN, Neo4j represents the same idea
with **two nodes and one relationship**. That's it.

---

## 2. How Neo4j is Different from SQL

| Concept           | SQL (Relational)                  | Neo4j (Graph)                       |
|-------------------|-----------------------------------|-------------------------------------|
| **Data unit**     | Row in a table                    | Node                                |
| **Connection**    | Foreign key + JOIN table          | Relationship (named, directional)   |
| **Query language**| SQL                               | Cypher                              |
| **Best at**       | Structured, uniform data          | Highly connected data               |
| **Weakest at**    | Deep multi-hop traversal          | Bulk analytics on flat data         |

### Where Graph Beats SQL

Imagine finding all co-actors of Leonardo DiCaprio (people who appeared in the same movie as him).

**In SQL:**
```sql
SELECT DISTINCT a2.name
FROM actors a1
JOIN movie_actors ma1 ON a1.id = ma1.actor_id
JOIN movie_actors ma2 ON ma1.movie_id = ma2.movie_id
JOIN actors a2 ON ma2.actor_id = a2.id
WHERE a1.name = 'Leonardo DiCaprio'
  AND a2.name != 'Leonardo DiCaprio';
```
Three JOINs. Gets exponentially worse for deeper hops.

**In Cypher (Neo4j):**
```cypher
MATCH (a:Actor {name: 'Leonardo DiCaprio'})-[:ACTED_IN]->(m:Movie)<-[:ACTED_IN]-(coActor)
RETURN coActor.name
```
One line. Reads exactly like the relationship diagram.

---

## 3. The Graph Model — Nodes & Relationships

### Nodes (the "things")

This project has 5 types of nodes:

```
┌──────────────────────────────────────────────────────────────┐
│  Node Type │  Properties                                      │
├──────────────────────────────────────────────────────────────┤
│  Movie     │  movieId, title, releaseYear, duration,          │
│            │  rating, language                                │
├──────────────────────────────────────────────────────────────┤
│  Actor     │  actorId, name, birthYear, country              │
├──────────────────────────────────────────────────────────────┤
│  Director  │  directorId, name, birthYear, country           │
├──────────────────────────────────────────────────────────────┤
│  Genre     │  genreId, name                                  │
├──────────────────────────────────────────────────────────────┤
│  Studio    │  studioId, name, country                        │
└──────────────────────────────────────────────────────────────┘
```

### Relationships (the "connections")

```
(Actor)   ──[:ACTED_IN]───→  (Movie)
(Movie)   ──[:DIRECTED_BY]─→ (Director)
(Movie)   ──[:BELONGS_TO]──→ (Genre)
(Movie)   ──[:PRODUCED_BY]─→ (Studio)
```

> **Key insight**: Co-actors (actors who shared a movie) are NOT stored as a
> separate relationship. They are **discovered at query time** by traversing
> the graph: Actor → Movie → Actor. This is the power of graph traversal.

### What the Graph Looks Like (simplified)

```
                 ┌─────────────┐
                 │  Inception  │──DIRECTED_BY──→ (Christopher Nolan)
                 └─────────────┘
                  ↑           ↑
           ACTED_IN         ACTED_IN
                  │           │
  (Leonardo DiCaprio)    (Tom Hardy)──ACTED_IN──→ (The Dark Knight)
                                                         ↑
                                                     ACTED_IN
                                                         │
                                                 (Christian Bale)
```

Leonardo and Christian Bale have never been in the same movie —
but they are connected through **Tom Hardy** and **The Dark Knight**.
That connection is discovered by traversal, not by a stored JOIN.

---

## 4. What is Cypher?

**Cypher** is Neo4j's query language. It is designed to look like the graph itself.

### Basic Syntax

```cypher
MATCH (a:Actor)-[:ACTED_IN]->(m:Movie)
RETURN a.name, m.title
```

Read it out loud:
> "Find an Actor node, connected to a Movie node via an ACTED_IN relationship,
> and return the actor's name and the movie's title."

### Key Cypher Clauses

| Clause          | What it does                                      |
|-----------------|---------------------------------------------------|
| `MATCH`         | Find a pattern in the graph                       |
| `WHERE`         | Filter results                                    |
| `RETURN`        | What to send back                                 |
| `WITH`          | Pipe results into next clause (like a sub-query)  |
| `OPTIONAL MATCH`| Like a LEFT JOIN — match if it exists             |
| `MERGE`         | Create if not exists (idempotent)                 |
| `SET`           | Update properties                                 |
| `DETACH DELETE` | Delete a node AND all its relationships           |
| `UNWIND`        | Expand a list into rows (like a loop)             |
| `ORDER BY`      | Sort results                                      |
| `LIMIT`         | Cap the number of results                         |

---

## 5. The Queries Explained — Line by Line

### Query 1: Get All Movies

```cypher
MATCH (m:Movie)
RETURN m
ORDER BY m.releaseYear DESC
```

**What it does:**
- `MATCH (m:Movie)` → find every node with the label `Movie`
- `RETURN m` → return the whole node (all properties)
- `ORDER BY m.releaseYear DESC` → newest first

**SQL equivalent:**
```sql
SELECT * FROM movies ORDER BY release_year DESC;
```

---

### Query 2: Get Actors in a Movie (1-hop traversal)

```cypher
MATCH (a:Actor)-[:ACTED_IN]->(m:Movie {movieId: $movieId})
RETURN a
```

**What it does:**
- Start at Actor nodes
- Follow the `ACTED_IN` relationship (direction matters: `→`)
- Only keep results where the Movie has `movieId` equal to the parameter
- Return the actor nodes

**SQL equivalent:**
```sql
SELECT actors.*
FROM actors
JOIN movie_actors ON actors.id = movie_actors.actor_id
WHERE movie_actors.movie_id = ?;
```

Neo4j: 1 line. SQL: 2 tables + JOIN.

---

### Query 3: Co-Actors — 2-Hop Traversal (the graph magic)

```cypher
MATCH (a:Actor {actorId: $actorId})-[:ACTED_IN]->(m:Movie)<-[:ACTED_IN]-(coActor:Actor)
WHERE coActor.actorId <> $actorId
RETURN DISTINCT coActor, collect(m.title) AS sharedMovies
ORDER BY size(sharedMovies) DESC
```

**What it does:**
- Start from a specific Actor
- Hop 1: Follow `ACTED_IN` to reach a Movie
- Hop 2: Follow `ACTED_IN` **backwards** (`←`) to reach another Actor
- `WHERE coActor.actorId <> $actorId` → exclude the original actor
- `DISTINCT` → don't repeat the same co-actor
- `collect(m.title)` → gather all shared movie titles into an array

**The pattern visualised:**
```
(Leonardo DiCaprio) ──ACTED_IN──→ (Inception) ←──ACTED_IN── (Tom Hardy)
                                  ↗
              ──ACTED_IN──→ (Titanic)      (no co-actor here except Kate)
```

**SQL equivalent:** Would need 3-4 JOINs with self-joins. Becomes slow on large datasets.

---

### Query 4: Similar Movies — OPTIONAL MATCH + Scoring

```cypher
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
  (genreScore + directorScore * 2 + actorScore * 3) AS score

ORDER BY score DESC
LIMIT 10
```

**What it does:**
- For every other movie in the database, check how many things it shares with the target movie
- `OPTIONAL MATCH` = check but don't require (like LEFT JOIN)
- Score it: shared actor = 3 points, shared director = 2 points, shared genre = 1 point
- Return the top 10 highest-scoring movies

**Why the different weights?**
- Same actor = very strong signal (same casting direction, same style)
- Same director = strong signal (same filmmaking style)
- Same genre = weak signal (too broad — tons of movies share "Action")

---

### Query 5: Shortest Path (BFS Algorithm)

```cypher
MATCH (from:Actor {actorId: $from}), (to:Actor {actorId: $to})
MATCH path = shortestPath((from)-[*..20]-(to))
RETURN
  [node IN nodes(path) | {
    id:   coalesce(node.actorId, node.movieId),
    name: coalesce(node.name, node.title),
    type: labels(node)[0]
  }] AS pathNodes,
  length(path) AS hops
```

**What it does:**
- `shortestPath()` is a **built-in Neo4j function** that runs Breadth-First Search (BFS)
- `[*..20]` = traverse up to 20 hops in any direction
- `-[*..20]-` (undirected) = follow relationships in either direction
- `nodes(path)` = extract every node along the shortest path
- `coalesce(a, b)` = return `a` if not null, otherwise `b` (since nodes can be Actor or Movie)

**Real-world example:**

Finding shortest path from **Leonardo DiCaprio** to **Samuel L. Jackson**:
```
DiCaprio ──ACTED_IN──→ Inception ←──ACTED_IN── Cillian Murphy
                                                      │
                                                  ACTED_IN
                                                      ↓
                              The Dark Knight ←──ACTED_IN── Morgan Freeman
                                    │
                                ACTED_IN ← wait, wrong way
```

Actually, both DiCaprio and Samuel Jackson share connections through co-actors who were in movies together — BFS finds the shortest chain automatically.

**This is impossible to write in SQL efficiently.** In graph databases, it's one function call.

---

### Query 6: Degree Centrality (Most Connected Actor)

```cypher
MATCH (a:Actor)-[:ACTED_IN]->(m:Movie)
WITH a, count(m) AS movieCount
ORDER BY movieCount DESC
LIMIT 1
RETURN a, movieCount
```

**What it does:**
- For every actor, count how many movies they are connected to
- Sort descending
- Return the top 1

**Degree centrality** = number of connections a node has. The higher it is, the more "important" or "central" the node is in the graph.

---

### Query 7: Frequent Collaborators (Director ↔ Actor)

```cypher
MATCH (d:Director {directorId: $directorId})<-[:DIRECTED_BY]-(m:Movie)<-[:ACTED_IN]-(a:Actor)
WITH a,
  count(DISTINCT m)         AS collaborations,
  collect(DISTINCT m.title) AS movies
WHERE collaborations >= 2
RETURN a, collaborations, movies
ORDER BY collaborations DESC
```

**What it does:**
- 3-hop traversal: Director ← Movie ← Actor
- Count how many distinct movies each actor shares with the director
- Only keep actors with 2 or more shared films
- Return them ranked by collaboration count

**Example result for Christopher Nolan:**
```
Michael Caine    — 3 films (Inception, Interstellar, The Dark Knight)
Cillian Murphy   — 2 films (Inception, The Dark Knight)
```

**This relationship (FREQUENTLY_WORKS_WITH) is never stored in the database.**
It is discovered dynamically every time the query runs. That is the point of graph traversal.

---

### Query 8: Seed — Using MERGE + UNWIND

```cypher
UNWIND $movies AS m
MERGE (n:Movie {movieId: m.movieId})
SET n = m
```

**What it does:**
- `UNWIND $movies` = take the array of movie objects sent from Node.js and expand each one into a separate row
- `MERGE` = if a Movie with this `movieId` already exists, don't create a duplicate — just match it
- `SET n = m` = set all properties on the node

This makes the seed script **idempotent** — safe to run multiple times. Running it twice won't create duplicate data.

---

## 6. What Data Was Seeded

When you run `pnpm seed`, the following is inserted into the `testdb` database:

### Movies (20)

| Title | Year | Rating | Language |
|---|---|---|---|
| Inception | 2010 | 8.8 | English |
| Interstellar | 2014 | 8.6 | English |
| The Dark Knight | 2008 | 9.0 | English |
| Titanic | 1997 | 7.9 | English |
| Avatar | 2009 | 7.8 | English |
| The Matrix | 1999 | 8.7 | English |
| John Wick | 2014 | 7.4 | English |
| John Wick Chapter 2 | 2017 | 7.5 | English |
| John Wick Chapter 3 | 2019 | 7.4 | English |
| Avengers: Endgame | 2019 | 8.4 | English |
| Iron Man | 2008 | 7.9 | English |
| Joker | 2019 | 8.4 | English |
| Parasite | 2019 | 8.5 | Korean |
| Whiplash | 2014 | 8.5 | English |
| La La Land | 2016 | 8.0 | English |
| Fight Club | 1999 | 8.8 | English |
| The Shawshank Redemption | 1994 | 9.3 | English |
| The Godfather | 1972 | 9.2 | English |
| Pulp Fiction | 1994 | 8.9 | English |
| Goodfellas | 1990 | 8.7 | English |

### Actors (35)
Leonardo DiCaprio, Joseph Gordon-Levitt, Tom Hardy, Cillian Murphy,
Matthew McConaughey, Anne Hathaway, Michael Caine, Christian Bale,
Heath Ledger, Gary Oldman, Morgan Freeman, Kate Winslet, Keanu Reeves,
Laurence Fishburne, Carrie-Anne Moss, Robert Downey Jr., Scarlett Johansson,
Chris Evans, Joaquin Phoenix, Robert De Niro, Song Kang-ho, Miles Teller,
J.K. Simmons, Ryan Gosling, Emma Stone, Brad Pitt, Edward Norton,
Tim Robbins, Al Pacino, Samuel L. Jackson, John Travolta, Uma Thurman,
Ray Liotta, Joe Pesci, Zoe Saldana

### Directors (14)
Christopher Nolan, James Cameron, Lana Wachowski, Chad Stahelski,
Anthony Russo, Jon Favreau, Todd Phillips, Bong Joon-ho, Damien Chazelle,
David Fincher, Frank Darabont, Francis Ford Coppola, Quentin Tarantino,
Martin Scorsese

### Genres (10)
Action, Sci-Fi, Drama, Thriller, Crime, Romance, Adventure, Mystery, Comedy, Biography

### Studios (8)
Warner Bros. Pictures, Paramount Pictures, 20th Century Studios,
Lionsgate Films, Marvel Studios, Sony Pictures, CJ Entertainment, Miramax Films

### Relationships Created

| Type | Count | What it means |
|---|---|---|
| `ACTED_IN` | 47 | Actor appeared in Movie |
| `DIRECTED_BY` | 20 | Movie was directed by Director |
| `BELONGS_TO` | 41 | Movie belongs to Genre |
| `PRODUCED_BY` | 20 | Movie was produced by Studio |
| **Total** | **128** | **edges in the graph** |

### Interesting Connections in the Data

- **Michael Caine** appears in 3 Nolan films (Inception, Interstellar, Dark Knight)
- **Keanu Reeves** appears in 4 films (Matrix, John Wick 1, 2, 3)
- **Laurence Fishburne** appears in 3 films (Matrix, John Wick 2, 3)
- **Robert De Niro** appears in 2 films (Joker, Goodfellas)
- **Christopher Nolan** directed 3 films in the dataset
- **Chad Stahelski** directed 3 John Wick films
- **Damien Chazelle** directed 2 films (Whiplash, La La Land)
- **Parasite** is the only non-English film (Korean)

---

## 7. What the API Does

The API is built with **Express + TypeScript**. It exposes 4 phases of endpoints:

### Phase 1 — Basic CRUD
Standard create/read/update/delete on Movie nodes.

```
GET    /movies           → All movies
GET    /movies/:id       → One movie
POST   /movies           → Create a movie
PUT    /movies/:id       → Update movie properties
DELETE /movies/:id       → Delete movie + all its relationships
```

### Phase 2 — Direct Graph Traversal (1-hop)
Navigate along one relationship.

```
GET /actors/:id/movies       → Movies an actor appeared in
GET /directors/:id/movies    → Movies a director made
GET /genres/:id/movies       → Movies in a genre
GET /movies/:id/actors       → Actors in a movie
GET /movies/:id/director     → Director of a movie
```

### Phase 3 — Multi-Hop Queries (2-3 hops)
Cross multiple relationship types.

```
GET /actors/:id/co-actors    → Actors who share a movie (2-hop)
GET /movies/:id/similar      → Movies with shared cast/director/genre
GET /genres/:id/directors    → Directors who made movies in this genre (2-hop)
```

### Phase 4 — Graph Algorithms
Advanced graph computations.

```
GET /graph/shortest-path?from=&to=      → BFS between two actors
GET /graph/most-connected-actor         → Degree centrality
GET /graph/most-popular-genre           → Most movies in a genre
GET /graph/recommend/:movieId           → Collaborative filtering
GET /graph/frequent-collaborators/:id   → Director's repeat actors
GET /graph/overview                     → All nodes + links for UI graph
```

---

## 8. What the UI Shows

The frontend (`public/index.html`) is a single HTML file served by Express.
It uses **D3.js** for the graph visualization and calls the API above.

### Tab 1 — 🗺 Graph

Shows a **live, interactive force-directed graph**:

```
● Blue circles  = Movies
● Green circles = Actors
● Orange circles = Directors

Lines connect nodes via ACTED_IN and DIRECTED_BY relationships.
```

Interactions:
- **Scroll** → zoom in/out
- **Drag background** → pan around
- **Drag a node** → reposition it
- **Hover a node** → tooltip shows name + type
- **Click a node** → right panel shows full details (fetched live from the API)

D3's force simulation:
- `forceManyBody` → nodes repel each other (like charged particles)
- `forceLink` → relationships pull connected nodes closer
- `forceCenter` → pulls everything toward the center
- `forceCollide` → prevents nodes from overlapping

### Tab 2 — 🎬 Movies

Grid of all 20 movie cards. Each card shows:
- Title
- Release year
- Language badge
- Star rating

Clicking a card opens a **modal** that calls 3 API endpoints simultaneously:
- `/movies/:id/actors` → cast list
- `/movies/:id/director` → director
- `/movies/:id/genres` → genre tags

### Tab 3 — 👤 Actors

Grid of all 35 actors. Search bar filters by name or country.
Click any actor → modal shows:
- Their movies (from `/actors/:id/movies`)
- Co-actors — discovered by 2-hop graph traversal (from `/actors/:id/co-actors`)

### Tab 4 — 🎭 Directors

Grid of all 14 directors with country and birth year.

### Tab 5 — 🔍 Explorer

Four interactive graph tools:

**1. Most Connected Actor**
Calls `/graph/most-connected-actor` → shows the actor with the most movie connections (degree centrality).

**2. Most Popular Genre**
Calls `/graph/most-popular-genre` → shows the genre attached to the most movies.

**3. Shortest Path**
- Pick two actors from dropdowns
- Calls `/graph/shortest-path?from=&to=`
- Displays the path: `Actor → Movie → Actor → Movie → Actor`
- Shows how many hops separate them

**4. Movie Recommendations**
- Pick a movie
- Calls `/graph/recommend/:movieId`
- Returns scored results: movies that share actors, director, or genres
- Shows breakdown: `Actors ×3 · Director ×2 · Genre ×1`

**5. Frequent Collaborators**
- Pick a director
- Calls `/graph/frequent-collaborators/:directorId`
- Shows actors who worked with them on 2+ films

---

## 9. How Everything Connects Together

```
┌──────────────────────────────────────────────────────────────────┐
│                     Neo4j Database (testdb)                      │
│                                                                  │
│  69 Nodes  ●●●●●●  128 Relationships  ──────                    │
│  (Movies, Actors, Directors, Genres, Studios)                    │
└───────────────────────────────┬──────────────────────────────────┘
                                │ neo4j-driver (Bolt protocol)
                                ▼
┌──────────────────────────────────────────────────────────────────┐
│                  Node.js + TypeScript + Express                  │
│                                                                  │
│  src/config/neo4j.ts        ← driver singleton                  │
│  src/repositories/*.ts      ← Cypher queries                    │
│  src/controllers/*.ts       ← request/response handling         │
│  src/routes/*.ts            ← URL → controller mapping          │
│  src/app.ts                 ← Express setup                     │
│  src/server.ts              ← startup + shutdown                │
└───────────────────────────────┬──────────────────────────────────┘
                                │ HTTP (JSON responses)
                                ▼
┌──────────────────────────────────────────────────────────────────┐
│                    public/index.html (UI)                        │
│                                                                  │
│  D3.js         → graph visualization (nodes + force simulation) │
│  fetch()       → calls API endpoints                            │
│  5 tabs        → Graph · Movies · Actors · Directors · Explorer │
└──────────────────────────────────────────────────────────────────┘
```

### Request Lifecycle Example

Here is what happens when you click an actor node in the graph:

```
1.  User clicks a green ● node in D3 graph

2.  JS calls:
    GET /actors/actor-1/movies       → actor.repository.ts → Cypher → Neo4j
    GET /actors/actor-1/co-actors    → actor.repository.ts → Cypher → Neo4j

3.  Cypher queries run in Neo4j's testdb:
    MATCH (a:Actor {actorId:'actor-1'})-[:ACTED_IN]->(m:Movie) RETURN m
    MATCH (a:Actor {actorId:'actor-1'})-[:ACTED_IN]->(m:Movie)<-[:ACTED_IN]-(co) ...

4.  Neo4j traverses the graph, finds connected nodes

5.  Results return as JSON through the Express API

6.  UI renders the details panel with movies + co-actors
```

### File Flow Diagram

```
User Request
    ↓
src/routes/actor.routes.ts      (defines GET /actors/:id/co-actors)
    ↓
src/controllers/actor.controller.ts  (validates, calls repository)
    ↓
src/repositories/actor.repository.ts  (runs the Cypher query)
    ↓
src/config/neo4j.ts             (sends query to Neo4j via Bolt)
    ↓
Neo4j testdb                    (traverses the graph, returns results)
    ↓
src/utils/mapper.ts             (converts Neo4j types → plain JS)
    ↓
src/utils/response.ts           (wraps in { success, data } envelope)
    ↓
JSON response to client
```

---

## Summary — What You Actually Learned

| Skill | Demonstrated by |
|---|---|
| Graph database concepts | Neo4j with nodes + typed relationships |
| Cypher query language | 15+ different query patterns |
| 1-hop traversal | `Actor → Movie`, `Movie → Director` |
| 2-hop traversal | Co-actors, directors by genre |
| Multi-hop BFS | `shortestPath()` between any two actors |
| Aggregation | `collect()`, `count(DISTINCT)` |
| Collaborative filtering | Similar movies via shared graph neighbours |
| Degree centrality | Most connected actor algorithm |
| Repository pattern | Cypher separated from business logic |
| TypeScript with Neo4j | Full type-safe driver integration |
| REST API design | 25+ endpoints across 4 phases of complexity |
| D3.js force graph | Live interactive visualization of the graph |

> The most important takeaway: **co-actors, similar movies, shortest paths,
> and frequent collaborators are never stored — they are discovered by
> traversing the graph.** That is the fundamental difference between a
> graph database and a relational one.
