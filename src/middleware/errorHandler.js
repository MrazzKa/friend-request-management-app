const errorHandler = (err, req, res, next) => {
  console.error(err.stack || err.message);
  
  // Handling unique constraint or db errors gracefully
  if (err.code === '23514') {
    return res.status(400).json({ error: 'Validation constraint violated: names cannot be equal or status is invalid.' });
  }

  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message || 'Something went wrong'
  });
};

module.exports = errorHandler;
