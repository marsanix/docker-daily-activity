# 🐳 Docker Daily Activity

> Demo application for the **Docker Fundamentals for Developers** webinar.
> A full-stack CRUD app built with Express.js, React (Shadcn UI), and MySQL — all running in Docker containers.

## 🏗️ Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Frontend   │────▶│   Backend   │────▶│   Database   │
│  React.js   │     │  Express.js │     │    MySQL     │
│  Port 5173  │     │  Port 3001  │     │  Port 3306   │
└─────────────┘     └─────────────┘     └─────────────┘
```

## 🚀 Quick Start

```bash
# Clone the repository
git clone https://github.com/<USERNAME>/docker-daily-activity.git
cd docker-daily-activity

# Run with Docker Compose
docker-compose up -d --build

# Access the app
# Frontend: http://localhost:5173
# Backend API: http://localhost:3001/activities
```

## 📁 Project Structure

```
├── docker-compose.yml    # Multi-container orchestration
├── backend/
│   ├── Dockerfile        # Backend container config
│   ├── package.json
│   └── server.js         # Express.js REST API
├── frontend/
│   ├── Dockerfile        # Frontend container config
│   ├── package.json
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx       # Main React component
│       ├── main.jsx
│       └── index.css     # Shadcn-inspired dark theme
└── db/
    └── init.sql          # Database schema & seed data
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/activities` | Get all activities |
| GET | `/activities/:id` | Get single activity |
| POST | `/activities` | Create new activity |
| PUT | `/activities/:id` | Update activity |
| DELETE | `/activities/:id` | Delete activity |
| GET | `/health` | Health check |

## 🛑 Stop & Cleanup

```bash
# Stop all containers
docker-compose down

# Stop and remove volumes (database data will be lost)
docker-compose down -v
```

## 📄 License

MIT — Built for educational purposes.
