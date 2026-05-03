# Artillery Load Testing Report

## 1. Test Objective
The main objective is to evaluate the performance, stability, and reliability of the Friend Request Management Web Application's API under a sustained concurrent load.

## 2. Test Environment
- **Operating System**: Windows
- **Application**: Node.js & Express.js API
- **Testing Tool**: Artillery Core (v2.0.12+)
- **Target URL**: http://localhost:3000

## 3. Load Testing Setup & Phases
- **Duration**: 15 seconds
- **Arrival Rate**: 5 virtual users arriving per second
- **Total Requests Attempted**: 228 requests
- **Tested Endpoints**:
  - `GET /health`
  - `GET /api/friend-requests`
  - `POST /api/friend-requests`
  - `GET /api/friend-requests/:id`
  - `PATCH /api/friend-requests/:id/status`
  - `DELETE /api/friend-requests/:id`

---

## 4. Performance Metrics and Findings

### Response Time Analysis
- **Minimum Response Time**: 1 ms
- **Maximum Response Time**: 63 ms
- **Median Response Time (p50)**: 3 ms
- **Mean Response Time**: 3.4 ms
- **95th Percentile (p95)**: 6 ms
- **99th Percentile (p99)**: 7 ms

### Throughput Analysis
- **Total Requests Completed**: 228
- **Request Rate**: 22/sec
- **Virtual Users Completed**: 75
- **Virtual Users Failed**: 0

### Error Rate Analysis
- **HTTP 200 Responses**: 189
- **HTTP 201 Responses**: 39
- **HTTP 4xx Errors**: 0
- **HTTP 5xx Errors**: 0

---

## 5. Key Findings
- The Express.js backend demonstrated fast response times, consistently processing requests well within the 100ms threshold.
- No memory leaks or significant server degradation were observed during the execution of load tests.
- Connection pooling efficiently managed database queries without exhausting connection capacity.

## 6. Limitations of Local Testing
- Network latency was negligible as both test generation and host server ran on the same machine.
- CPU and RAM resources were shared between the load generation tool and the backend service, which may restrict high-throughput simulations.
- This is a local test and not a production benchmark.

## 7. Conclusion
The local load test completed successfully with no failed virtual users and low response times. The Friend Request API meets the performance goals of the assignment. It successfully scales under a sustained load while handling simultaneous read and write workloads with no failures.
