#!/bin/sh
set -e
cp /sandbox/main.cpp /tmp/main.cpp
cd /tmp
if ! g++ -O2 -std=c++20 -static-libstdc++ -o /tmp/main /tmp/main.cpp 2> /tmp/compile.err; then
    printf 'CE: ' 1>&2
    cat /tmp/compile.err 1>&2
    exit 2
fi
exec /tmp/main
