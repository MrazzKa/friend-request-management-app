const db = require('../db/pool');

const FriendRequest = {
  async getAll() {
    const res = await db.query('SELECT * FROM friend_requests ORDER BY created_at DESC');
    return res.rows;
  },

  async getById(id) {
    const res = await db.query('SELECT * FROM friend_requests WHERE id = $1', [id]);
    return res.rows[0];
  },

  async create({ requester_name, receiver_name, status, message }) {
    const reqStatus = status || 'pending';
    const res = await db.query(
      `INSERT INTO friend_requests (requester_name, receiver_name, status, message, created_at, updated_at)
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
       RETURNING *`,
      [requester_name, receiver_name, reqStatus, message || null]
    );
    return res.rows[0];
  },

  async update(id, { requester_name, receiver_name, status, message }) {
    const res = await db.query(
      `UPDATE friend_requests
       SET requester_name = $1, receiver_name = $2, status = $3, message = $4, updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING *`,
      [requester_name, receiver_name, status, message || null, id]
    );
    return res.rows[0];
  },

  async updateStatus(id, status) {
    const res = await db.query(
      `UPDATE friend_requests
       SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );
    return res.rows[0];
  },

  async delete(id) {
    const res = await db.query('DELETE FROM friend_requests WHERE id = $1 RETURNING *', [id]);
    return res.rows[0];
  },

  async filterByStatus(status) {
    const res = await db.query('SELECT * FROM friend_requests WHERE status = $1 ORDER BY created_at DESC', [status]);
    return res.rows;
  },

  async search(query) {
    const res = await db.query(
      `SELECT * FROM friend_requests
       WHERE requester_name ILIKE $1 OR receiver_name ILIKE $1
       ORDER BY created_at DESC`,
      [`%${query}%`]
    );
    return res.rows;
  }
};

module.exports = FriendRequest;
