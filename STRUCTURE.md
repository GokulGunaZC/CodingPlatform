# CodingPlatform — Visual Studio Microservices Structure

A Visual Studio 2022 friendly skeleton for the 7-service ASP.NET Core 8 architecture.
The empty folders under `services/` are placeholders — Visual Studio will populate them when
you create each project via **Add → New Project**.

---

## 1. Solution Layout in Visual Studio

Open `CodingPlatform.Microservices.slnx` in Visual Studio 2022 (17.10+).
Organize projects with **Solution Folders** (right-click solution → Add → New Solution Folder):

```
Solution 'CodingPlatform.Microservices'
│
├── 📁 Gateway
│     └── ApiGateway                  (ASP.NET Core Empty)
│
├── 📁 Services
│     ├── AuthService                 (ASP.NET Core Web API)
│     ├── UserService                 (ASP.NET Core Web API)
│     ├── ContestService              (ASP.NET Core Web API)
│     ├── ProblemService              (ASP.NET Core Web API)
│     ├── CodeExecutionService        (ASP.NET Core Web API)
│     ├── PlagiarismService           (ASP.NET Core Web API)
│     └── NotificationService         (ASP.NET Core Web API)
│
└── 📁 Shared
      ├── Shared.Contracts            (Class Library)
      └── Shared.Infrastructure       (Class Library)
```

> Solution folders are virtual — they don't change disk layout. All projects still live under `services/<Name>/`.

---

## 2. Project Templates to Pick in Visual Studio

| Project                  | VS Template                              | Target Framework |
|--------------------------|------------------------------------------|------------------|
| `ApiGateway`             | **ASP.NET Core Empty**                   | .NET 8           |
| `AuthService`            | **ASP.NET Core Web API** (no auth, no HTTPS option is fine, ✅ Use controllers, ❌ OpenAPI is optional) | .NET 8 |
| `UserService`            | **ASP.NET Core Web API**                 | .NET 8           |
| `ContestService`         | **ASP.NET Core Web API**                 | .NET 8           |
| `ProblemService`         | **ASP.NET Core Web API**                 | .NET 8           |
| `CodeExecutionService`   | **ASP.NET Core Web API**                 | .NET 8           |
| `PlagiarismService`      | **ASP.NET Core Web API**                 | .NET 8           |
| `NotificationService`    | **ASP.NET Core Web API** (will add SignalR) | .NET 8        |
| `Shared.Contracts`       | **Class Library**                        | .NET 8           |
| `Shared.Infrastructure`  | **Class Library**                        | .NET 8           |

**Where to point each project:**
When the New Project dialog asks for **Location**, browse to `C:\Users\GokulGuna\source\repos\CodingPlatform\services` and use the project name (e.g. `AuthService`) so it lands in the existing folder. **Uncheck** "Place solution and project in the same directory".

---

## 3. Disk Layout (already created — VS fills these in)

```
CodingPlatform/
├── CodingPlatform.Microservices.slnx     ← open this in Visual Studio
├── docker-compose.yml                    ← infra + service block templates
├── .env / .env.example                   ← secrets (JWT key, SQL password, etc.)
├── .gitignore  .dockerignore  .editorconfig
├── README.md  STRUCTURE.md  MICROSERVICES_PLAN.txt
├── docs/                                 api.md, architecture.md, troubleshooting.md
├── frontend/                             (out of backend scope)
├── sandbox-images/                       docker images for code execution
│   ├── python/  node/  java/  cpp/  csharp/
└── services/
    ├── ApiGateway/                       ← VS creates ApiGateway.csproj here
    │   └── Routes/                       (your ocelot route fragments)
    ├── AuthService/                      ← VS creates AuthService.csproj here
    │   ├── Controllers/  Services/  Validators/  Events/  Options/
    │   ├── Models/  Models/Dtos/
    │   ├── Data/  Data/Migrations/
    │   └── Properties/
    ├── UserService/             (same subfolder pattern)
    ├── ContestService/          (same subfolder pattern)
    ├── ProblemService/          (same subfolder pattern)
    ├── CodeExecutionService/    (same subfolder pattern)
    ├── PlagiarismService/       (same subfolder pattern)
    ├── NotificationService/     (same subfolder pattern + Hubs/ for SignalR)
    ├── Shared.Contracts/
    │   ├── Constants/  Dtos/  Enums/  Events/  Messaging/
    └── Shared.Infrastructure/
        └── Auth/  Caching/  Logging/  Messaging/
```

---

## 4. Per-Project Folder Convention (inside each Web API project)

```
<ServiceName>/
├── <ServiceName>.csproj
├── Program.cs                    ← DI, JWT, EF, Serilog, RabbitMQ wiring
├── appsettings.json
├── appsettings.Development.json
├── <ServiceName>.http            ← VS-generated test requests
├── Dockerfile
├── .dockerignore
├── Controllers/                  ← REST endpoints
├── Services/                     ← business logic (interfaces + impl)
├── Models/                       ← EF Core entities
│   └── Dtos/                     ← request/response DTOs
├── Data/                         ← <ServiceName>DbContext, DbInitializer
│   └── Migrations/               ← EF migrations
├── Validators/                   ← FluentValidation
├── Events/                       ← RabbitMQ publishers + consumers
├── Options/                      ← strongly-typed config (JwtOptions, DbOptions)
└── Properties/
    └── launchSettings.json       ← VS-generated
```

---

## 5. NuGet Packages (right-click project → Manage NuGet Packages)

### All Web API services
```
Microsoft.AspNetCore.Authentication.JwtBearer    8.0.10
Microsoft.EntityFrameworkCore.SqlServer          8.0.10
Microsoft.EntityFrameworkCore.Design             8.0.10   (PrivateAssets)
Microsoft.EntityFrameworkCore.Tools              8.0.10
Serilog.AspNetCore                               8.0.3
FluentValidation.AspNetCore                      11.3.0
Swashbuckle.AspNetCore                           6.6.2
RabbitMQ.Client                                  6.8.1
```

### AuthService extras
```
BCrypt.Net-Next                                  4.0.3
Microsoft.IdentityModel.Tokens                   8.0.0
System.IdentityModel.Tokens.Jwt                  8.0.0
```

### ApiGateway
```
Ocelot                                           23.3.4
Microsoft.AspNetCore.Authentication.JwtBearer    8.0.10
Serilog.AspNetCore                               8.0.3
```

### CodeExecutionService extras
```
Docker.DotNet                                    3.125.15
```

### NotificationService extras
```
Microsoft.AspNetCore.SignalR                     (built-in, no package)
MailKit                                          4.7.1.1   (for email)
```

### PlagiarismService extras
```
(start with built-in libs; add ML.NET later when you wire AI/ML)
```

### Shared.Contracts (Class Library)
```
(no packages needed — pure POCOs)
```

### Shared.Infrastructure (Class Library)
```
Microsoft.Extensions.DependencyInjection.Abstractions   8.0.1
Microsoft.Extensions.Configuration.Abstractions         8.0.0
Microsoft.Extensions.Options.ConfigurationExtensions    8.0.0
RabbitMQ.Client                                         6.8.1
Microsoft.AspNetCore.Authentication.JwtBearer           8.0.10
StackExchange.Redis                                     2.8.16
```

---

## 6. Project References (right-click project → Add → Project Reference)

```
ApiGateway              → Shared.Infrastructure
AuthService             → Shared.Contracts, Shared.Infrastructure
UserService             → Shared.Contracts, Shared.Infrastructure
ContestService          → Shared.Contracts, Shared.Infrastructure
ProblemService          → Shared.Contracts, Shared.Infrastructure
CodeExecutionService    → Shared.Contracts, Shared.Infrastructure
PlagiarismService       → Shared.Contracts, Shared.Infrastructure
NotificationService     → Shared.Contracts, Shared.Infrastructure
Shared.Infrastructure   → Shared.Contracts
Shared.Contracts        → (none)
```

---

## 7. Step-by-Step in Visual Studio

### Step 1 — Open the solution
1. Launch Visual Studio 2022 (17.10+).
2. **File → Open → Project/Solution** → select `CodingPlatform.Microservices.slnx`.
3. The solution opens empty (only solution folders shown after you add them).

### Step 2 — Create solution folders
Right-click the solution → **Add → New Solution Folder** for each: `Gateway`, `Services`, `Shared`.

### Step 3 — Create Shared.Contracts first
1. Right-click `Shared` solution folder → **Add → New Project**.
2. Pick **Class Library** → Next.
3. Name: `Shared.Contracts`, Location: `C:\...\CodingPlatform\services`. Uncheck "Place solution and project in same directory".
4. Framework: **.NET 8.0**. Create.

### Step 4 — Create Shared.Infrastructure
Same as above, name `Shared.Infrastructure`. Then add a project reference to `Shared.Contracts`.

### Step 5 — Create AuthService
1. Right-click `Services` solution folder → **Add → New Project**.
2. Pick **ASP.NET Core Web API** → Next.
3. Name: `AuthService`, Location: `C:\...\CodingPlatform\services`.
4. Framework: **.NET 8.0**, Authentication type: **None**, ✅ Use controllers, ❌ Configure for HTTPS (optional), ✅ Enable OpenAPI support.
5. Add project references to `Shared.Contracts` and `Shared.Infrastructure`.
6. Install NuGet packages from the list above.

### Step 6 — Repeat Step 5 for the other 6 services.

### Step 7 — Create ApiGateway
1. Right-click `Gateway` solution folder → **Add → New Project**.
2. Pick **ASP.NET Core Empty** → Next.
3. Name: `ApiGateway`, Location: `C:\...\CodingPlatform\services`.
4. Install **Ocelot** NuGet.

### Step 8 — Set startup projects
Right-click solution → **Configure Startup Projects** → **Multiple startup projects** → set Action to **Start** for every service you want running together. Or use Docker Compose (next step).

### Step 9 — Add Docker Compose orchestration
1. Right-click any project → **Add → Container Orchestrator Support** → **Docker Compose** → **Linux**. (Or just use the existing `docker-compose.yml` at repo root.)
2. Edit `docker-compose.yml` to add a block per service (template already commented in the file).

---

## 8. Service Map

| Service              | Port | Database        | Visual Studio Template      |
|----------------------|------|-----------------|-----------------------------|
| ApiGateway           | 5000 | —               | ASP.NET Core Empty          |
| AuthService          | 5001 | auth_db         | ASP.NET Core Web API        |
| UserService          | 5002 | user_db         | ASP.NET Core Web API        |
| ContestService       | 5003 | contest_db      | ASP.NET Core Web API        |
| ProblemService       | 5004 | problem_db      | ASP.NET Core Web API        |
| CodeExecutionService | 5005 | codeexec_db     | ASP.NET Core Web API        |
| PlagiarismService    | 5006 | plagiarism_db   | ASP.NET Core Web API        |
| NotificationService  | 5007 | —               | ASP.NET Core Web API + SignalR |

---

## 9. RabbitMQ Event Flow

| Routing key                       | Producer              | Consumers                                              |
|-----------------------------------|-----------------------|--------------------------------------------------------|
| `user.created`                    | AuthService           | UserService, NotificationService                       |
| `user.profile.updated`            | UserService           | (cache invalidation)                                   |
| `contest.created`                 | ContestService        | NotificationService                                    |
| `contest.started`                 | ContestService        | NotificationService, CodeExecutionService              |
| `contest.ended`                   | ContestService        | NotificationService                                    |
| `contest.joined`                  | ContestService        | UserService                                            |
| `submission.queued`               | CodeExecutionService  | (internal sandbox worker)                              |
| `submission.completed`            | CodeExecutionService  | UserService, ContestService, ProblemService, PlagiarismService, NotificationService |
| `contest.leaderboard.updated`     | ContestService        | NotificationService                                    |
| `plagiarism.violation.detected`   | PlagiarismService     | NotificationService                                    |
| `notification.sent`               | NotificationService   | (audit / metrics)                                      |

---

## 10. EF Core Migrations (Package Manager Console in VS)

For each service with a DbContext:

```powershell
# Set the default project dropdown (top of PMC) to the service, e.g. AuthService
Add-Migration Init -OutputDir Data/Migrations
Update-Database
```

Or via terminal: `dotnet ef migrations add Init -p services\AuthService -o Data\Migrations`.

---

## 11. Suggested Build Order

1. `Shared.Contracts`
2. `Shared.Infrastructure`
3. `AuthService` (issues JWT used by everyone)
4. `ApiGateway` (wire AuthService route first)
5. `UserService` (consumes `user.created`)
6. `ProblemService` (CRUD + internal endpoint)
7. `ContestService` (CRUD + leaderboard)
8. `CodeExecutionService` + sandbox images (heavy lift)
9. `PlagiarismService`
10. `NotificationService` (SignalR hub + RabbitMQ fan-out)

---

## 12. Run / Debug

- **Single service**: F5 with that project set as startup.
- **All services**: configure multiple startup projects (Section 7 → Step 8).
- **Full stack with infra**: `docker compose up --build` from repo root.
