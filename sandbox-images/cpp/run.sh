#!/bin/sh
set -e
cp /sandbox/main.cpp /tmp/main.cpp
cd /tmp

# Use shared compilation cache if available and writable
if [ -d /compile ] && [ -w /compile ]; then
    # Skip compilation if SKIP_COMPILE=1 and main binary exists in /compile
    if [ "$SKIP_COMPILE" = "1" ] && [ -f /compile/main ]; then
        echo "SKIP_COMPILE: Using existing main binary from /compile" 1>&2
        cp /compile/main /tmp/main
        chmod +x /tmp/main
    else
        # Compile to both /tmp and /compile for caching
        if ! g++ -O2 -std=c++20 -static-libstdc++ -o /tmp/main /tmp/main.cpp 2> /tmp/compile.err; then
            printf 'CE: ' 1>&2
            cat /tmp/compile.err 1>&2
            exit 2
        fi
        chmod +x /tmp/main
        # Try to cache, ignore permission errors
        cp /tmp/main /compile/main 2>/dev/null || true
    fi
else
    # Fallback: compile only to /tmp
    if ! g++ -O2 -std=c++20 -static-libstdc++ -o /tmp/main /tmp/main.cpp 2> /tmp/compile.err; then
        printf 'CE: ' 1>&2
        cat /tmp/compile.err 1>&2
        exit 2
    fi
    chmod +x /tmp/main
fi

# Monotonic-ish millisecond clock (portable: pure shell + /proc/uptime, 10ms resolution)
now_ms() {
    read up _ < /proc/uptime
    sec=${up%.*}; cs=${up#*.}; cs=${cs#0}; [ -z "$cs" ] && cs=0
    echo $(( sec * 1000 + cs * 10 ))
}

# Time only the actual program run, not compilation overhead.
set +e
START=$(now_ms)
if [ -f /sandbox/input.txt ]; then
    /tmp/main < /sandbox/input.txt
else
    /tmp/main
fi
CODE=$?
END=$(now_ms)
echo "__EXEC_MS__:$((END-START))" 1>&2
exit $CODE
