describe('Friend Request Management E2E Tests', () => {

  beforeEach(() => {
    // Suppress confirmation popups automatically
    cy.on('window:confirm', () => true);

    // Mock the backend requests completely for fast and stable E2E testing
    cy.intercept('GET', '/api/friend-requests', {
      statusCode: 200,
      body: [
        {
          id: 1,
          requester_name: 'Alice Smith',
          receiver_name: 'Bob Johnson',
          status: 'pending',
          message: 'Hi there!',
          created_at: new Date().toISOString()
        },
        {
          id: 2,
          requester_name: 'Charlie Brown',
          receiver_name: 'David Wilson',
          status: 'accepted',
          message: 'Hey!',
          created_at: new Date().toISOString()
        }
      ]
    }).as('getRequests');

    cy.intercept('POST', '/api/friend-requests', {
      statusCode: 201,
      body: {
        id: 3,
        requester_name: 'Timur Kamarayev',
        receiver_name: 'John Doe',
        status: 'pending',
        message: 'Hello'
      }
    }).as('createRequest');

    cy.intercept('PUT', '/api/friend-requests/*', {
      statusCode: 200,
      body: {
        id: 1,
        requester_name: 'Alice Smith Updated',
        receiver_name: 'Bob Johnson',
        status: 'pending',
        message: 'Updated text'
      }
    }).as('updateRequest');

    cy.intercept('PATCH', '/api/friend-requests/*/status', {
      statusCode: 200,
      body: {
        id: 1,
        status: 'accepted'
      }
    }).as('patchStatus');

    cy.intercept('DELETE', '/api/friend-requests/*', {
      statusCode: 200,
      body: {
        id: 1,
        status: 'deleted'
      }
    }).as('deleteRequest');

    cy.intercept('GET', '/api/friend-requests/search?query=*', {
      statusCode: 200,
      body: [
        {
          id: 1,
          requester_name: 'Alice Smith',
          receiver_name: 'Bob Johnson',
          status: 'pending'
        }
      ]
    }).as('searchRequests');

    cy.intercept('GET', '/api/friend-requests/status/pending', {
      statusCode: 200,
      body: [
        {
          id: 1,
          requester_name: 'Alice Smith',
          receiver_name: 'Bob Johnson',
          status: 'pending'
        }
      ]
    }).as('filterPending');

    cy.visit('/');
  });

  // 1. Main page loads successfully
  it('loads the application successfully', () => {
    cy.get('[data-testid="app-title"]').should('be.visible');
    cy.get('[data-testid="app-title"]').should('contain.text', 'Friend Request Management');
  });

  // 2. Main title is visible
  it('displays main title of page', () => {
    cy.get('[data-testid="app-title"]').should('be.visible');
  });

  // 3. Create form is visible
  it('shows create/update request form', () => {
    cy.get('[data-testid="request-form"]').should('be.visible');
    cy.get('[data-testid="requester-name-input"]').should('be.visible');
    cy.get('[data-testid="receiver-name-input"]').should('be.visible');
    cy.get('[data-testid="status-select"]').should('be.visible');
    cy.get('[data-testid="message-input"]').should('be.visible');
  });

  // 4. User can fill name and message fields
  it('allows user to enter fields', () => {
    cy.get('[data-testid="requester-name-input"]').type('Timur');
    cy.get('[data-testid="receiver-name-input"]').type('John');
    cy.get('[data-testid="message-input"]').type('Hello there!');
    cy.get('[data-testid="status-select"]').select('pending');
  });

  // 5. User can submit creating a friend request
  it('creates friend request successfully', () => {
    cy.get('[data-testid="requester-name-input"]').type('Timur Kamarayev');
    cy.get('[data-testid="receiver-name-input"]').type('John Doe');
    cy.get('[data-testid="message-input"]').type('Let us connect');
    cy.get('[data-testid="create-request-button"]').click();

    cy.wait('@createRequest');
    cy.get('[data-testid="success-message"]').should('be.visible');
    cy.get('[data-testid="success-message"]').should('contain.text', 'created successfully');
  });

  // 6. User can see error if required field is empty (client-side validation check)
  it('shows client side validation error if requester name is empty', () => {
    cy.get('[data-testid="receiver-name-input"]').type('John Doe');
    cy.get('[data-testid="create-request-button"]').click();

    cy.get('[data-testid="error-message"]').should('be.visible');
    cy.get('[data-testid="error-message"]').should('contain.text', 'Requester name is required');
  });

  // 7. Shows server-side error if backend fails
  it('shows error if backend returns bad request', () => {
    cy.intercept('POST', '/api/friend-requests', {
      statusCode: 400,
      body: { error: 'Database constraint failed' }
    }).as('createFailServer');

    cy.get('[data-testid="requester-name-input"]').type('Timur');
    cy.get('[data-testid="receiver-name-input"]').type('John');
    cy.get('[data-testid="create-request-button"]').click();

    cy.wait('@createFailServer');
    cy.get('[data-testid="error-message"]').should('be.visible');
    cy.get('[data-testid="error-message"]').should('contain.text', 'Database constraint failed');
  });

  // 8. Created list is displayed correctly in the DOM
  it('displays friend requests list correctly', () => {
    cy.wait('@getRequests');
    cy.get('[data-testid="requests-list"]').should('be.visible');
    cy.get('[data-testid="request-row"]').should('have.length', 2);
  });

  // 9. Search friend requests
  it('searches friend requests correctly', () => {
    cy.get('[data-testid="search-input"]').type('Alice');
    cy.wait('@searchRequests');
    cy.get('[data-testid="request-row"]').should('have.length', 1);
  });

  // 10. Filter requests by status
  it('filters requests by pending status', () => {
    cy.get('[data-testid="status-filter-select"]').select('pending');
    cy.wait('@filterPending');
    cy.get('[data-testid="request-row"]').should('have.length', 1);
  });

  // 11. Edit request loads values into input form
  it('loads data to form for editing', () => {
    cy.wait('@getRequests');
    cy.get('[data-testid="edit-request-button"]').first().click();

    cy.get('[data-testid="requester-name-input"]').should('have.value', 'Alice Smith');
    cy.get('[data-testid="receiver-name-input"]').should('have.value', 'Bob Johnson');
    cy.get('[data-testid="update-request-button"]').should('be.visible');
  });

  // 12. Update friend request status to accepted
  it('accepts request status correctly', () => {
    cy.wait('@getRequests');
    cy.get('[data-testid="accept-request-button"]').first().click();

    cy.wait('@patchStatus');
    cy.get('[data-testid="success-message"]').should('be.visible');
    cy.get('[data-testid="success-message"]').should('contain.text', 'accepted');
  });

  // 13. Cancel request
  it('cancels request status correctly', () => {
    cy.intercept('PATCH', '/api/friend-requests/*/status', {
      statusCode: 200,
      body: { status: 'cancelled' }
    }).as('patchCancel');

    cy.wait('@getRequests');
    cy.get('[data-testid="cancel-request-button"]').first().click();

    cy.wait('@patchCancel');
    cy.get('[data-testid="success-message"]').should('be.visible');
    cy.get('[data-testid="success-message"]').should('contain.text', 'cancelled');
  });

  // 14. Delete friend request
  it('deletes friend request completely', () => {
    cy.wait('@getRequests');
    cy.get('[data-testid="delete-request-button"]').first().click();

    cy.wait('@deleteRequest');
    cy.get('[data-testid="success-message"]').should('be.visible');
    cy.get('[data-testid="success-message"]').should('contain.text', 'deleted successfully');
  });

  // 15. User can refresh friend requests list
  it('clears filters and refreshes the list', () => {
    cy.get('[data-testid="search-input"]').type('Timur');
    cy.get('[data-testid="status-filter-select"]').select('pending');

    cy.get('[data-testid="refresh-button"]').click();
    cy.get('[data-testid="search-input"]').should('have.value', '');
    cy.get('[data-testid="status-filter-select"]').should('have.value', '');
  });

});
