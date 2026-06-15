#!/bin/sh
# Compile in /compile (shared volume) or /tmp (fallback)
set -e
cp /sandbox/Main.java /tmp/Main.java
cd /tmp

# Use shared compilation cache if available and writable
if [ -d /compile ] && [ -w /compile ]; then
    # Skip compilation if SKIP_COMPILE=1 and Main.class exists in /compile
    if [ "$SKIP_COMPILE" = "1" ] && [ -f /compile/Main.class ]; then
        echo "SKIP_COMPILE: Using existing Main.class from /compile" 1>&2
        cp /compile/Main.class /tmp/Main.class
    else
        # Compile to both /tmp and /compile for caching
        if ! javac Main.java 2> /tmp/compile.err; then
            printf 'CE: ' 1>&2
            cat /tmp/compile.err 1>&2
            exit 2
        fi
        # Try to cache, ignore permission errors
        cp Main.class /compile/Main.class 2>/dev/null || true
    fi
else
    # Fallback: compile only to /tmp
    if ! javac Main.java 2> /tmp/compile.err; then
        printf 'CE: ' 1>&2
        cat /tmp/compile.err 1>&2
        exit 2
    fi
fi

# Monotonic-ish millisecond clock (portable: pure shell + /proc/uptime, 10ms resolution)
now_ms() {
    read up _ < /proc/uptime
    sec=${up%.*}; cs=${up#*.}; cs=${cs#0}; [ -z "$cs" ] && cs=0
    echo $(( sec * 1000 + cs * 10 ))
}

# Time only the actual program run, not compilation/JVM startup overhead.
set +e
START=$(now_ms)
if [ -f /sandbox/input.txt ]; then
    java -Xss8m -Xmx200m Main < /sandbox/input.txt
else
    java -Xss8m -Xmx200m Main
fi
CODE=$?
END=$(now_ms)
echo "__EXEC_MS__:$((END-START))" 1>&2
exit $CODE
