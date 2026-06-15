#!/bin/sh
set -e
# Copy pre-restored project + user code into /tmp (writable) and run there.
cp -r /opt/template/. /tmp/app/
cp /sandbox/Program.cs /tmp/app/Program.cs
cd /tmp/app

# Use shared compilation cache if available and writable
if [ -d /compile ] && [ -w /compile ]; then
    # Skip compilation if SKIP_COMPILE=1 and build exists in /compile
    if [ "$SKIP_COMPILE" = "1" ] && [ -f /compile/app.dll ]; then
        echo "SKIP_COMPILE: Using existing build from /compile" 1>&2
        cp -r /compile/* /tmp/app/bin/Release/net8.0/
    else
        # Compile to both /tmp and /compile for caching
        if ! dotnet build -c Release --no-restore -v quiet > /tmp/build.log 2>&1; then
            printf 'CE: ' 1>&2
            cat /tmp/build.log 1>&2
            exit 2
        fi
        # Try to cache, ignore permission errors
        cp -r /tmp/app/bin/Release/net8.0/* /compile/ 2>/dev/null || true
    fi
else
    # Fallback: compile only to /tmp
    if ! dotnet build -c Release --no-restore -v quiet > /tmp/build.log 2>&1; then
        printf 'CE: ' 1>&2
        cat /tmp/build.log 1>&2
        exit 2
    fi
fi

# Monotonic-ish millisecond clock (portable: pure shell + /proc/uptime, 10ms resolution)
now_ms() {
    read up _ < /proc/uptime
    sec=${up%.*}; cs=${up#*.}; cs=${cs#0}; [ -z "$cs" ] && cs=0
    echo $(( sec * 1000 + cs * 10 ))
}

# Run the built DLL directly (far lower startup than `dotnet run`).
DLL=/tmp/app/bin/Release/net8.0/app.dll

# Time only the actual program run, not compilation/runtime startup overhead.
set +e
START=$(now_ms)
if [ -f /sandbox/input.txt ]; then
    dotnet "$DLL" < /sandbox/input.txt
else
    dotnet "$DLL"
fi
CODE=$?
END=$(now_ms)
echo "__EXEC_MS__:$((END-START))" 1>&2
exit $CODE
