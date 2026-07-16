import { Response } from 'express';

// -----------------------------------------------------------------------------
// HTTP Response Helpers
// -----------------------------------------------------------------------------
// Centralise response shaping so every endpoint returns the same JSON envelope:
//
//   Success: { "success": true,  "data": <payload> }
//   Error:   { "success": false, "error": "<message>" }
// -----------------------------------------------------------------------------

/**
 * Send a successful JSON response.
 *
 * @param res        - Express Response object
 * @param data       - Payload to return (any serialisable value)
 * @param statusCode - HTTP status (default 200)
 */
export function sendSuccess<T>(res: Response, data: T, statusCode = 200): Response {
  return res.status(statusCode).json({ success: true, data });
}

/**
 * Send an error JSON response.
 *
 * @param res        - Express Response object
 * @param message    - Human-readable error description
 * @param statusCode - HTTP status (default 500)
 */
export function sendError(res: Response, message: string, statusCode = 500): Response {
  return res.status(statusCode).json({ success: false, error: message });
}

/**
 * Convenience wrapper for 404 Not Found responses.
 *
 * @param res      - Express Response object
 * @param resource - Name of the resource that was not found (e.g. "Movie")
 */
export function sendNotFound(res: Response, resource = 'Resource'): Response {
  return res.status(404).json({ success: false, error: `${resource} not found` });
}
