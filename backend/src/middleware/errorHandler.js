export function notFound(req, res) {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found.` });
}

export function errorHandler(err, req, res, _next) {
  console.error('[Error]', err.message);
  const status = err.status ?? 500;
  res.status(status).json({ error: err.message ?? 'Internal server error.' });
}
