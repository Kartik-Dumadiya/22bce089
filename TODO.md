# TODO: Student Management Microservices Implementation

## Step 1: Create Student Info Service
- [x] Create `student-info-service` directory
- [x] Create `server.js` with Express app: GET /students, POST /students
- [x] Create `package.json` with dependencies (express, body-parser)
- [x] Create `Dockerfile` for the service

## Step 2: Create Student Grades Service
- [x] Create `student-grades-service` directory
- [x] Create `server.js` with Express app: GET /grades/:studentId, curl to info service
- [x] Create `package.json` with dependencies (express, axios for curl-like requests)
- [x] Create `Dockerfile` for the service

## Step 3: Create Gateway Service
- [x] Create `gateway-service` directory
- [x] Create `server.js` with Express app: routes to info and grades services
- [x] Create `package.json` with dependencies (express, http-proxy)
- [x] Create `Dockerfile` for the service

## Step 4: Dockerize and Test Locally
- [x] Build Docker images for all services
- [x] Run containers locally
- [x] Test communication between services using curl

## Step 5: Deploy to GCP Cloud Run
- [x] Set up GCP project and enable Cloud Run
- [x] Deploy student-info-service to Cloud Run
- [x] Deploy student-grades-service to Cloud Run
- [x] Deploy gateway-service to Cloud Run
- [x] Update service URLs in configurations

## Step 6: Verify End-to-End
- [x] Test gateway routing
- [x] Verify inter-service communication via curl
- [x] Ensure all services are running on GCP

## Step 7: Create Documentation
- [x] Create steps.md with local and GCP deployment instructions
