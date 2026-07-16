import neo4j, { Driver, Session } from 'neo4j-driver';

// -----------------------------------------------------------------------------
// Neo4j Singleton Driver
// -----------------------------------------------------------------------------
// We keep a single driver instance for the lifetime of the process.
// The driver manages an internal connection pool, so it should never be
// created per-request.
// -----------------------------------------------------------------------------

let driver: Driver;

/**
 * Initialize the Neo4j driver.
 * Call this once at application startup (server.ts).
 */
export function initDriver(): Driver {
  driver = neo4j.driver(
    process.env.NEO4J_URI!,
    neo4j.auth.basic(process.env.NEO4J_USER!, process.env.NEO4J_PASSWORD!),
    {
      // Local Neo4j Desktop instances do not use TLS — disabling
      // encryption prevents the "incompatible encryption settings" error.
      encrypted: false,
      logging: neo4j.logging.console('warn'),
    }
  );
  return driver;
}

/**
 * Return the existing driver instance.
 * Throws if initDriver() was not called first.
 */
export function getDriver(): Driver {
  if (!driver) {
    throw new Error('Neo4j driver has not been initialized. Call initDriver() first.');
  }
  return driver;
}

/**
 * Open a new session against the configured database.
 *
 * @param mode - 'READ' for read-only queries (faster, uses read replicas),
 *               'WRITE' for queries that modify the graph.
 */
export function getSession(mode: 'READ' | 'WRITE' = 'READ'): Session {
  return getDriver().session({
    database: process.env.NEO4J_DATABASE || 'neo4j',
    defaultAccessMode: mode === 'READ' ? neo4j.session.READ : neo4j.session.WRITE,
  });
}

/**
 * Close the driver gracefully.
 * Call this when the process is shutting down.
 */
export async function closeDriver(): Promise<void> {
  if (driver) {
    await driver.close();
  }
}

/**
 * Verify the driver can reach Neo4j.
 * Use this at startup to fail fast if the database is unreachable.
 */
export async function verifyConnectivity(): Promise<void> {
  await getDriver().verifyConnectivity();
}
