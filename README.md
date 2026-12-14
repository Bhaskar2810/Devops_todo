# DevOps Todo — Full-Stack MERN Application with Docker, GitHub Actions & AWS EC2

A clean, production-oriented Todo Management web application built with the **MERN stack (JavaScript only)** and deployed through an automated DevOps pipeline using **Docker**, **Docker Compose**, **Docker Hub**, **GitHub Actions**, **Nginx**, and **AWS EC2 (Ubuntu)**.

---

## Table of Contents

1. [Features](#features)
2. [Technology Stack](#technology-stack)
3. [Screenshots](#screenshots)
4. [Architecture Diagram](#architecture-diagram)
5. [Folder Structure](#folder-structure)
6. [Environment Variables](#environment-variables)
7. [Local Setup Instructions](#local-setup-instructions)
8. [Testing Instructions](#testing-instructions)
9. [Docker Setup Instructions](#docker-setup-instructions)
10. [GitHub Actions CI/CD Pipeline](#github-actions-cicd-pipeline)
11. [AWS EC2 Deployment Guide](#aws-ec2-deployment-guide)
12. [API Documentation](#api-documentation)
13. [Troubleshooting Guide](#troubleshooting-guide)

---

## Features

- **JWT Authentication**: User registration, login, logout, password hashing with `bcryptjs`, and protected routes.
- **Task Management (CRUD)**: Create, view, update, and delete tasks with title, description, status (`Todo`, `In Progress`, `Completed`), priority (`Low`, `Medium`, `High`), and due date.
- **Per-User Data Isolation**: Users can only read, modify, or delete their own tasks.
- **SaaS Dashboard**: Live task statistics (Total, Pending, In Progress, Completed, High Priority), search by title, status & priority filters, List & Kanban Board views, Completed tasks page, and Profile summary.
- **Containerized & Automated**: Multi-stage Nginx frontend build, Alpine Node.js backend, Docker Compose orchestration, and automated CI/CD deployment to AWS EC2.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, Tailwind CSS, Axios, React Router DOM, Sonner |
| **Backend** | Node.js, Express.js, MongoDB Atlas, Mongoose, JWT, bcryptjs, dotenv |
| **Testing** | Jest, Supertest, Vitest, React Testing Library |
| **DevOps** | Docker, Docker Compose, Docker Hub, GitHub Actions, Nginx, AWS EC2 (Ubuntu) |

---

## Screenshots

> Replace these placeholders with actual screenshots of your running application.

- **Login / Register**: `![Login Screen](docs/screenshots/login.png)`
- **Dashboard Overview**: `![Dashboard](docs/screenshots/dashboard.png)`
- **Kanban Board View**: `![Board View](docs/screenshots/board.png)`

---

## Architecture Diagram

```text
User Browser (HTTP :80 / HTTPS :443)
        │
        ▼
┌───────────────────────────────────────────┐
│        AWS EC2 Ubuntu Server              │
│  ┌─────────────────────────────────────┐  │
│  │  frontend container (Nginx :80)     │  │
│  │  - Serves React static build        │  │
│  │  - Proxies /api/* ──► backend:5000  │  │
│  └──────────────────┬──────────────────┘  │
│                     │ Internal Docker     │
│                     ▼ Bridge Network      │
│  ┌─────────────────────────────────────┐  │
│  │  backend container (Node.js :5000)  │  │
│  │  - Express MVC API + JWT Auth       │  │
│  └──────────────────┬──────────────────┘  │
└─────────────────────┼─────────────────────┘
                      │ TLS / mongodb+srv
                      ▼
             MongoDB Atlas Cluster
```

---

## Folder Structure

```text
DevOps-Todo/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── tests/
│   │   └── App.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── .dockerignore
│   ├── vitest.config.js
│   └── package.json
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   ├── server.js
│   └── package.json
├── .github/
│   └── workflows/
│       └── deploy.yml
├── docker-compose.yml
├── docker-compose.prod.yml
├── .gitignore
└── README.md
```

---

## Environment Variables

Create `server/.env` based on `server/.env.example` (never commit `.env` to Git):

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/devops-todo?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_strong_random_secret
NODE_ENV=development
```

- The frontend uses relative `/api` requests. Vite proxies `/api` to `http://localhost:5000` in development, and Nginx proxies `/api` to `http://backend:5000` in Docker.

---

## Local Setup Instructions

### Prerequisites
- Node.js 20+ (tested with Node 24)
- MongoDB Atlas connection string

### 1. Backend
```bash
cd server
npm install
cp .env.example .env   # Fill in MONGO_URI and JWT_SECRET
npm run dev
```

### 2. Frontend
```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Testing Instructions

### Backend Tests (Jest + Supertest)
Uses an isolated in-memory model mock (`server/tests/mockDb.js`) so tests never touch your production MongoDB Atlas database:

```bash
cd server
npm test
```

Covers registration, login, invalid login (`401`), unauthorized access (`401`), task CRUD (`POST`, `GET`, `PUT`, `DELETE`, `stats`), and cross-user isolation (`403`).

### Frontend Tests (Vitest + React Testing Library)
```bash
cd client
npm test
```

---

## Docker Setup Instructions

Make sure `server/.env` has valid `MONGO_URI` and `JWT_SECRET` values, then run from the repository root:

```bash
docker compose up --build
```

- Frontend (Nginx): `http://localhost` (Port `80`)
- Backend API (proxied via Nginx): `http://localhost/api/health`
- Port `5000` is **not** exposed publicly on the host; only the internal Docker network (`todo-network`) reaches it.

To stop containers:
```bash
docker compose down
```

---

## GitHub Actions CI/CD Pipeline

The pipeline in `.github/workflows/deploy.yml` runs automatically on pushes and pull requests to `main`:

1. **Stage 1 — Continuous Integration (`ci`)**:
   - Checks out code and sets up Node.js 22.
   - Installs frontend dependencies, runs `npm run build`, and runs `npm test`.
   - Installs backend dependencies and runs `npm test`.
   - Builds both Docker images to verify the Dockerfiles are valid.
2. **Stage 2 — Publish Docker Images (`publish`)**:
   - Runs **only** when code is pushed directly to `main` (skipped on pull requests/forks).
   - Logs in to Docker Hub and pushes frontend & backend images tagged with both the Git commit SHA and `latest`.
3. **Stage 3 — Continuous Deployment (`deploy`)**:
   - Connects to the Ubuntu AWS EC2 server via SSH.
   - Pulls the newest images from Docker Hub, restarts containers using `docker-compose.prod.yml`, and checks `http://localhost/api/health`. Fails the workflow if the app does not become healthy.

### Required GitHub Repository Secrets
Add these under **GitHub Repository → Settings → Secrets and variables → Actions**:
- `DOCKERHUB_USERNAME` — your Docker Hub username
- `DOCKERHUB_TOKEN` — Docker Hub Personal Access Token
- `EC2_HOST` — public IPv4 address or DNS of your EC2 instance
- `EC2_SSH_KEY` — contents of your private `.pem` key file

---

## AWS EC2 Deployment Guide

### Step-by-Step Setup

1. **Create an AWS Account**: Sign in to the AWS Management Console.
2. **Open EC2**: Navigate to **Services → EC2**.
3. **Launch an Ubuntu Instance**:
   - Click **Launch instance**.
   - Select **Ubuntu Server 24.04 LTS** (or 22.04 LTS), Free-tier `t2.micro` or `t3.micro`.
4. **Create an SSH Key Pair**:
   - Create a new `.pem` key pair (e.g., `devops-todo-key.pem`) and keep it safe locally (`chmod 400 devops-todo-key.pem`).
5. **Configure Security Group**:
   - **SSH (22)**: Source = **My IP** (restrict SSH access; later allow GitHub Actions or use a deploy user/key safely).
   - **HTTP (80)**: Source = `0.0.0.0/0`
   - **HTTPS (443)**: Source = `0.0.0.0/0`
   - Do **not** open port `5000` publicly.
6. **Connect via SSH**:
   ```bash
   ssh -i devops-todo-key.pem ubuntu@<EC2_PUBLIC_IP>
   ```
7. **Install Docker Engine & Docker Compose Plugin**:
   ```bash
   sudo apt-get update
   sudo apt-get install -y ca-certificates curl
   sudo install -m 0755 -d /etc/apt/keyrings
   sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
   sudo chmod a+r /etc/apt/keyrings/docker.asc

   echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

   sudo apt-get update
   sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
   sudo usermod -aG docker ubuntu
   newgrp docker
   ```
8. **Configure MongoDB Atlas Network Access**:
   - In MongoDB Atlas → **Network Access** → **Add IP Address**, add your EC2 instance's **Public IPv4 address** (e.g., `<EC2_PUBLIC_IP>/32`).
9. **Create Deployment Directory & Environment File**:
   ```bash
   mkdir -p ~/devops-todo
   cd ~/devops-todo
   ```
   Copy `docker-compose.prod.yml` into `~/devops-todo/docker-compose.prod.yml`, and create `~/devops-todo/.env`:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_atlas_uri
   JWT_SECRET=your_production_jwt_secret
   NODE_ENV=production
   ```
10. **Start the Application Manually**:
    ```bash
    export DOCKERHUB_USERNAME=your_dockerhub_username
    docker compose -f docker-compose.prod.yml pull
    docker compose -f docker-compose.prod.yml up -d
    ```
11. **Verify**:
    ```bash
    curl http://localhost/api/health
    ```
12. **Optional HTTPS with Domain & Let's Encrypt**:
    - Point an `A` record for your domain to `<EC2_PUBLIC_IP>`.
    - Install Certbot or place a host-level Nginx reverse proxy with `certbot --nginx -d yourdomain.com` forwarding traffic to the frontend container on a local port (e.g. `127.0.0.1:8080:80`).

---

## API Documentation

### Authentication
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user and return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `GET` | `/api/auth/me` | Private | Return current user profile |

### Todos (`Authorization: Bearer <token>`)
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/todos` | List user's tasks (`?search=`, `?status=`, `?priority=`) |
| `GET` | `/api/todos/stats` | Get task counts (`total`, `pending`, `inProgress`, `completed`, `highPriority`) |
| `POST` | `/api/todos` | Create a new task |
| `GET` | `/api/todos/:id` | Get a single task owned by the user |
| `PUT` | `/api/todos/:id` | Update a task owned by the user |
| `DELETE` | `/api/todos/:id` | Delete a task owned by the user |

---

## Troubleshooting Guide

- **`querySrv ECONNREFUSED` when connecting to MongoDB Atlas**:
  Local ISP DNS can block SRV records. `server/config/db.js` configures `dns.setServers(['8.8.8.8', '8.8.4.4'])` before connecting. Also ensure your current IP (or EC2 public IP) is allowlisted in MongoDB Atlas Network Access.
- **Frontend returns `502 Bad Gateway` in Docker**:
  Wait a few seconds for `backend` to become healthy (`docker compose ps`) and check backend logs (`docker compose logs backend`).
- **GitHub Actions `deploy` job fails on SSH**:
  Verify `EC2_HOST`, `EC2_SSH_KEY` (full private key including `BEGIN/END` lines), and that EC2 Security Group allows port 22.
- **Port 80 already in use on EC2**:
  Stop any pre-installed Apache/Nginx service on the host (`sudo systemctl stop nginx` / `sudo systemctl disable nginx`) before starting Docker Compose on port 80.
