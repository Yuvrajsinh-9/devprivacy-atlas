/** Error helpers and the JSON error handlers for the API. */
export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export const badRequest = msg => new HttpError(400, msg);
export const notFound = msg => new HttpError(404, msg);

/** Unknown /api route → JSON 404 (never the HTML page). */
export function apiNotFound(req, res) {
  res.status(404).json({ error: "not_found", message: `No API route ${req.method} ${req.originalUrl}` });
}

/** Last error handler: known HttpErrors keep their status; anything else is a 500 without internals. */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = err instanceof HttpError ? err.status : 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 400 ? "bad_request" : status === 404 ? "not_found" : "server_error", message: status === 500 ? "Something went wrong on the server." : err.message });
}
