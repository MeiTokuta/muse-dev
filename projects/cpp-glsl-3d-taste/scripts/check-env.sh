#!/bin/sh
# Check whether this machine can build and render the three samples.
# Nothing is installed or modified; missing pieces are only reported.
set -u

fail=0
check_cmd() {
    if command -v "$1" >/dev/null 2>&1; then
        printf 'ok      %s\n' "$1"
    else
        printf 'MISSING %s\n' "$1"
        fail=1
    fi
}
check_lib() {
    if [ -e "$1" ]; then
        printf 'ok      %s\n' "$1"
    else
        printf 'MISSING %s\n' "$1"
        fail=1
    fi
}

echo "== commands =="
check_cmd g++
check_cmd ffmpeg
check_cmd Xvfb
check_cmd timeout

echo "== runtime libraries (linked directly; no headers needed) =="
check_lib /usr/lib/x86_64-linux-gnu/libGL.so.1
check_lib /usr/lib/x86_64-linux-gnu/libGLX.so.0
check_lib /usr/lib/x86_64-linux-gnu/libX11.so

echo "== versions =="
g++ --version 2>/dev/null | head -1
ffmpeg -version 2>/dev/null | head -1
uname -srm

if [ "$fail" -ne 0 ]; then
    echo
    echo "Some pieces are missing. On Ubuntu, the usual packages are:"
    echo "  g++ ffmpeg xvfb libgl1 libglx0 libx11-6 libgl1-mesa-dri"
    echo "See docs/environment.md for the environment these samples were made in."
    exit 1
fi
echo
echo "Environment looks ready. Try: ./scripts/render-all.sh quick"
