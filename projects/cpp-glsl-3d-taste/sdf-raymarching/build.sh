#!/bin/sh
# No GLFW/glad/GLM and no GL headers on this VM: link the runtime
# libraries directly and declare the few functions we use by hand.
set -e
cd "$(dirname "$0")"
g++ -O2 -std=c++17 -Wall -o sdf_taste main.cpp \
    /usr/lib/x86_64-linux-gnu/libGL.so.1 \
    /usr/lib/x86_64-linux-gnu/libGLX.so.0 \
    /usr/lib/x86_64-linux-gnu/libX11.so
