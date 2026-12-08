// One place that turns errors into JSON responses.
// Express 5 sends errors from async routes here automatically.
export function errorHandler(err, req, res, next) {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ message: err.message });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: 'A record with these details already exists' });
  }
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ message: 'Invalid request' });
  }
  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
}
