Write a complete, self-contained C++17 program that renders a short 3D animation
entirely in code. No Blender, no assets, no textures, no external files.

## Scene

A small floating island at dusk: a vermilion torii gate, a cherry-blossom tree,
stone lanterns, drifting clouds, the sea below, a moon, falling petals.
Flat, toon-like shading is welcome. Prioritise composition, colour and motion
over detail count. This is a small taste test, not a showcase demo:
do NOT maximise polygon count or effect count. Small and polished wins.

You may choose the technique freely: procedural triangle meshes, SDF
raymarching in a fragment shader, or a hybrid. State your choice in a header
comment, together with your estimated triangle count (if any) and the main
per-frame cost drivers.

## Hard environment constraints (this will run exactly like this)

- Linux VM, NO GPU. Mesa llvmpipe software OpenGL 4.5 (Core Profile), ~1.5 CPUs.
- Headless: Xvfb provides DISPLAY. Use X11 + GLX pbuffer for the context.
- No GLFW, glad, GLM, or any GL/X11 headers are installed. Declare the few
  X11/GLX/OpenGL functions and constants you need by hand.
- It will be compiled with exactly:
  g++ -O2 -std=c++17 -o astra_scene main.cpp \
      /usr/lib/x86_64-linux-gnu/libGL.so.1 \
      /usr/lib/x86_64-linux-gnu/libGLX.so.0 \
      /usr/lib/x86_64-linux-gnu/libX11.so
- Known quirk: rendering into the pbuffer drawable and reading back fails
  (Mesa XPutImage BadMatch). Render into an FBO texture and glReadPixels that.
- GLSL: #version 330 core.

## Interface contract

- Usage: ./astra_scene <width> <height> <frames> <fps>
- Write raw RGB24 frames to stdout, top row first. Logs only to stderr.
- The animation loops seamlessly with period = frames / fps seconds.
  Drive all motion from fract(time / loopPeriod) phase. Deterministic:
  no rand() seeded by clock, no reading the system time for scene state.

## Performance budget (hard limits, software rendering)

- Target: 480x480, 120 frames, total render time under 90 seconds on
  llvmpipe. Aim for under ~300 ms/frame; 750 ms/frame is the ceiling.
- Triangles: at most 60,000 total. Draw calls: at most 24 per frame.
- Shadow map at most 1024x1024, or none. No compute shaders, no path tracing.
- Any per-pixel loop (raymarching etc.) at most 64 iterations.
- No file or network I/O, no system()/exec/fork, no extra threads.
  Only stdout (frames) and stderr (logs).

## Output format

- At most 750 lines of code.
- Reply with exactly one ```cpp code block containing the whole program,
  followed by a technical summary of at most 200 words: technique chosen,
  how the scene is built, and how you kept it inside the performance budget.
- Before answering, mentally compile it against the command above:
  every function declared, every GLSL variable typed, no missing includes.
