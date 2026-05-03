const FriendRequest = require('../models/friendRequestModel');

const getHealth = (req, res) => {
  res.status(200).json({ status: 'OK', uptime: process.uptime() });
};

const getAllFriendRequests = async (req, res, next) => {
  try {
    const requests = await FriendRequest.getAll();
    res.status(200).json(requests);
  } catch (error) {
    next(error);
  }
};

const getFriendRequestById = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const request = await FriendRequest.getById(id);
    if (!request) {
      return res.status(404).json({ error: 'Friend request not found' });
    }
    res.status(200).json(request);
  } catch (error) {
    next(error);
  }
};

const createFriendRequest = async (req, res, next) => {
  try {
    const { requester_name, receiver_name, status, message } = req.body;
    const newRequest = await FriendRequest.create({
      requester_name,
      receiver_name,
      status: status || 'pending',
      message
    });
    res.status(201).json(newRequest);
  } catch (error) {
    next(error);
  }
};

const updateFriendRequest = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { requester_name, receiver_name, status, message } = req.body;
    
    // Check if exists first
    const existing = await FriendRequest.getById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Friend request not found' });
    }

    const updated = await FriendRequest.update(id, {
      requester_name,
      receiver_name,
      status: status || 'pending',
      message
    });
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

const updateFriendRequestStatus = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { status } = req.body;

    const existing = await FriendRequest.getById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Friend request not found' });
    }

    const updated = await FriendRequest.updateStatus(id, status);
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
};

const deleteFriendRequest = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const existing = await FriendRequest.getById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Friend request not found' });
    }

    const deleted = await FriendRequest.delete(id);
    res.status(200).json(deleted);
  } catch (error) {
    next(error);
  }
};

const filterFriendRequestsByStatus = async (req, res, next) => {
  try {
    const { status } = req.params;
    if (!['pending', 'accepted', 'rejected', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const filtered = await FriendRequest.filterByStatus(status);
    res.status(200).json(filtered);
  } catch (error) {
    next(error);
  }
};

const searchFriendRequests = async (req, res, next) => {
  try {
    const query = req.query.query || '';
    const results = await FriendRequest.search(query);
    res.status(200).json(results);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getHealth,
  getAllFriendRequests,
  getFriendRequestById,
  createFriendRequest,
  updateFriendRequest,
  updateFriendRequestStatus,
  deleteFriendRequest,
  filterFriendRequestsByStatus,
  searchFriendRequests
};
