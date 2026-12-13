#!/bin/sh
# Build and render all three samples into out/.
#
#   ./scripts/render-all.sh          full render, same specs as media/*.mp4
#   ./scripts/render-all.sh quick    320x320, 24 frames each (smoke test)
#
# A virtual X server is started automatically when DISPLAY is unset.
set -eu
cd "$(dirname "$0")/.."
MODE="${1:-full}"
mkdir -p out

XVFB_PID=""
if [ -z "${DISPLAY:-}" ]; then
    Xvfb :99 -screen 0 800x600x24 -extension MIT-SHM >/dev/null 2>&1 &
    XVFB_PID=$!
    DISPLAY=:99
    export DISPLAY
    sleep 1
    trap 'kill "$XVFB_PID" 2>/dev/null || true' EXIT
fi

echo "== build =="
(cd sdf-raymarching && ./build.sh)
(cd procedural-mesh && ./build.sh)
g++ -O2 -std=c++17 -o astra/astra_scene astra/main.cpp \
    /usr/lib/x86_64-linux-gnu/libGL.so.1 \
    /usr/lib/x86_64-linux-gnu/libGLX.so.0 \
    /usr/lib/x86_64-linux-gnu/libX11.so

encode() {
    # $1 = raw size, $2 = fps, $3 = output file, $4 = scale filter or empty
    if [ -n "$4" ]; then
        ffmpeg -y -v error -f rawvideo -pix_fmt rgb24 -s "$1" -r "$2" -i - \
            -vf "$4" -c:v libx264 -pix_fmt yuv420p -crf 18 \
            -movflags +faststart "$3"
    else
        ffmpeg -y -v error -f rawvideo -pix_fmt rgb24 -s "$1" -r "$2" -i - \
            -c:v libx264 -pix_fmt yuv420p -crf 18 \
            -movflags +faststart "$3"
    fi
}

if [ "$MODE" = "quick" ]; then
    echo "== quick render: 320x320, 24 frames each =="
    timeout 300 ./sdf-raymarching/sdf_taste sdf-raymarching/scene.frag 320 320 24 24 \
        | encode 320x320 24 out/sdf-raymarching.mp4 ""
    timeout 300 ./procedural-mesh/mesh_taste 320 320 24 24 \
        | encode 320x320 24 out/procedural-mesh.mp4 ""
    timeout 300 ./astra/astra_scene 320 320 24 24 \
        | encode 320x320 24 out/astra.mp4 ""
else
    echo "== full render =="
    echo "-- SDF raymarching: 480x480, 144 frames (software GL, about a minute)"
    timeout 900 ./sdf-raymarching/sdf_taste sdf-raymarching/scene.frag 480 480 144 24 \
        | encode 480x480 24 out/sdf-raymarching.mp4 "scale=720:720:flags=lanczos"
    echo "-- procedural mesh: 720x720, 144 frames"
    timeout 600 ./procedural-mesh/mesh_taste 720 720 144 24 \
        | encode 720x720 24 out/procedural-mesh.mp4 ""
    echo "-- Astra: 480x480, 120 frames"
    timeout 600 ./astra/astra_scene 480 480 120 24 \
        | encode 480x480 24 out/astra.mp4 "scale=720:720:flags=lanczos"
fi

for name in sdf-raymarching procedural-mesh astra; do
    ffmpeg -y -v error -ss 0.5 -i "out/$name.mp4" -frames:v 1 "out/$name.png"
done
ls -l out/
echo "Done. Videos and posters are in out/."
