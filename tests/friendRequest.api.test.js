const request = require('supertest');
const app = require('../src/app');
const FriendRequest = require('../src/models/friendRequestModel');

jest.mock('../src/models/friendRequestModel');

describe('Friend Request API Tests', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // 1. Health check
  test('GET /health returns 200 and OK status', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('OK');
  });

  // 2. Create valid friend request
  test('POST /api/friend-requests creates a valid request', async () => {
    const fakeRequest = {
      id: 1,
      requester_name: 'Timur Kamarayev',
      receiver_name: 'John Doe',
      status: 'pending',
      message: 'Hello!',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    FriendRequest.create.mockResolvedValue(fakeRequest);

    const res = await request(app)
      .post('/api/friend-requests')
      .send({
        requester_name: 'Timur Kamarayev',
        receiver_name: 'John Doe',
        status: 'pending',
        message: 'Hello!'
      });

    expect(res.status).toBe(201);
    expect(res.body.requester_name).toBe('Timur Kamarayev');
  });

  // 3. Create invalid request with missing requester_name
  test('POST /api/friend-requests returns 400 when requester_name is missing', async () => {
    const res = await request(app)
      .post('/api/friend-requests')
      .send({
        receiver_name: 'John Doe',
        status: 'pending'
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Requester name is required');
  });

  // 4. Create invalid request with missing receiver_name
  test('POST /api/friend-requests returns 400 when receiver_name is missing', async () => {
    const res = await request(app)
      .post('/api/friend-requests')
      .send({
        requester_name: 'Timur Kamarayev',
        status: 'pending'
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Receiver name is required');
  });

  // 5. Create invalid request with same requester and receiver names
  test('POST /api/friend-requests returns 400 when requester and receiver are the same person', async () => {
    const res = await request(app)
      .post('/api/friend-requests')
      .send({
        requester_name: 'Timur Kamarayev',
        receiver_name: 'Timur Kamarayev',
        status: 'pending'
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Requester and receiver cannot be the same person');
  });

  // 6. Create request with invalid status
  test('POST /api/friend-requests returns 400 when status is invalid', async () => {
    const res = await request(app)
      .post('/api/friend-requests')
      .send({
        requester_name: 'Timur Kamarayev',
        receiver_name: 'John Doe',
        status: 'invalid_status'
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Invalid status');
  });

  // 7. Get all friend requests
  test('GET /api/friend-requests returns all requests', async () => {
    const fakeRequests = [
      { id: 1, requester_name: 'A', receiver_name: 'B', status: 'pending' }
    ];
    FriendRequest.getAll.mockResolvedValue(fakeRequests);

    const res = await request(app).get('/api/friend-requests');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
  });

  // 8. Get friend request by valid ID
  test('GET /api/friend-requests/:id returns single friend request', async () => {
    const fakeRequest = { id: 2, requester_name: 'Alice', receiver_name: 'Bob', status: 'accepted' };
    FriendRequest.getById.mockResolvedValue(fakeRequest);

    const res = await request(app).get('/api/friend-requests/2');

    expect(res.status).toBe(200);
    expect(res.body.requester_name).toBe('Alice');
  });

  // 9. Get request by valid ID returns 404 when not found
  test('GET /api/friend-requests/:id returns 404 when request is not found', async () => {
    FriendRequest.getById.mockResolvedValue(null);

    const res = await request(app).get('/api/friend-requests/99');

    expect(res.status).toBe(404);
    expect(res.body.error).toContain('not found');
  });

  // 10. Update friend request successfully
  test('PUT /api/friend-requests/:id updates request successfully', async () => {
    const fakeRequest = { id: 3, requester_name: 'Alice', receiver_name: 'Charlie', status: 'pending' };
    FriendRequest.getById.mockResolvedValue(fakeRequest);
    FriendRequest.update.mockResolvedValue({
      id: 3,
      requester_name: 'Alice',
      receiver_name: 'David',
      status: 'pending',
      message: 'Updated message'
    });

    const res = await request(app)
      .put('/api/friend-requests/3')
      .send({
        requester_name: 'Alice',
        receiver_name: 'David',
        status: 'pending',
        message: 'Updated message'
      });

    expect(res.status).toBe(200);
    expect(res.body.receiver_name).toBe('David');
  });

  // 11. Update friend request returns 404 when not found
  test('PUT /api/friend-requests/:id returns 404 when not found', async () => {
    FriendRequest.getById.mockResolvedValue(null);

    const res = await request(app)
      .put('/api/friend-requests/99')
      .send({
        requester_name: 'Alice',
        receiver_name: 'Charlie',
        status: 'accepted'
      });

    expect(res.status).toBe(404);
  });

  // 12. Patch friend request status successfully
  test('PATCH /api/friend-requests/:id/status successfully updates status', async () => {
    const fakeRequest = { id: 4, requester_name: 'Alice', receiver_name: 'Bob', status: 'pending' };
    FriendRequest.getById.mockResolvedValue(fakeRequest);
    FriendRequest.updateStatus.mockResolvedValue({
      id: 4,
      requester_name: 'Alice',
      receiver_name: 'Bob',
      status: 'accepted'
    });

    const res = await request(app)
      .patch('/api/friend-requests/4/status')
      .send({ status: 'accepted' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('accepted');
  });

  // 13. Patch status returns 400 for invalid status
  test('PATCH /api/friend-requests/:id/status returns 400 for invalid status', async () => {
    const res = await request(app)
      .patch('/api/friend-requests/4/status')
      .send({ status: 'not-a-valid-status' });

    expect(res.status).toBe(400);
  });

  // 14. Delete request successfully
  test('DELETE /api/friend-requests/:id successfully deletes a request', async () => {
    const fakeRequest = { id: 5, requester_name: 'Jane', receiver_name: 'Mark', status: 'pending' };
    FriendRequest.getById.mockResolvedValue(fakeRequest);
    FriendRequest.delete.mockResolvedValue(fakeRequest);

    const res = await request(app).delete('/api/friend-requests/5');

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(5);
  });

  // 15. Delete request returns 404 when not found
  test('DELETE /api/friend-requests/:id returns 404 when request is not found', async () => {
    FriendRequest.getById.mockResolvedValue(null);

    const res = await request(app).delete('/api/friend-requests/99');

    expect(res.status).toBe(404);
  });

  // 16. Filter by status
  test('GET /api/friend-requests/status/:status returns filtered requests', async () => {
    const fakeFiltered = [
      { id: 10, requester_name: 'X', receiver_name: 'Y', status: 'accepted' }
    ];
    FriendRequest.filterByStatus.mockResolvedValue(fakeFiltered);

    const res = await request(app).get('/api/friend-requests/status/accepted');

    expect(res.status).toBe(200);
    expect(res.body[0].status).toBe('accepted');
  });

  // 17. Search endpoint
  test('GET /api/friend-requests/search?query=val returns search results', async () => {
    const fakeResults = [
      { id: 12, requester_name: 'Timur Kamarayev', receiver_name: 'Z', status: 'pending' }
    ];
    FriendRequest.search.mockResolvedValue(fakeResults);

    const res = await request(app).get('/api/friend-requests/search?query=Timur');

    expect(res.status).toBe(200);
    expect(res.body[0].requester_name).toBe('Timur Kamarayev');
  });

  // 18. Invalid ID format handling
  test('GET /api/friend-requests/abc returns 400 for invalid ID format', async () => {
    const res = await request(app).get('/api/friend-requests/abc');
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('positive integer');
  });
});
