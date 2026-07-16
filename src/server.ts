import 'dotenv/config';
import app from './app';
import { initDriver, verifyConnectivity, closeDriver } from './config/neo4j';

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

async function start() {
  // Connect to Neo4j before accepting HTTP traffic
  console.log('🔌 Connecting to Neo4j...');
  initDriver();

  try {
    await verifyConnectivity();
    console.log('✓ Neo4j connected');
  } catch (err) {
    console.error('❌ Could not connect to Neo4j:', err);
    console.error('Make sure Neo4j is running and your .env is configured correctly.');
    process.exit(1);
  }

  // Start HTTP server
  const server = app.listen(PORT, () => {
    console.log(`\n🎬 Movie Knowledge Graph API`);
    console.log(`   Server  : http://localhost:${PORT}`);
    console.log(`   Health  : http://localhost:${PORT}/health`);
    console.log(`   Movies  : http://localhost:${PORT}/movies`);
    console.log(`   Graph   : http://localhost:${PORT}/graph/most-connected-actor`);
    console.log('\nReady.\n');
  });

  // ---------------------------------------------------------------------------
  // Graceful shutdown
  // ---------------------------------------------------------------------------
  const shutdown = async (signal: string) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await closeDriver();
      console.log('Neo4j driver closed. Goodbye.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT',  () => shutdown('SIGINT'));
}

start();
