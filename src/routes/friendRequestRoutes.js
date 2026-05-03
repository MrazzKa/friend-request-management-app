const express = require('express');
const router = express.Router();
const controller = require('../controllers/friendRequestController');
const {
  validateCreateOrUpdate,
  validateId,
  validateStatusUpdate
} = require('../validators/friendRequestValidator');

// Health endpoint
router.get('/health', controller.getHealth);

// Main Friend Requests endpoints
router.get('/api/friend-requests', controller.getAllFriendRequests);
router.get('/api/friend-requests/search', controller.searchFriendRequests);
router.get('/api/friend-requests/status/:status', controller.filterFriendRequestsByStatus);
router.get('/api/friend-requests/:id', validateId, controller.getFriendRequestById);

router.post('/api/friend-requests', validateCreateOrUpdate, controller.createFriendRequest);
router.put('/api/friend-requests/:id', validateId, validateCreateOrUpdate, controller.updateFriendRequest);
router.patch('/api/friend-requests/:id/status', validateId, validateStatusUpdate, controller.updateFriendRequestStatus);
router.delete('/api/friend-requests/:id', validateId, controller.deleteFriendRequest);

module.exports = router;
