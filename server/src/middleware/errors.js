export function notFound(req, res) {
  res.status(404).json({ error: 'The requested endpoint was not found.' });
}

export function errorHandler(error, req, res, next) {
  console.error(error);
  if (res.headersSent) return next(error);
  if (error.code === '23505') {
    return res.status(409).json({ error: 'You already have a reading for this time slot on this date.' });
  }
  if (error.code === '23514' || error.code === '22P02') {
    return res.status(400).json({ error: 'The submitted reading is not valid.' });
  }
  res.status(error.status || 500).json({
    error: error.status ? error.message : 'Something went wrong. Please try again.'
  });
}
