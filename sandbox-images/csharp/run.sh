#!/bin/sh
set -e
# Copy pre-restored project + user code into /tmp (writable) and run there.
cp -r /home/runner/template/. /tmp/app/
cp /sandbox/Program.cs /tmp/app/Program.cs
cd /tmp/app
if ! dotnet build -c Release --no-restore -v quiet > /tmp/build.log 2>&1; then
    printf 'CE: ' 1>&2
    cat /tmp/build.log 1>&2
    exit 2
fi
exec dotnet run -c Release --no-build --no-restore --project /tmp/app
