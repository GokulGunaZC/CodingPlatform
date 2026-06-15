#!/bin/sh

# Monotonic-ish millisecond clock (portable: pure shell + /proc/uptime, 10ms resolution)
now_ms() {
    read up _ < /proc/uptime
    sec=${up%.*}; cs=${up#*.}; cs=${cs#0}; [ -z "$cs" ] && cs=0
    echo $(( sec * 1000 + cs * 10 ))
}

# Time only the actual program run, not interpreter/container startup overhead.
START=$(now_ms)
if [ -f /sandbox/input.txt ]; then
    node /sandbox/main.js < /sandbox/input.txt
else
    node /sandbox/main.js
fi
CODE=$?
END=$(now_ms)
echo "__EXEC_MS__:$((END-START))" 1>&2
exit $CODE
