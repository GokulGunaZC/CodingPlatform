# CodingPlatform — Microservices

A competitive coding platform built as 7 microservices behind an Ocelot API Gateway, with isolated SQL Server databases per stateful service, RabbitMQ for async events, Docker-in-Docker sandboxes for code execution, and a React + Vite frontend.

## Architecture (high level)

```
            ┌────────────┐
            │  Frontend  │  React + Vite + TS  (port 3000)
            └─────┬──────┘
                  │
            ┌─────▼──────┐
            │ ApiGateway │  Ocelot  (port 5000, JWT, CORS, rate limit)
            └─────┬──────┘
   ┌──────────┬───┴───┬────────────┬───────────────┐
   ▼          ▼       ▼            ▼               ▼
 Auth     Problem   Submission  Leaderboard   Notification
 :5001    :5002     :5003       :5004         :5005 (SignalR)
   │        │         │            │               ▲
   │        │         └─► RabbitMQ ◄───────────────┘
   │        │              ▲
   │        │              │
   │        ▼              │
   │     ┌───────────────────────┐
   │     │  JudgeWorker  :5006   │
   │     │  (Docker-in-Docker)   │
   │     └───────────────────────┘
   ▼
 SQL Server (auth_db, problem_db, submission_db, leaderboard_db)
```

## Services

| Service | Port | DB | Owns |
|---|---|---|---|
| ApiGateway | 5000 | — | Routing, JWT validation, rate limiting, CORS |
| AuthService | 5001 | auth_db | Users, register/login/refresh, JWT issuing |
| ProblemService | 5002 | problem_db | Problems, test cases (sample + hidden) |
| SubmissionService | 5003 | submission_db | Submissions, per-test results, history |
| LeaderboardService | 5004 | leaderboard_db | Aggregated scores, rankings |
| NotificationService | 5005 | — | SignalR hub, listens to RabbitMQ events |
| JudgeWorker | 5006 (health only) | — | Consumes queue, spawns sandbox, posts results |

## Repo layout

```
CodingPlatform/
├── CodingPlatform.Microservices.slnx
├── docker-compose.yml
├── MICROSERVICES_PLAN.txt
├── services/
│   ├── ApiGateway/
│   ├── AuthService/
│   ├── ProblemService/
│   ├── SubmissionService/
│   ├── LeaderboardService/
│   ├── NotificationService/
│   ├── JudgeWorker/
│   └── Shared.Contracts/
├── sandbox-images/
│   └── python/  node/  java/  cpp/  csharp/
└── docs/
    ├── api.md  architecture.md  troubleshooting.md
```

> **Note:** the React frontend is intentionally **out of scope** for this build.
> All backend services are designed to be consumed by any HTTP/SignalR client.

## Running locally

```powershell
# 1. Copy env template and edit secrets
copy .env.example .env

# 2. Build sandbox images (one-time, gated profile)
docker compose --profile sandbox-build build

# 3. Bring up the full backend
docker compose up --build
```

Gateway:        `http://localhost:5000`
RabbitMQ admin: `http://localhost:15672` (guest / guest)
SQL Server:     `localhost,1433` (sa / `$SQL_SA_PASSWORD`)

## Build & run a single service (without docker)

```powershell
dotnet build CodingPlatform.Microservices.slnx
dotnet run --project services/AuthService/AuthService.csproj
```

(Requires SQL Server and RabbitMQ already running — easiest via
`docker compose up -d sqlserver rabbitmq`.)

## Documentation

- `MICROSERVICES_PLAN.txt` — full execution plan
- `docs/api.md` — public + internal HTTP routes
- `docs/architecture.md` — diagrams, decisions, extension points
- `docs/troubleshooting.md` — common issues
