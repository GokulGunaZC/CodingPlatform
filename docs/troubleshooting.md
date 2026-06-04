# Troubleshooting

## SQL Server container won't start

- Symptom: `cp-sqlserver` exits seconds after start.
- Cause: SA password doesn't meet complexity (min 8 chars, mixed case, number, symbol).
- Fix: Edit `.env` `SQL_SA_PASSWORD` to a compliant value, then `docker compose up -d sqlserver`.

## EF migrations fail at startup

- Symptom: `Microsoft.Data.SqlClient.SqlException ... A network-related or instance-specific error`.
- Cause: Service started before SQL Server became healthy.
- Fix: The compose file uses `depends_on: condition: service_healthy`. If running services
  *outside* compose, ensure SQL Server is up first or restart the service.

## RabbitMQ connection refused

- Symptom: `BrokerUnreachableException` in service logs.
- Fix: `docker compose up -d rabbitmq` and wait ~20s. Open `http://localhost:15672`
  (guest/guest) to confirm.

## JudgeWorker can't reach Docker engine on Windows

- Symptom: `Cannot connect to the Docker daemon at npipe://./pipe/docker_engine`.
- Cause #1: Docker Desktop is not running on the host.
- Cause #2: The named-pipe bind mount syntax differs between compose versions.
  In `docker-compose.yml` we use `"//./pipe/docker_engine://./pipe/docker_engine"`.
  Some Docker Desktop versions require enabling **"Expose daemon on tcp://localhost:2375 without TLS"**
  and switching `Judge:DockerEndpoint` to `tcp://host.docker.internal:2375`.

## Sandbox image not found

- Symptom: JudgeWorker logs `No such image: coding-platform/sandbox-python:latest`.
- Fix: Build sandbox images via the gated profile:
  ```powershell
  docker compose --profile sandbox-build build
  ```
  Or build individually:
  ```powershell
  docker build -t coding-platform/sandbox-python:latest sandbox-images/python
  ```

## "CE: ..." appears in test output

- Not a bug — that prefix is the compile-error contract used by the Java/C++/C# sandbox
  wrappers. JudgeWorker recognises it and emits verdict `CompileError`.

## SignalR connection rejected (401)

- Cause: Browser strips the `Authorization` header on WebSocket upgrades.
- Fix: The JS client should pass the token via `accessTokenFactory` so it ends up
  in `?access_token=` (already wired on both Gateway and NotificationService).

## Hidden test cases visible to clients

- Should never happen. Sanity check:
  - `GET /api/problems/{slug}` returns only `IsSample == true` test cases.
  - `GET /internal/problems/{id}/full` returns all test cases but is gated by
    `X-Internal-Key` header (validated by `InternalApiKeyAttribute`) AND is not
    routed by Ocelot, so it's only reachable from inside the docker network.

## Port already in use

- 1433 / 5672 / 15672 / 5000 / 5001-5005: change the host port mapping in
  `docker-compose.yml` (`"5000:5000"` -> `"5050:5000"`) without changing the
  container side.
