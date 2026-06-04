#!/bin/sh
# Compile in /tmp (writable tmpfs); /sandbox is read-only.
set -e
cp /sandbox/Main.java /tmp/Main.java
cd /tmp
if ! javac Main.java 2> /tmp/compile.err; then
    # Special marker so JudgeWorker can identify compile errors.
    printf 'CE: ' 1>&2
    cat /tmp/compile.err 1>&2
    exit 2
fi
exec java -Xss8m -Xmx200m Main
