const FIELD_LABELS = { mobile: 'mobile number', email: 'email address' };

// One place that turns errors into JSON responses.
// Express 5 sends errors from async routes here automatically.
export function errorHandler(err, req, res, next) {
  if (err.name === 'ValidationError') {
    // One message per field, so the form can show each next to its input
    const errors = Object.fromEntries(Object.entries(err.errors).map(([field, e]) => [field, e.message]));
    return res.status(400).json({ message: 'Please correct the highlighted fields', errors });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid value or id' });
  }
  if (err.code === 11000) {
    // The error says which unique field clashed, e.g. { mobile: 1 }
    const field = Object.keys(err.keyPattern ?? {})[0];
    const label = FIELD_LABELS[field] ?? 'details';
    return res.status(409).json({
      message: `A lead with this ${label} already exists`,
      errors: field ? { [field]: `This ${label} is already in use` } : undefined,
    });
  }
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ message: 'Invalid request' });
  }
  console.error(err);
  res.status(500).json({ message: 'Something went wrong' });
}
