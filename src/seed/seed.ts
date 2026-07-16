import 'dotenv/config';
import { initDriver, getSession, closeDriver } from '../config/neo4j';


const MOVIES = [
  { movieId: 'movie-1',  title: 'Inception',                  releaseYear: 2010, duration: 148, rating: 8.8, language: 'English' },
  { movieId: 'movie-2',  title: 'Interstellar',                releaseYear: 2014, duration: 169, rating: 8.6, language: 'English' },
  { movieId: 'movie-3',  title: 'The Dark Knight',             releaseYear: 2008, duration: 152, rating: 9.0, language: 'English' },
  { movieId: 'movie-4',  title: 'Titanic',                     releaseYear: 1997, duration: 194, rating: 7.9, language: 'English' },
  { movieId: 'movie-5',  title: 'Avatar',                      releaseYear: 2009, duration: 162, rating: 7.8, language: 'English' },
  { movieId: 'movie-6',  title: 'The Matrix',                  releaseYear: 1999, duration: 136, rating: 8.7, language: 'English' },
  { movieId: 'movie-7',  title: 'John Wick',                   releaseYear: 2014, duration: 101, rating: 7.4, language: 'English' },
  { movieId: 'movie-8',  title: 'John Wick Chapter 2',         releaseYear: 2017, duration: 122, rating: 7.5, language: 'English' },
  { movieId: 'movie-9',  title: 'John Wick Chapter 3',         releaseYear: 2019, duration: 130, rating: 7.4, language: 'English' },
  { movieId: 'movie-10', title: 'Avengers: Endgame',           releaseYear: 2019, duration: 181, rating: 8.4, language: 'English' },
  { movieId: 'movie-11', title: 'Iron Man',                    releaseYear: 2008, duration: 126, rating: 7.9, language: 'English' },
  { movieId: 'movie-12', title: 'Joker',                       releaseYear: 2019, duration: 122, rating: 8.4, language: 'English' },
  { movieId: 'movie-13', title: 'Parasite',                    releaseYear: 2019, duration: 132, rating: 8.5, language: 'Korean'  },
  { movieId: 'movie-14', title: 'Whiplash',                    releaseYear: 2014, duration: 107, rating: 8.5, language: 'English' },
  { movieId: 'movie-15', title: 'La La Land',                  releaseYear: 2016, duration: 128, rating: 8.0, language: 'English' },
  { movieId: 'movie-16', title: 'Fight Club',                  releaseYear: 1999, duration: 139, rating: 8.8, language: 'English' },
  { movieId: 'movie-17', title: 'The Shawshank Redemption',    releaseYear: 1994, duration: 142, rating: 9.3, language: 'English' },
  { movieId: 'movie-18', title: 'The Godfather',               releaseYear: 1972, duration: 175, rating: 9.2, language: 'English' },
  { movieId: 'movie-19', title: 'Pulp Fiction',                releaseYear: 1994, duration: 154, rating: 8.9, language: 'English' },
  { movieId: 'movie-20', title: 'Goodfellas',                  releaseYear: 1990, duration: 146, rating: 8.7, language: 'English' },
];

const ACTORS = [
  { actorId: 'actor-1',  name: 'Leonardo DiCaprio',   birthYear: 1974, country: 'USA'         },
  { actorId: 'actor-2',  name: 'Joseph Gordon-Levitt', birthYear: 1981, country: 'USA'         },
  { actorId: 'actor-3',  name: 'Tom Hardy',            birthYear: 1977, country: 'UK'          },
  { actorId: 'actor-4',  name: 'Cillian Murphy',       birthYear: 1976, country: 'Ireland'     },
  { actorId: 'actor-5',  name: 'Matthew McConaughey',  birthYear: 1969, country: 'USA'         },
  { actorId: 'actor-6',  name: 'Anne Hathaway',        birthYear: 1982, country: 'USA'         },
  { actorId: 'actor-7',  name: 'Michael Caine',        birthYear: 1933, country: 'UK'          },
  { actorId: 'actor-8',  name: 'Christian Bale',       birthYear: 1974, country: 'UK'          },
  { actorId: 'actor-9',  name: 'Heath Ledger',         birthYear: 1979, country: 'Australia'   },
  { actorId: 'actor-10', name: 'Gary Oldman',          birthYear: 1958, country: 'UK'          },
  { actorId: 'actor-11', name: 'Morgan Freeman',       birthYear: 1937, country: 'USA'         },
  { actorId: 'actor-12', name: 'Kate Winslet',         birthYear: 1975, country: 'UK'          },
  { actorId: 'actor-13', name: 'Keanu Reeves',         birthYear: 1964, country: 'Canada'      },
  { actorId: 'actor-14', name: 'Laurence Fishburne',   birthYear: 1961, country: 'USA'         },
  { actorId: 'actor-15', name: 'Carrie-Anne Moss',     birthYear: 1967, country: 'Canada'      },
  { actorId: 'actor-16', name: 'Robert Downey Jr.',    birthYear: 1965, country: 'USA'         },
  { actorId: 'actor-17', name: 'Scarlett Johansson',   birthYear: 1984, country: 'USA'         },
  { actorId: 'actor-18', name: 'Chris Evans',          birthYear: 1981, country: 'USA'         },
  { actorId: 'actor-19', name: 'Joaquin Phoenix',      birthYear: 1974, country: 'USA'         },
  { actorId: 'actor-20', name: 'Robert De Niro',       birthYear: 1943, country: 'USA'         },
  { actorId: 'actor-21', name: 'Song Kang-ho',         birthYear: 1967, country: 'South Korea' },
  { actorId: 'actor-22', name: 'Miles Teller',         birthYear: 1987, country: 'USA'         },
  { actorId: 'actor-23', name: 'J.K. Simmons',         birthYear: 1955, country: 'USA'         },
  { actorId: 'actor-24', name: 'Ryan Gosling',         birthYear: 1980, country: 'Canada'      },
  { actorId: 'actor-25', name: 'Emma Stone',           birthYear: 1988, country: 'USA'         },
  { actorId: 'actor-26', name: 'Brad Pitt',            birthYear: 1963, country: 'USA'         },
  { actorId: 'actor-27', name: 'Edward Norton',        birthYear: 1969, country: 'USA'         },
  { actorId: 'actor-28', name: 'Tim Robbins',          birthYear: 1958, country: 'USA'         },
  { actorId: 'actor-29', name: 'Al Pacino',            birthYear: 1940, country: 'USA'         },
  { actorId: 'actor-30', name: 'Samuel L. Jackson',    birthYear: 1948, country: 'USA'         },
  { actorId: 'actor-31', name: 'John Travolta',        birthYear: 1954, country: 'USA'         },
  { actorId: 'actor-32', name: 'Uma Thurman',          birthYear: 1970, country: 'USA'         },
  { actorId: 'actor-33', name: 'Ray Liotta',           birthYear: 1954, country: 'USA'         },
  { actorId: 'actor-34', name: 'Joe Pesci',            birthYear: 1943, country: 'USA'         },
  { actorId: 'actor-35', name: 'Zoe Saldana',          birthYear: 1978, country: 'USA'         },
];

const DIRECTORS = [
  { directorId: 'dir-1',  name: 'Christopher Nolan',    birthYear: 1970, country: 'UK'          },
  { directorId: 'dir-2',  name: 'James Cameron',        birthYear: 1954, country: 'Canada'      },
  { directorId: 'dir-3',  name: 'Lana Wachowski',       birthYear: 1965, country: 'USA'         },
  { directorId: 'dir-4',  name: 'Chad Stahelski',       birthYear: 1968, country: 'USA'         },
  { directorId: 'dir-5',  name: 'Anthony Russo',        birthYear: 1970, country: 'USA'         },
  { directorId: 'dir-6',  name: 'Jon Favreau',          birthYear: 1966, country: 'USA'         },
  { directorId: 'dir-7',  name: 'Todd Phillips',        birthYear: 1970, country: 'USA'         },
  { directorId: 'dir-8',  name: 'Bong Joon-ho',         birthYear: 1969, country: 'South Korea' },
  { directorId: 'dir-9',  name: 'Damien Chazelle',      birthYear: 1985, country: 'USA'         },
  { directorId: 'dir-10', name: 'David Fincher',        birthYear: 1962, country: 'USA'         },
  { directorId: 'dir-11', name: 'Frank Darabont',       birthYear: 1959, country: 'USA'         },
  { directorId: 'dir-12', name: 'Francis Ford Coppola', birthYear: 1939, country: 'USA'         },
  { directorId: 'dir-13', name: 'Quentin Tarantino',    birthYear: 1963, country: 'USA'         },
  { directorId: 'dir-14', name: 'Martin Scorsese',      birthYear: 1942, country: 'USA'         },
];

const GENRES = [
  { genreId: 'genre-1',  name: 'Action'    },
  { genreId: 'genre-2',  name: 'Sci-Fi'    },
  { genreId: 'genre-3',  name: 'Drama'     },
  { genreId: 'genre-4',  name: 'Thriller'  },
  { genreId: 'genre-5',  name: 'Crime'     },
  { genreId: 'genre-6',  name: 'Romance'   },
  { genreId: 'genre-7',  name: 'Adventure' },
  { genreId: 'genre-8',  name: 'Mystery'   },
  { genreId: 'genre-9',  name: 'Comedy'    },
  { genreId: 'genre-10', name: 'Biography' },
];

const STUDIOS = [
  { studioId: 'studio-1', name: 'Warner Bros. Pictures', country: 'USA'         },
  { studioId: 'studio-2', name: 'Paramount Pictures',    country: 'USA'         },
  { studioId: 'studio-3', name: '20th Century Studios',  country: 'USA'         },
  { studioId: 'studio-4', name: 'Lionsgate Films',       country: 'USA'         },
  { studioId: 'studio-5', name: 'Marvel Studios',        country: 'USA'         },
  { studioId: 'studio-6', name: 'Sony Pictures',         country: 'USA'         },
  { studioId: 'studio-7', name: 'CJ Entertainment',      country: 'South Korea' },
  { studioId: 'studio-8', name: 'Miramax Films',         country: 'USA'         },
];

// ---------------------------------------------------------------------------
// Relationships
// ---------------------------------------------------------------------------

/** (Actor)-[:ACTED_IN]->(Movie) */
const ACTED_IN = [
  // Inception
  { actorId: 'actor-1',  movieId: 'movie-1' },  // Leonardo DiCaprio
  { actorId: 'actor-2',  movieId: 'movie-1' },  // Joseph Gordon-Levitt
  { actorId: 'actor-3',  movieId: 'movie-1' },  // Tom Hardy
  { actorId: 'actor-4',  movieId: 'movie-1' },  // Cillian Murphy
  { actorId: 'actor-7',  movieId: 'movie-1' },  // Michael Caine
  // Interstellar
  { actorId: 'actor-5',  movieId: 'movie-2' },  // Matthew McConaughey
  { actorId: 'actor-6',  movieId: 'movie-2' },  // Anne Hathaway
  { actorId: 'actor-7',  movieId: 'movie-2' },  // Michael Caine
  // The Dark Knight
  { actorId: 'actor-8',  movieId: 'movie-3' },  // Christian Bale
  { actorId: 'actor-9',  movieId: 'movie-3' },  // Heath Ledger
  { actorId: 'actor-4',  movieId: 'movie-3' },  // Cillian Murphy
  { actorId: 'actor-10', movieId: 'movie-3' },  // Gary Oldman
  { actorId: 'actor-11', movieId: 'movie-3' },  // Morgan Freeman
  { actorId: 'actor-7',  movieId: 'movie-3' },  // Michael Caine
  // Titanic
  { actorId: 'actor-1',  movieId: 'movie-4' },  // Leonardo DiCaprio
  { actorId: 'actor-12', movieId: 'movie-4' },  // Kate Winslet
  // Avatar
  { actorId: 'actor-35', movieId: 'movie-5' },  // Zoe Saldana
  // The Matrix
  { actorId: 'actor-13', movieId: 'movie-6' },  // Keanu Reeves
  { actorId: 'actor-14', movieId: 'movie-6' },  // Laurence Fishburne
  { actorId: 'actor-15', movieId: 'movie-6' },  // Carrie-Anne Moss
  // John Wick
  { actorId: 'actor-13', movieId: 'movie-7' },  // Keanu Reeves
  // John Wick Chapter 2
  { actorId: 'actor-13', movieId: 'movie-8' },  // Keanu Reeves
  { actorId: 'actor-14', movieId: 'movie-8' },  // Laurence Fishburne
  // John Wick Chapter 3
  { actorId: 'actor-13', movieId: 'movie-9' },  // Keanu Reeves
  { actorId: 'actor-14', movieId: 'movie-9' },  // Laurence Fishburne
  // Avengers: Endgame
  { actorId: 'actor-16', movieId: 'movie-10' }, // Robert Downey Jr.
  { actorId: 'actor-17', movieId: 'movie-10' }, // Scarlett Johansson
  { actorId: 'actor-18', movieId: 'movie-10' }, // Chris Evans
  // Iron Man
  { actorId: 'actor-16', movieId: 'movie-11' }, // Robert Downey Jr.
  // Joker
  { actorId: 'actor-19', movieId: 'movie-12' }, // Joaquin Phoenix
  { actorId: 'actor-20', movieId: 'movie-12' }, // Robert De Niro
  // Parasite
  { actorId: 'actor-21', movieId: 'movie-13' }, // Song Kang-ho
  // Whiplash
  { actorId: 'actor-22', movieId: 'movie-14' }, // Miles Teller
  { actorId: 'actor-23', movieId: 'movie-14' }, // J.K. Simmons
  // La La Land
  { actorId: 'actor-24', movieId: 'movie-15' }, // Ryan Gosling
  { actorId: 'actor-25', movieId: 'movie-15' }, // Emma Stone
  // Fight Club
  { actorId: 'actor-26', movieId: 'movie-16' }, // Brad Pitt
  { actorId: 'actor-27', movieId: 'movie-16' }, // Edward Norton
  // The Shawshank Redemption
  { actorId: 'actor-28', movieId: 'movie-17' }, // Tim Robbins
  { actorId: 'actor-11', movieId: 'movie-17' }, // Morgan Freeman
  // The Godfather
  { actorId: 'actor-29', movieId: 'movie-18' }, // Al Pacino
  // Pulp Fiction
  { actorId: 'actor-30', movieId: 'movie-19' }, // Samuel L. Jackson
  { actorId: 'actor-31', movieId: 'movie-19' }, // John Travolta
  { actorId: 'actor-32', movieId: 'movie-19' }, // Uma Thurman
  // Goodfellas
  { actorId: 'actor-33', movieId: 'movie-20' }, // Ray Liotta
  { actorId: 'actor-20', movieId: 'movie-20' }, // Robert De Niro
  { actorId: 'actor-34', movieId: 'movie-20' }, // Joe Pesci
];

/** (Movie)-[:DIRECTED_BY]->(Director) */
const DIRECTED_BY = [
  { movieId: 'movie-1',  directorId: 'dir-1'  }, // Inception → Christopher Nolan
  { movieId: 'movie-2',  directorId: 'dir-1'  }, // Interstellar → Christopher Nolan
  { movieId: 'movie-3',  directorId: 'dir-1'  }, // The Dark Knight → Christopher Nolan
  { movieId: 'movie-4',  directorId: 'dir-2'  }, // Titanic → James Cameron
  { movieId: 'movie-5',  directorId: 'dir-2'  }, // Avatar → James Cameron
  { movieId: 'movie-6',  directorId: 'dir-3'  }, // The Matrix → Lana Wachowski
  { movieId: 'movie-7',  directorId: 'dir-4'  }, // John Wick → Chad Stahelski
  { movieId: 'movie-8',  directorId: 'dir-4'  }, // John Wick 2 → Chad Stahelski
  { movieId: 'movie-9',  directorId: 'dir-4'  }, // John Wick 3 → Chad Stahelski
  { movieId: 'movie-10', directorId: 'dir-5'  }, // Avengers → Anthony Russo
  { movieId: 'movie-11', directorId: 'dir-6'  }, // Iron Man → Jon Favreau
  { movieId: 'movie-12', directorId: 'dir-7'  }, // Joker → Todd Phillips
  { movieId: 'movie-13', directorId: 'dir-8'  }, // Parasite → Bong Joon-ho
  { movieId: 'movie-14', directorId: 'dir-9'  }, // Whiplash → Damien Chazelle
  { movieId: 'movie-15', directorId: 'dir-9'  }, // La La Land → Damien Chazelle
  { movieId: 'movie-16', directorId: 'dir-10' }, // Fight Club → David Fincher
  { movieId: 'movie-17', directorId: 'dir-11' }, // Shawshank → Frank Darabont
  { movieId: 'movie-18', directorId: 'dir-12' }, // The Godfather → Francis Ford Coppola
  { movieId: 'movie-19', directorId: 'dir-13' }, // Pulp Fiction → Quentin Tarantino
  { movieId: 'movie-20', directorId: 'dir-14' }, // Goodfellas → Martin Scorsese
];

/** (Movie)-[:BELONGS_TO]->(Genre) */
const BELONGS_TO = [
  // Inception: Action + Sci-Fi
  { movieId: 'movie-1',  genreId: 'genre-1' },
  { movieId: 'movie-1',  genreId: 'genre-2' },
  // Interstellar: Sci-Fi + Drama
  { movieId: 'movie-2',  genreId: 'genre-2' },
  { movieId: 'movie-2',  genreId: 'genre-3' },
  // The Dark Knight: Action + Crime
  { movieId: 'movie-3',  genreId: 'genre-1' },
  { movieId: 'movie-3',  genreId: 'genre-5' },
  // Titanic: Drama + Romance
  { movieId: 'movie-4',  genreId: 'genre-3' },
  { movieId: 'movie-4',  genreId: 'genre-6' },
  // Avatar: Action + Sci-Fi + Adventure
  { movieId: 'movie-5',  genreId: 'genre-1' },
  { movieId: 'movie-5',  genreId: 'genre-2' },
  { movieId: 'movie-5',  genreId: 'genre-7' },
  // The Matrix: Action + Sci-Fi
  { movieId: 'movie-6',  genreId: 'genre-1' },
  { movieId: 'movie-6',  genreId: 'genre-2' },
  // John Wick: Action + Crime
  { movieId: 'movie-7',  genreId: 'genre-1' },
  { movieId: 'movie-7',  genreId: 'genre-5' },
  // John Wick 2: Action + Crime
  { movieId: 'movie-8',  genreId: 'genre-1' },
  { movieId: 'movie-8',  genreId: 'genre-5' },
  // John Wick 3: Action + Crime
  { movieId: 'movie-9',  genreId: 'genre-1' },
  { movieId: 'movie-9',  genreId: 'genre-5' },
  // Avengers: Action + Adventure
  { movieId: 'movie-10', genreId: 'genre-1' },
  { movieId: 'movie-10', genreId: 'genre-7' },
  // Iron Man: Action + Sci-Fi
  { movieId: 'movie-11', genreId: 'genre-1' },
  { movieId: 'movie-11', genreId: 'genre-2' },
  // Joker: Drama + Crime + Thriller
  { movieId: 'movie-12', genreId: 'genre-3' },
  { movieId: 'movie-12', genreId: 'genre-5' },
  { movieId: 'movie-12', genreId: 'genre-4' },
  // Parasite: Drama + Thriller
  { movieId: 'movie-13', genreId: 'genre-3' },
  { movieId: 'movie-13', genreId: 'genre-4' },
  // Whiplash: Drama
  { movieId: 'movie-14', genreId: 'genre-3' },
  // La La Land: Drama + Romance
  { movieId: 'movie-15', genreId: 'genre-3' },
  { movieId: 'movie-15', genreId: 'genre-6' },
  // Fight Club: Drama + Thriller
  { movieId: 'movie-16', genreId: 'genre-3' },
  { movieId: 'movie-16', genreId: 'genre-4' },
  // The Shawshank Redemption: Drama
  { movieId: 'movie-17', genreId: 'genre-3' },
  // The Godfather: Crime + Drama
  { movieId: 'movie-18', genreId: 'genre-5' },
  { movieId: 'movie-18', genreId: 'genre-3' },
  // Pulp Fiction: Crime + Drama
  { movieId: 'movie-19', genreId: 'genre-5' },
  { movieId: 'movie-19', genreId: 'genre-3' },
  // Goodfellas: Crime + Drama + Biography
  { movieId: 'movie-20', genreId: 'genre-5' },
  { movieId: 'movie-20', genreId: 'genre-3' },
  { movieId: 'movie-20', genreId: 'genre-10' },
];

/** (Movie)-[:PRODUCED_BY]->(Studio) */
const PRODUCED_BY = [
  { movieId: 'movie-1',  studioId: 'studio-1' }, // Inception → Warner Bros.
  { movieId: 'movie-2',  studioId: 'studio-2' }, // Interstellar → Paramount
  { movieId: 'movie-3',  studioId: 'studio-1' }, // The Dark Knight → Warner Bros.
  { movieId: 'movie-4',  studioId: 'studio-2' }, // Titanic → Paramount
  { movieId: 'movie-5',  studioId: 'studio-3' }, // Avatar → 20th Century
  { movieId: 'movie-6',  studioId: 'studio-1' }, // The Matrix → Warner Bros.
  { movieId: 'movie-7',  studioId: 'studio-4' }, // John Wick → Lionsgate
  { movieId: 'movie-8',  studioId: 'studio-4' }, // John Wick 2 → Lionsgate
  { movieId: 'movie-9',  studioId: 'studio-4' }, // John Wick 3 → Lionsgate
  { movieId: 'movie-10', studioId: 'studio-5' }, // Avengers → Marvel Studios
  { movieId: 'movie-11', studioId: 'studio-5' }, // Iron Man → Marvel Studios
  { movieId: 'movie-12', studioId: 'studio-1' }, // Joker → Warner Bros.
  { movieId: 'movie-13', studioId: 'studio-7' }, // Parasite → CJ Entertainment
  { movieId: 'movie-14', studioId: 'studio-6' }, // Whiplash → Sony Pictures
  { movieId: 'movie-15', studioId: 'studio-4' }, // La La Land → Lionsgate
  { movieId: 'movie-16', studioId: 'studio-3' }, // Fight Club → 20th Century
  { movieId: 'movie-17', studioId: 'studio-6' }, // Shawshank → Sony Pictures
  { movieId: 'movie-18', studioId: 'studio-2' }, // The Godfather → Paramount
  { movieId: 'movie-19', studioId: 'studio-8' }, // Pulp Fiction → Miramax
  { movieId: 'movie-20', studioId: 'studio-1' }, // Goodfellas → Warner Bros.
];

// ---------------------------------------------------------------------------
// Seed Functions
// ---------------------------------------------------------------------------

async function createConstraints() {
  const session = getSession('WRITE');
  console.log('Creating constraints...');
  try {
    const constraints = [
      `CREATE CONSTRAINT movie_id    IF NOT EXISTS FOR (m:Movie)    REQUIRE m.movieId    IS UNIQUE`,
      `CREATE CONSTRAINT actor_id    IF NOT EXISTS FOR (a:Actor)    REQUIRE a.actorId    IS UNIQUE`,
      `CREATE CONSTRAINT director_id IF NOT EXISTS FOR (d:Director) REQUIRE d.directorId IS UNIQUE`,
      `CREATE CONSTRAINT genre_id    IF NOT EXISTS FOR (g:Genre)    REQUIRE g.genreId    IS UNIQUE`,
      `CREATE CONSTRAINT studio_id   IF NOT EXISTS FOR (s:Studio)   REQUIRE s.studioId   IS UNIQUE`,
    ];
    for (const constraint of constraints) {
      await session.run(constraint);
    }
    console.log('✓ Constraints created');
  } finally {
    await session.close();
  }
}

async function seedNodes() {
  const session = getSession('WRITE');
  console.log('Seeding nodes...');
  try {
    // Movies
    await session.run(`UNWIND $movies AS m MERGE (n:Movie {movieId: m.movieId}) SET n = m`, { movies: MOVIES });
    console.log(`  ✓ ${MOVIES.length} movies`);

    // Actors
    await session.run(`UNWIND $actors AS a MERGE (n:Actor {actorId: a.actorId}) SET n = a`, { actors: ACTORS });
    console.log(`  ✓ ${ACTORS.length} actors`);

    // Directors
    await session.run(`UNWIND $dirs AS d MERGE (n:Director {directorId: d.directorId}) SET n = d`, { dirs: DIRECTORS });
    console.log(`  ✓ ${DIRECTORS.length} directors`);

    // Genres
    await session.run(`UNWIND $genres AS g MERGE (n:Genre {genreId: g.genreId}) SET n = g`, { genres: GENRES });
    console.log(`  ✓ ${GENRES.length} genres`);

    // Studios
    await session.run(`UNWIND $studios AS s MERGE (n:Studio {studioId: s.studioId}) SET n = s`, { studios: STUDIOS });
    console.log(`  ✓ ${STUDIOS.length} studios`);
  } finally {
    await session.close();
  }
}

async function seedRelationships() {
  const session = getSession('WRITE');
  console.log('Seeding relationships...');
  try {
    // ACTED_IN
    await session.run(
      `UNWIND $rels AS rel
       MATCH (a:Actor  {actorId:  rel.actorId})
       MATCH (m:Movie  {movieId:  rel.movieId})
       MERGE (a)-[:ACTED_IN]->(m)`,
      { rels: ACTED_IN }
    );
    console.log(`  ✓ ${ACTED_IN.length} ACTED_IN relationships`);

    // DIRECTED_BY
    await session.run(
      `UNWIND $rels AS rel
       MATCH (m:Movie    {movieId:    rel.movieId})
       MATCH (d:Director {directorId: rel.directorId})
       MERGE (m)-[:DIRECTED_BY]->(d)`,
      { rels: DIRECTED_BY }
    );
    console.log(`  ✓ ${DIRECTED_BY.length} DIRECTED_BY relationships`);

    // BELONGS_TO
    await session.run(
      `UNWIND $rels AS rel
       MATCH (m:Movie {movieId: rel.movieId})
       MATCH (g:Genre {genreId: rel.genreId})
       MERGE (m)-[:BELONGS_TO]->(g)`,
      { rels: BELONGS_TO }
    );
    console.log(`  ✓ ${BELONGS_TO.length} BELONGS_TO relationships`);

    // PRODUCED_BY
    await session.run(
      `UNWIND $rels AS rel
       MATCH (m:Movie  {movieId:  rel.movieId})
       MATCH (s:Studio {studioId: rel.studioId})
       MERGE (m)-[:PRODUCED_BY]->(s)`,
      { rels: PRODUCED_BY }
    );
    console.log(`  ✓ ${PRODUCED_BY.length} PRODUCED_BY relationships`);
  } finally {
    await session.close();
  }
}

async function verifySeed() {
  const session = getSession('READ');
  console.log('\nVerification:');
  try {
    const result = await session.run(`
      MATCH (n) 
      RETURN labels(n)[0] AS label, count(n) AS count
      ORDER BY label
    `);
    result.records.forEach((r) => {
      console.log(`  ${r.get('label')}: ${r.get('count').toNumber()} nodes`);
    });

    const relResult = await session.run(`
      MATCH ()-[r]->()
      RETURN type(r) AS type, count(r) AS count
      ORDER BY type
    `);
    relResult.records.forEach((r) => {
      console.log(`  ${r.get('type')}: ${r.get('count').toNumber()} relationships`);
    });
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log('🎬 Movie Knowledge Graph — Seed Script\n');

  initDriver();

  try {
    await createConstraints();
    await seedNodes();
    await seedRelationships();
    await verifySeed();
    console.log('\n✅ Seed completed successfully!\n');
  } catch (err) {
    console.error('\n❌ Seed failed:', err);
    process.exit(1);
  } finally {
    await closeDriver();
  }
}

main();
