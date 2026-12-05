# Kubernetes Assignment – Disha Kumawat

## Project Overview
This project upgrades the existing **Express.js frontend** and **Flask backend** Docker application to run in a local **Kubernetes** cluster using **Minikube** (with the Docker driver).

### Application Architecture (Verified from Source Code)
- **`frontend/` (Express.js / Node.js)** – Runs on port `3000` (`server.js`). Serves static assets from `public/` (`GET /`) and forwards form submissions (`POST /submit`) to the backend at `${BACKEND_URL}/submit` (default: `http://backend:5000`).
- **`backend/` (Flask / Python)** – Runs on port `5000` (`app.py`). Exposes `GET /`, `GET /health` (`{"status": "OK"}`), and `POST /submit`.
- **Service Communication inside Kubernetes** – Both deployments run inside the `flask-express-app` namespace. The `frontend` pod reaches the Flask API through Kubernetes CoreDNS using the ClusterIP Service name `http://backend:5000`.

---

## Project Structure
```text
Kubernetes_DishaKumawat/
├── backend/
│   ├── .dockerignore
│   ├── app.py
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── .dockerignore
│   ├── public/
│   │   ├── index.html
│   │   └── style.css
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
├── k8s/
│   ├── namespace.yaml
│   ├── backend-deployment.yaml
│   ├── backend-service.yaml
│   ├── frontend-deployment.yaml
│   └── frontend-service.yaml
├── .gitignore
├── docker-compose.yml
└── README.md
```

---

## Prerequisites
Before deploying, ensure the following tools are installed locally:
1. **Docker** (Docker Desktop on Windows/macOS, or Docker Engine on Linux)
2. **Minikube** (`minikube version`)
3. **kubectl** (`kubectl version --client`)

Verify installations:
```bash
docker --version
minikube version
kubectl version --client
```

---

## Deploying to Local Minikube Cluster

### 1. Start Minikube Using the Docker Driver
```bash
minikube start --driver=docker
```
Verify the cluster is running:
```bash
minikube status
kubectl cluster-info
```

### 2. Configure Shell to Use Minikube's Docker Environment
Building images inside Minikube's Docker daemon ensures Kubernetes can find them locally (`imagePullPolicy: IfNotPresent`) without pushing to Docker Hub.

- **Linux / macOS (bash/zsh):**
  ```bash
  eval $(minikube -p minikube docker-env)
  ```
- **Windows PowerShell:**
  ```powershell
  & minikube -p minikube docker-env --shell powershell | Invoke-Expression
  ```
- **Windows Command Prompt (CMD):**
  ```cmd
  @FOR /f "tokens=*" %i IN ('minikube -p minikube docker-env --shell cmd') DO @%i
  ```

### 3. Build Docker Images Inside Minikube
Run from inside the `Kubernetes_DishaKumawat/` directory:
```bash
docker build -t love15/docker-backend:latest ./backend
docker build -t love15/docker-frontend:latest ./frontend
```
Verify both images exist in Minikube's Docker daemon:
```bash
docker images | grep docker-
```

### 4. Apply Kubernetes Manifests
Apply the namespace first, then the backend and frontend deployments and services:
```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/backend-service.yaml
kubectl apply -f k8s/frontend-deployment.yaml
kubectl apply -f k8s/frontend-service.yaml
```
*(Or apply the entire directory at once after creating the namespace: `kubectl apply -f k8s/`.)*

### 5. Verify Pods, Deployments, Services, and Endpoints
```bash
kubectl get all -n flask-express-app
kubectl get pods -n flask-express-app -w
kubectl get svc -n flask-express-app
kubectl get endpoints -n flask-express-app
```
Wait until both pods show `STATUS: Running` and `READY: 1/1`.

Inspect logs if needed:
```bash
kubectl logs -l app=backend -n flask-express-app
kubectl logs -l app=frontend -n flask-express-app
```

### 6. Access the Application & Test Connectivity

#### Option A: Open via Minikube Service URL (NodePort)
```bash
minikube service frontend -n flask-express-app --url
```
Open the printed URL in your browser to view the Express.js form and submit a test entry.

#### Option B: Port-Forward Locally
Forward the Express frontend to `http://localhost:3000`:
```bash
kubectl port-forward svc/frontend 3000:3000 -n flask-express-app
```
In another terminal, test the Flask backend health endpoint via port-forward:
```bash
kubectl port-forward svc/backend 5000:5000 -n flask-express-app
curl http://localhost:5000/health
```
Expected response:
```json
{"status":"OK"}
```

#### Test End-to-End Frontend → Backend Communication
Submit the form at `http://localhost:3000` (or via `curl`):
```bash
curl -X POST http://localhost:3000/submit \
  -H "Content-Type: application/json" \
  -d '{"name":"Disha","email":"disha@example.com","message":"Hello Kubernetes"}'
```
Then confirm the Flask backend pod logged the submission:
```bash
kubectl logs -l app=backend -n flask-express-app
```

---

## Running with Docker Compose (Original Setup)
The original Docker Compose workflow remains fully functional:
```bash
docker compose build
docker compose up -d
docker compose down
```

---

## Cleanup (Minikube)
Remove all Kubernetes resources created for this project:
```bash
kubectl delete -f k8s/
```
Stop or delete the local Minikube cluster:
```bash
minikube stop
# Or completely remove the cluster:
# minikube delete
```

## Screenshots

The screenshots folder contains deployment evidence:

1. minikube-cluster.png - Minikube node status.
2. pods-running.png - Running backend and frontend pods.
3. services.png - Kubernetes services.
4. deployments.png - Available deployments.
5. website.png - Running frontend website.
6. form-success.png - Successful form submission.

## Verified Deployment

- Namespace: flask-express-app
- Backend Pod: Running (1/1)
- Frontend Pod: Running (1/1)
- Backend Service: ClusterIP, port 5000
- Frontend Service: NodePort, port 3000
- NodePort: 30080
- Form submission: Successfully tested.

## GitHub Repository

Repository link: To be added.
