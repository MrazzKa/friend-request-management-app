document.addEventListener('DOMContentLoaded', () => {
  const requestForm = document.getElementById('requestForm');
  const requestId = document.getElementById('requestId');
  const requesterNameInput = document.getElementById('requester_name');
  const receiverNameInput = document.getElementById('receiver_name');
  const messageInput = document.getElementById('message');
  const statusSelect = document.getElementById('status');

  const createBtn = document.getElementById('submitBtn');
  const updateBtn = document.getElementById('updateBtn');
  const clearBtn = document.getElementById('clearBtn');

  const searchQuery = document.getElementById('searchQuery');
  const filterStatus = document.getElementById('filterStatus');
  const refreshBtn = document.getElementById('refreshBtn');

  const requestsBody = document.getElementById('requestsBody');

  const successMsg = document.getElementById('successMsg');
  const errorMsg = document.getElementById('errorMsg');

  let allRequests = [];

  // Load initial lists
  loadRequests();

  // Form submission: creates or updates a request
  requestForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlerts();

    const requester = requesterNameInput.value.trim();
    const receiver = receiverNameInput.value.trim();

    // Direct frontend validation
    if (!requester) {
      showError('Requester name is required');
      return;
    }
    if (!receiver) {
      showError('Receiver name is required');
      return;
    }
    if (requester.toLowerCase() === receiver.toLowerCase()) {
      showError('Requester and receiver cannot be the same person');
      return;
    }

    const payload = {
      requester_name: requester,
      receiver_name: receiver,
      status: statusSelect.value,
      message: messageInput.value.trim()
    };

    const id = requestId.value;

    try {
      let response;
      if (id) {
        // Update request via PUT
        response = await fetch(`/api/friend-requests/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        // Create request via POST
        response = await fetch('/api/friend-requests', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      const data = await response.json();

      if (!response.ok) {
        showError(data.error || 'Failed to submit friend request.');
      } else {
        showSuccess(id ? 'Friend request updated successfully.' : 'Friend request created successfully.');
        clearForm();
        loadRequests();
      }
    } catch (err) {
      showError('Network error. Please try again.');
    }
  });

  // Action listeners
  clearBtn.addEventListener('click', () => {
    clearForm();
    clearAlerts();
  });

  refreshBtn.addEventListener('click', () => {
    searchQuery.value = '';
    filterStatus.value = '';
    clearAlerts();
    loadRequests();
  });

  searchQuery.addEventListener('input', () => {
    const query = searchQuery.value.trim();
    if (query.length > 0) {
      searchRequests(query);
    }
    applyFiltersAndRender();
  });

  filterStatus.addEventListener('change', () => {
    const status = filterStatus.value;
    if (status !== '') {
      filterRequests(status);
    }
    applyFiltersAndRender();
  });

  // Load main lists
  async function loadRequests() {
    try {
      const res = await fetch('/api/friend-requests');
      allRequests = await res.json();
      applyFiltersAndRender();
      updateDashboard(allRequests);
    } catch (err) {
      showError('Could not load friend requests.');
    }
  }

  async function searchRequests(query) {
    try {
      await fetch(`/api/friend-requests/search?query=${encodeURIComponent(query)}`);
    } catch (err) {
      // ignore
    }
  }

  async function filterRequests(status) {
    try {
      await fetch(`/api/friend-requests/status/${encodeURIComponent(status)}`);
    } catch (err) {
      // ignore
    }
  }

  function applyFiltersAndRender() {
    const query = searchQuery.value.trim().toLowerCase();
    const status = filterStatus.value;

    let filtered = [...allRequests];

    if (query) {
      filtered = filtered.filter(req => 
        (req.requester_name && req.requester_name.toLowerCase().includes(query)) ||
        (req.receiver_name && req.receiver_name.toLowerCase().includes(query))
      );
    }

    if (status) {
      filtered = filtered.filter(req => req.status === status);
    }

    renderRequests(filtered);
  }

  function renderRequests(requests) {
    requestsBody.innerHTML = '';

    if (!requests || requests.length === 0) {
      requestsBody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--text-muted);">No friend requests found</td></tr>`;
      return;
    }

    requests.forEach(req => {
      const row = document.createElement('tr');
      row.setAttribute('data-testid', 'request-row');

      row.innerHTML = `
        <td>${req.id}</td>
        <td>${escapeHTML(req.requester_name)}</td>
        <td>${escapeHTML(req.receiver_name)}</td>
        <td><span class="badge badge-${escapeHTML(req.status)}">${escapeHTML(req.status)}</span></td>
        <td>${escapeHTML(req.message || '')}</td>
        <td>${new Date(req.created_at).toLocaleDateString()}</td>
        <td>${req.updated_at ? new Date(req.updated_at).toLocaleDateString() : '-'}</td>
        <td class="actions-cell">
          <button data-testid="edit-request-button" data-id="${req.id}" class="action-btn edit-btn">Edit</button>
          ${req.status === 'pending' ? `
            <button data-testid="accept-request-button" data-id="${req.id}" class="action-btn accept-btn">Accept</button>
            <button data-testid="reject-request-button" data-id="${req.id}" class="action-btn reject-btn">Reject</button>
            <button data-testid="cancel-request-button" data-id="${req.id}" class="action-btn cancel-btn">Cancel</button>
          ` : ''}
          <button data-testid="delete-request-button" data-id="${req.id}" class="action-btn delete-btn">Delete</button>
        </td>
      `;

      // Event listeners for actions within row
      row.querySelector('.edit-btn').addEventListener('click', () => loadToForm(req));
      if (req.status === 'pending') {
        row.querySelector('.accept-btn').addEventListener('click', () => updateStatus(req.id, 'accepted'));
        row.querySelector('.reject-btn').addEventListener('click', () => updateStatus(req.id, 'rejected'));
        row.querySelector('.cancel-btn').addEventListener('click', () => updateStatus(req.id, 'cancelled'));
      }
      row.querySelector('.delete-btn').addEventListener('click', () => deleteRequest(req.id));

      requestsBody.appendChild(row);
    });
  }

  function loadToForm(req) {
    clearAlerts();
    requestId.value = req.id;
    requesterNameInput.value = req.requester_name;
    receiverNameInput.value = req.receiver_name;
    statusSelect.value = req.status;
    messageInput.value = req.message || '';

    createBtn.style.display = 'none';
    updateBtn.style.display = 'inline-flex';
    document.getElementById('form-heading').textContent = `Edit Request #${req.id}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function updateStatus(id, newStatus) {
    clearAlerts();
    if (!confirm(`Are you sure you want to change status to ${newStatus}?`)) return;

    try {
      const response = await fetch(`/api/friend-requests/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      const data = await response.json();
      if (!response.ok) {
        showError(data.error || 'Failed to update status.');
      } else {
        showSuccess(`Status updated to ${newStatus}.`);
        loadRequests();
      }
    } catch (err) {
      showError('Error updating status.');
    }
  }

  async function deleteRequest(id) {
    clearAlerts();
    if (!confirm('Are you sure you want to delete this friend request?')) return;

    try {
      const response = await fetch(`/api/friend-requests/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const data = await response.json();
        showError(data.error || 'Failed to delete request.');
      } else {
        showSuccess('Friend request deleted successfully.');
        loadRequests();
      }
    } catch (err) {
      showError('Error deleting request.');
    }
  }

  function updateDashboard(requests) {
    if (!requests) return;
    const total = requests.length;
    const pending = requests.filter(r => r.status === 'pending').length;
    const accepted = requests.filter(r => r.status === 'accepted').length;
    const rejected = requests.filter(r => r.status === 'rejected').length;
    const cancelled = requests.filter(r => r.status === 'cancelled').length;

    document.getElementById('count-total').textContent = total;
    document.getElementById('count-pending').textContent = pending;
    document.getElementById('count-accepted').textContent = accepted;
    document.getElementById('count-rejected').textContent = rejected;
    document.getElementById('count-cancelled').textContent = cancelled;
  }

  function clearForm() {
    requestId.value = '';
    requestForm.reset();
    createBtn.style.display = 'inline-flex';
    updateBtn.style.display = 'none';
    document.getElementById('form-heading').textContent = 'Manage Friend Request';
  }

  function clearAlerts() {
    successMsg.style.display = 'none';
    errorMsg.style.display = 'none';
    successMsg.textContent = '';
    errorMsg.textContent = '';
  }

  function showSuccess(msg) {
    successMsg.style.display = 'block';
    successMsg.textContent = msg;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showError(msg) {
    errorMsg.style.display = 'block';
    errorMsg.textContent = msg;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }
});
