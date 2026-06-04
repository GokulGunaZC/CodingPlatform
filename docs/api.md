# API Reference

All public routes are exposed through the **API Gateway** at `http://localhost:5000`.
Service-to-service `/internal/*` routes are *not* exposed by the gateway and are
guarded by the `X-Internal-Key` header.

JWT bearer tokens are accepted via `Authorization: Bearer <token>`. SignalR
connections may pass the token via `?access_token=` query string.

## Conventions

- All request/response bodies are JSON (`application/json`).
- All collection endpoints accept `?page=1&pageSize=20` paging.
- Errors return `ProblemDetails` (RFC 7807) for validation, plain `{ error }` JSON for domain errors.

---

## AuthService — `http://localhost:5000/api/auth`

| Method | Path                   | Auth        | Description |
|--------|------------------------|-------------|-------------|
| POST   | `/api/auth/register`   | anonymous   | Create user, returns access + refresh tokens. |
| POST   | `/api/auth/login`      | anonymous   | Verify credentials, returns access + refresh tokens. |
| POST   | `/api/auth/refresh`    | anonymous   | Rotates the refresh token, returns new pair. |
| GET    | `/api/auth/me`         | bearer      | Returns the calling user's id, email, role. |

### `POST /api/auth/register`

```json
{ "email": "user@example.com", "password": "Strong1Pass" }
```

Returns:

```json
{
  "accessToken": "eyJ...",
  "refreshToken": "...",
  "accessTokenExpiresAt": "...",
  "refreshTokenExpiresAt": "...",
  "user": { "id": "guid", "email": "...", "role": "user" }
}
```

---

## ProblemService — `http://localhost:5000/api/problems`

| Method | Path                                      | Auth        | Description |
|--------|-------------------------------------------|-------------|-------------|
| GET    | `/api/problems?difficulty=&page=`         | anonymous   | Paginated list (no hidden test cases). |
| GET    | `/api/problems/{slug}`                    | anonymous   | Detail with **sample** test cases only. |
| POST   | `/api/problems`                           | admin       | Create problem. |
| PUT    | `/api/problems/{id}`                      | admin       | Update problem fields. |
| DELETE | `/api/problems/{id}`                      | admin       | Delete problem (cascades test cases). |
| POST   | `/api/problems/{id}/testcases`            | admin       | Add a test case. |
| PUT    | `/api/problems/testcases/{testCaseId}`    | admin       | Update a test case. |
| DELETE | `/api/problems/testcases/{testCaseId}`    | admin       | Delete a test case. |
| GET    | `/internal/problems/{id}/full`            | internal    | **Internal only.** Returns ALL test cases (used by JudgeWorker). |

---

## SubmissionService — `http://localhost:5000/api/submissions`

| Method | Path                                          | Auth        | Description |
|--------|-----------------------------------------------|-------------|-------------|
| POST   | `/api/submissions`                            | bearer      | Create a submission, returns `{ id }`. Rate limited 5/min/user. |
| GET    | `/api/submissions/{id}`                       | bearer      | Owner or admin only. |
| GET    | `/api/submissions?problemId=&userId=&page=`   | bearer      | List (own submissions unless admin). |
| POST   | `/internal/submissions/{id}/result`           | internal    | **Internal only.** JudgeWorker callback. |

---

## LeaderboardService — `http://localhost:5000/api/leaderboard`

| Method | Path                                  | Auth        | Description |
|--------|---------------------------------------|-------------|-------------|
| GET    | `/api/leaderboard?page=`              | anonymous   | Top-N rankings (cached 30s). |
| GET    | `/api/leaderboard/users/{userId}`     | anonymous   | Single-user rank summary. |

---

## NotificationService — `ws://localhost:5000/hubs/submissions`

SignalR hub. Connect with the JWT in `?access_token=`.
Server → client events:

| Event                | Payload (JSON)                      |
|----------------------|-------------------------------------|
| `submissionCompleted`| `SubmissionCompleted`               |
| `leaderboardUpdated` | `LeaderboardUpdated`                |

Each authenticated user is auto-joined to a personal group (`user:{sub}`),
so only events scoped to that user reach them.

---

## Event topics (RabbitMQ — internal)

Exchange: `coding-platform.events` (topic, durable).

| Routing key            | Producer            | Consumers                                     |
|------------------------|---------------------|-----------------------------------------------|
| `user.created`         | AuthService         | LeaderboardService                            |
| `submission.queued`    | SubmissionService   | JudgeWorker                                   |
| `submission.completed` | JudgeWorker         | SubmissionService, LeaderboardService, NotificationService |
| `leaderboard.updated`  | LeaderboardService  | NotificationService                           |
