# Sandbox Images

Hardened minimal containers used by `JudgeWorker` to execute user code.

## Build

```powershell
docker build -t coding-platform/sandbox-python:latest sandbox-images/python
docker build -t coding-platform/sandbox-node:latest   sandbox-images/node
docker build -t coding-platform/sandbox-java:latest   sandbox-images/java
docker build -t coding-platform/sandbox-cpp:latest    sandbox-images/cpp
docker build -t coding-platform/sandbox-csharp:latest sandbox-images/csharp
```

## Runtime hardening (applied by `JudgeWorker`)

```
--rm
--network=none
--read-only
--tmpfs /tmp:rw,size=64m
--cpus=1
--memory=<problem-limit>
--memory-swap=<problem-limit>
--pids-limit=128
--cap-drop=ALL
--security-opt=no-new-privileges
-v <jobDir>:/sandbox:ro       # source code mounted read-only
                              # non-root via image USER runner
```

## Compile-error contract

For compiled languages (Java, C++, C#) the `run.sh` wrapper prefixes the first
line of stderr with `CE: ` when compilation fails, then exits with code 2.
The judge maps this to verdict `CompileError` and stops further test cases.

## Smoke test (manual)

```powershell
echo 1`n2 | docker run -i --rm `
    --network=none --read-only --tmpfs /tmp:rw,size=64m `
    --cpus=1 --memory=128m --pids-limit=64 `
    --cap-drop=ALL --security-opt=no-new-privileges `
    -v "${PWD}\sandbox-images\python:/sandbox:ro" `
    coding-platform/sandbox-python:latest
```
