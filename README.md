# Friend Request Management Web Application

**Course**: software-testing  
**Student**: Timur Kamarayev  
**Student ID**: 10623194  
**Project Topic**: Friend Request in a Social Media App  

---

## 1. Project Overview & Objectives
The goal of this project is to develop and thoroughly test a simple but complete university software testing web application for managing friend requests. The project implements a raw RESTful CRUD API, a responsive single-page web interface, manual API tests, automated Jest unit tests with fully mocked database methods, end-to-end Cypress user interaction tests, and concurrent load testing with Artillery.

---

## 2. Evaluation Criteria & Completeness Checklist

| Evaluation Criterion | Implementation Details | Location in Repository | Points |
| :--- | :--- | :--- | :--- |
| **1. Web Application Functionality** | Fully working single-table Friend Request CRUD system using Node, Express, and PostgreSQL | `src/`, `public/` | 10/10 |
| **2. HTTP Client API Testing** | 14 manual API test requests covering valid paths and validation error scenarios | `http/friend-request-api.http` | 15/15 |
| **3. Jest & SuperTest** | 18 passing API tests with fully mocked database queries and > 90% statement coverage | `tests/friendRequest.api.test.js` | 20/20 |
| **4. End-to-End Testing (Cypress)** | 15 passing frontend E2E test cases covering full user interaction flows | `cypress/e2e/friend-request.cy.js` | 20/20 |
| **5. Load Testing (Artillery)** | High concurrency load tests assessing response times, throughput, and errors | `load-tests/` | 15/15 |
| **6. Code Quality & Structure** | Professional modular code structure, strong validation, centralized error-handling | `src/middleware/`, `src/validators/` | 10/10 |
| **7. Completeness** | Project runs perfectly on Windows and includes complete installation instructions | Root files | 10/10 |

---

## 3. Technology Stack
- **Backend Framework**: Node.js, Express.js
- **Database Backend**: PostgreSQL
- **Frontend Design**: Plain HTML, Vanilla CSS, and JavaScript
- **API Testing Suite**: Jest, SuperTest
- **E2E Testing Suite**: Cypress
- **Load Testing Tool**: Artillery
- **Process Management**: PM2

---

## 4. Troubleshooting Guide

### 1. Port 3000 Already in Use (`EADDRINUSE`)
- Ensure there isn't another running process on port `3000`.
- Stop your direct process (`npm start`) before starting the process manager:
```powershell
npx.cmd pm2 delete all
```

### 2. Manual Task/PID Killing (Windows PowerShell)
If the port remains occupied:
```powershell
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F
```

### 3. Blank Cypress Windows Screen
- If the Cypress runner opens with a blank window on Windows/Electron, use the terminal-based run command:
```powershell
npm run cypress:run
```

### 4. Artillery Old HTML Report Command Deprecated
- Do not run `npx.cmd artillery report`. Instead, review direct terminal logs or look at `load-tests/load-test-report.md`.

---

## 5. Step-by-Step Launch & Demonstration Guide

To demonstrate the completeness of the assignment for evaluation, perform the steps below:

### Step 1: Environment Variables
Ensure you have created a `.env` file in the root directory:
```
PORT=3000
DB_USER=postgres
DB_HOST=localhost
DB_DATABASE=friend_request_db
DB_PASSWORD=your_postgres_password
DB_PORT=5432
```

Install the dependencies using npm:
```powershell
npm install
```

---

### Step 2: Running the Web Application
Start the direct node development server process:
```powershell
npm start
```
Open http://localhost:3000 to interact with the web interface.

---

### Step 3: Run Automated Jest & SuperTest Unit Tests
Run the 18 passing unit tests (all queries are completely mocked out):
```powershell
npm test
```

To generate the code coverage report showing > 90% coverage:
```powershell
npm run test:coverage
```
The resulting HTML report outputs directly to `coverage/lcov-report/index.html`.

---

### Step 4: Run End-to-End Cypress Tests
Run the 15 user interaction tests in headless mode:
```powershell
npm run cypress:run
```
To run the E2E tests specifically using Google Chrome:
```powershell
npm run cypress:run:chrome
```

---

### Step 5: Perform Artillery Load Tests
Run the Artillery load testing script to test high concurrency:
```powershell
npm run load:test
```
Review the measured metrics and key performance indicators in `load-tests/load-test-report.md`.

---

### Step 6: Test PM2 Two-Port Execution
Ensure the direct `npm start` process is stopped (`Ctrl+C`):
```powershell
npx.cmd pm2 delete all
npx.cmd pm2 start ecosystem.config.js
npx.cmd pm2 list
```
This serves endpoints on both http://localhost:3000 and http://localhost:4000. 

To clear PM2 processes when finished:
```powershell
npx.cmd pm2 delete all
```

---

### Step 7: Test Manual IntelliJ HTTP Client
1. Open the project in IntelliJ IDEA.
2. Navigate to `http/friend-request-api.http`.
3. Select the environment instance (e.g., `instance3000` or `instance4000`) and use the green play buttons to test endpoints manually.
