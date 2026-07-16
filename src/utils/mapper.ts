import { Integer, Node, Relationship, isInt } from 'neo4j-driver';

// -----------------------------------------------------------------------------
// Neo4j Type Mapper
// -----------------------------------------------------------------------------
// Neo4j returns its own JavaScript objects that are not plain JSON-serializable:
//   - Integer  → wraps 64-bit integers (toNumber() converts to JS number)
//   - Node     → has .labels and .properties
//   - Relationship → has .type and .properties
//
// toNative() recursively converts any Neo4j value into a plain JS object
// that Express can safely JSON.stringify().
// -----------------------------------------------------------------------------

/**
 * Recursively convert a Neo4j value into a plain JavaScript value.
 *
 * Handles:
 *  - neo4j.Integer  → number
 *  - neo4j.Node     → properties object (labels are stripped for simplicity)
 *  - neo4j.Relationship → { type, ...properties }
 *  - Arrays         → mapped recursively
 *  - Plain objects  → each value mapped recursively
 *  - Primitives     → returned as-is
 */
export function toNative(value: unknown): unknown {
  if (value === null || value === undefined) {
    return value;
  }

  // Neo4j Integer (64-bit) → JS number
  if (isInt(value as Integer)) {
    return (value as Integer).toNumber();
  }

  // Neo4j Node → plain properties object
  if (value instanceof Node) {
    return toNativeObject((value as Node).properties as Record<string, unknown>);
  }

  // Neo4j Relationship → { type, ...properties }
  if (value instanceof Relationship) {
    return {
      type: (value as Relationship).type,
      ...toNativeObject((value as Relationship).properties as Record<string, unknown>),
    };
  }

  // Array → recurse over elements
  if (Array.isArray(value)) {
    return value.map(toNative);
  }

  // Plain object → recurse over values
  if (typeof value === 'object') {
    return toNativeObject(value as Record<string, unknown>);
  }

  // Primitives: string, number, boolean
  return value;
}

/**
 * Convert all values in a plain object using toNative().
 */
function toNativeObject(obj: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(obj).map(([key, val]) => [key, toNative(val)])
  );
}
