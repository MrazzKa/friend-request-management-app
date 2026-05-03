const validateCreateOrUpdate = (req, res, next) => {
  const { requester_name, receiver_name, status, message } = req.body;

  if (!requester_name || requester_name.trim() === '') {
    return res.status(400).json({ error: 'Requester name is required' });
  }

  if (!receiver_name || receiver_name.trim() === '') {
    return res.status(400).json({ error: 'Receiver name is required' });
  }

  if (requester_name.trim().toLowerCase() === receiver_name.trim().toLowerCase()) {
    return res.status(400).json({ error: 'Requester and receiver cannot be the same person' });
  }

  if (status && !['pending', 'accepted', 'rejected', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  next();
};

const validateId = (req, res, next) => {
  const { id } = req.params;
  const parsedId = parseInt(id, 10);

  if (isNaN(parsedId) || parsedId <= 0) {
    return res.status(400).json({ error: 'ID must be a valid positive integer' });
  }

  next();
};

const validateStatusUpdate = (req, res, next) => {
  const { status } = req.body;

  if (!status || !['pending', 'accepted', 'rejected', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  next();
};

module.exports = {
  validateCreateOrUpdate,
  validateId,
  validateStatusUpdate
};
