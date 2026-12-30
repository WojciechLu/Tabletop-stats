# Tabletop Stats – Docker Setup

## 1. First-Time Setup

### Requirements
- Docker Desktop
- Git

### Environment Configuration

Create a `.env` file in the project root directory:

```env
DB_PASSWORD=Your_Strong_Password123!
```

The password must contain at least 8 characters and meet SQL Server password complexity requirements.

### Start the Application

Open a terminal in the project root directory and run:

```bash
docker compose up -d --build
```

Docker will:
- Build the React frontend image.
- Build the ASP.NET Core backend image.
- Start SQL Server 2022.
- Start the application.
- Apply EF Core migrations when the backend starts (if configured).

### Application URLs

| Service | Address |
|---|---|
| Frontend | http://localhost:3000 |
| Backend | http://localhost:5000 |
| SQL Server (SSMS) | `localhost,1434` |

SQL Server credentials:
