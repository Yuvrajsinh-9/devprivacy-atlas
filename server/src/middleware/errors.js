/** Error helpers and the JSON error handlers for the API. */
export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export const badRequest = msg => new HttpError(400, msg);
export const notFound = msg => new HttpError(404, msg);

/** Unknown /api route → JSON 404 (never the HTML page). */
export function apiNotFound(req, res) {
  res.set("Cache-Control", "no-store");
  res.status(404).json({ error: "not_found", message: `No API route ${req.method} ${req.originalUrl}` });
}

/**
 * Last error handler. HttpErrors keep their status and message. Other errors that already
 * carry a 4xx status (e.g. Express rejecting a URL with broken %-encoding) keep the status
 * with a generic message. Anything else is a 500 without internals.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const given = Number(err && (err.status || err.statusCode));
  const status = err instanceof HttpError ? err.status : given >= 400 && given < 500 ? given : 500;
  if (status === 500) console.error(err);
  res.set("Cache-Control", "no-store"); // errors are never cached
  const message = err instanceof HttpError ? err.message : status === 500 ? "Something went wrong on the server." : "The request couldn't be understood.";
  res.status(status).json({ error: status === 404 ? "not_found" : status < 500 ? "bad_request" : "server_error", message });
}
