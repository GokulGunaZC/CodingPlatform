# Architecture

## Diagram

```mermaid
flowchart LR
  FE[Frontend - out of scope]
  GW[ApiGateway :5000<br/>Ocelot, JWT, CORS, rate limit]
  AS[AuthService :5001<br/>auth_db]
  PS[ProblemService :5002<br/>problem_db]
  SS[SubmissionService :5003<br/>submission_db]
  LS[LeaderboardService :5004<br/>leaderboard_db]
  NS[NotificationService :5005<br/>SignalR]
  JW[JudgeWorker :5006<br/>Docker-in-Docker]
  MQ[(RabbitMQ)]
  DB[(SQL Server)]

  FE -->|HTTPS| GW
  GW --> AS
  GW --> PS
  GW --> SS
  GW --> LS
  GW -->|/hubs/*| NS

  AS --> DB
  PS --> DB
  SS --> DB
  LS --> DB

  AS -- user.created --> MQ
  SS -- submission.queued --> MQ
  JW -- submission.completed --> MQ
  LS -- leaderboard.updated --> MQ

  MQ --> JW
  MQ --> LS
  MQ --> SS
  MQ --> NS

  JW -.spawns sandbox.-> SBX[(Sandbox container<br/>--network=none --read-only<br/>--cap-drop=ALL)]
  JW -- /internal/problems/{id}/full --> PS
  JW -- /internal/submissions/{id}/result --> SS
```

## Why these choices

- **One DB per stateful service** keeps schema ownership clean and lets each
  service deploy migrations independently. SQL Server runs as a single shared
  instance with separate logical databases.
- **RabbitMQ over MassTransit** keeps the dependency surface small and makes
  the `IEventBus` abstraction trivially swappable.
- **Ocelot** at the edge consolidates JWT validation, CORS, and rate limiting,
  so downstream services only need to trust claims, not redo origin checks.
- **Docker-in-Docker via host pipe** isolates each user submission inside a
  one-shot, no-network, read-only container with cgroup-enforced CPU/memory
  caps. The judge mounts the source tree read-only at `/sandbox`.
- **Frontend is omitted** by request: all backend services are designed to be
  consumed by any HTTP/SignalR client.

## How to add a new language

1. Create `sandbox-images/<lang>/Dockerfile` and `run.sh` mirroring the
   existing patterns. Compiled languages must emit `CE: ...` on stderr and exit
   with a non-zero code on compile failure.
2. Build & tag: `docker build -t coding-platform/sandbox-<lang>:latest sandbox-images/<lang>`.
3. Add a value to `Shared.Contracts.Enums.Language`.
4. Add an entry to `Judge:Languages:<EnumValue>` in `services/JudgeWorker/appsettings.json`
   (or as a compose env override) with the image tag and source filename.

## How to add a new microservice

1. `dotnet new webapi --use-controllers -o services/<Name>`.
2. Add to `CodingPlatform.Microservices.slnx` via `dotnet sln ... add`.
3. Reference `services/Shared.Contracts/Shared.Contracts.csproj`.
4. Wire `AddRabbitMqEventBus(builder.Configuration)` if it talks events.
5. Add an Ocelot route in `services/ApiGateway/ocelot.json` if it has public surface.
6. Add a `Dockerfile` (mirror the existing ones) and a service block in `docker-compose.yml`.
