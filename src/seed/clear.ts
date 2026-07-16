import 'dotenv/config';
import { initDriver, getSession, closeDriver } from '../config/neo4j';

// =============================================================================
// Clear Script
// =============================================================================
// Run: pnpm clear
//
// This script completely wipes the database:
//   - Deletes all nodes
//   - Deletes all relationships
// =============================================================================

async function clearDatabase() {
  // Initialize driver using your existing config setup
  initDriver();
  const session = getSession('WRITE');
  
  console.log('🧹 Clearing Neo4j Database...');
  
  try {
    // The Cypher query to detach and delete everything
    const result = await session.run('MATCH (n) DETACH DELETE n');
    
    console.log('✅ Database cleared successfully!');
    console.log(`   Deleted ${result.summary.counters.updates().nodesDeleted} nodes.`);
    console.log(`   Deleted ${result.summary.counters.updates().relationshipsDeleted} relationships.`);
    
  } catch (error) {
    console.error('❌ Failed to clear database:', error);
  } finally {
    // Clean up connections
    await session.close();
    await closeDriver();
  }
}

// Execute the script
clearDatabase();
