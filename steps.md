# Student Management Microservices - Step-by-Step Guide

This guide provides instructions to run the student management microservices locally (with and without Docker) and deploy to Google Cloud Platform (GCP) using Docker.

## Prerequisites

- Node.js (v14 or later) installed locally for non-Docker runs.
- Docker installed locally for Docker-based runs.
- GitHub repository with the code pushed.
- GCP account with billing enabled.
- Google Cloud SDK (gcloud) installed and authenticated.

## Project Structure

- `student-info-service/`: Manages student information (GET/POST /students)
- `student-grades-service/`: Manages student grades (GET /grades/:studentId), communicates with info service
- `gateway-service/`: API Gateway routing requests to services

## 1. Local Run Without Docker

### Install Dependencies
```bash
# In each service directory
cd student-info-service
npm install

cd ../student-grades-service
npm install

cd ../gateway-service
npm install
```

### Run Services
Open three terminals:

Terminal 1 (Info Service):
```bash
cd student-info-service
npm start
# Runs on http://localhost:3001
```

Terminal 2 (Grades Service):
```bash
cd student-grades-service
export INFO_SERVICE_URL=http://localhost:3001
npm start
# Runs on http://localhost:3002
```

Terminal 3 (Gateway Service):
```bash
cd gateway-service
export INFO_SERVICE_URL=http://localhost:3001
export GRADES_SERVICE_URL=http://localhost:3002
npm start
# Runs on http://localhost:3000
```

### Test with Curl
```bash
# Get all students
curl http://localhost:3000/api/students

# Add a student
curl -X POST http://localhost:3000/api/students \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@example.com"}'

# Get grades for student ID 1
curl http://localhost:3000/api/grades/1
```

## 2. Local Run With Docker

### Build Images
```bash
docker build -t student-info-service ./student-info-service
docker build -t student-grades-service ./student-grades-service
docker build -t gateway-service ./gateway-service
```

### Run Containers
```bash
# Info Service
docker run -d -p 3001:3001 --name info-service student-info-service

# Grades Service (depends on info)
docker run -d -p 3002:3002 \
  -e INFO_SERVICE_URL=http://host.docker.internal:3001 \
  --name grades-service student-grades-service

# Gateway Service
docker run -d -p 3000:3000 \
  -e INFO_SERVICE_URL=http://host.docker.internal:3001 \
  -e GRADES_SERVICE_URL=http://host.docker.internal:3002 \
  --name gateway-service gateway-service
```

### Test with Curl
Same as above, using localhost URLs.

### Stop Containers
```bash
docker stop info-service grades-service gateway-service
docker rm info-service grades-service gateway-service
```

## 3. Deploy to GCP Using Docker

### Step 1: Set Up GCP Project
```bash
# Set project ID
export PROJECT_ID=your-gcp-project-id

# Enable required APIs
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable containerregistry.googleapis.com

# Set default project
gcloud config set project $PROJECT_ID
```

### Step 2: Build and Push Docker Images
```bash
# Build and push info service
gcloud builds submit --tag gcr.io/$PROJECT_ID/student-info-service ./student-info-service

# Build and push grades service
gcloud builds submit --tag gcr.io/$PROJECT_ID/student-grades-service ./student-grades-service

# Build and push gateway service
gcloud builds submit --tag gcr.io/$PROJECT_ID/gateway-service ./gateway-service
```

### Step 3: Deploy to Cloud Run

#### Deploy Info Service
```bash
gcloud run deploy student-info-service \
  --image gcr.io/$PROJECT_ID/student-info-service \
  --platform managed \
  --port 3001 \
  --allow-unauthenticated \
  --region us-central1
```
Note the service URL, e.g., `https://student-info-service-xxxxxx.run.app`

#### Deploy Grades Service
```bash
export INFO_SERVICE_URL=https://student-info-service-xxxxxx.run.app

gcloud run deploy student-grades-service \
  --image gcr.io/$PROJECT_ID/student-grades-service \
  --platform managed \
  --port 3002 \
  --allow-unauthenticated \
  --region us-central1 \
  --set-env-vars INFO_SERVICE_URL=$INFO_SERVICE_URL
```
Note the grades service URL.

#### Deploy Gateway Service
```bash
export GRADES_SERVICE_URL=https://student-grades-service-xxxxxx.run.app

gcloud run deploy gateway-service \
  --image gcr.io/$PROJECT_ID/gateway-service \
  --platform managed \
  --port 3000 \
  --allow-unauthenticated \
  --region us-central1 \
  --set-env-vars INFO_SERVICE_URL=$INFO_SERVICE_URL,GRADES_SERVICE_URL=$GRADES_SERVICE_URL
```
Note the gateway URL, e.g., `https://gateway-service-xxxxxx.run.app`

### Step 4: Test Deployed Services
Replace `GATEWAY_URL` with your gateway service URL:
```bash
# Get all students
curl https://GATEWAY_URL/api/students

# Add a student
curl -X POST https://GATEWAY_URL/api/students \
  -H "Content-Type: application/json" \
  -d '{"name":"Bob","email":"bob@example.com"}'

# Get grades for student ID 1
curl https://GATEWAY_URL/api/grades/1
```

## Troubleshooting

- **Local Docker**: If `host.docker.internal` doesn't work on Linux, use `http://172.17.0.1` or container IP.
- **GCP**: Ensure billing is enabled and quotas are sufficient.
- **Ports**: Cloud Run assigns random ports; use the provided URLs.
- **Environment Variables**: Update URLs after each deployment.

## CI/CD (Optional)

For automated deployments, set up Cloud Build triggers on your GitHub repo to rebuild and redeploy on pushes.
