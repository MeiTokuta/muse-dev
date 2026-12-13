// Minimal C++ host for a GLSL SDF raymarching scene.
// No GLFW / glad / GLM: X11 + GLX pbuffer (headless) and raw OpenGL,
// with the few declarations we need written out by hand.
// Frames go to stdout as raw RGB24; logs go to stderr.
// Usage: ./sdf_taste <scene.frag> <width> <height> <frames> <fps> | ffmpeg ...
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <string>
#include <vector>

// ---- minimal X11 / GLX declarations ----
struct Display;
using XID = unsigned long;
using GLXFBConfig = void*;
using GLXContext = void*;
using GLXPbuffer = XID;
extern "C" {
Display* XOpenDisplay(const char*);
int XCloseDisplay(Display*);
int XDefaultScreen(Display*);
int XFree(void*);
GLXFBConfig* glXChooseFBConfig(Display*, int, const int*, int*);
GLXContext glXCreateNewContext(Display*, GLXFBConfig, int, GLXContext, int);
GLXPbuffer glXCreatePbuffer(Display*, GLXFBConfig, const int*);
int glXMakeContextCurrent(Display*, XID, XID, GLXContext);
void (*glXGetProcAddress(const unsigned char*))();
void glXDestroyPbuffer(Display*, GLXPbuffer);
void glXDestroyContext(Display*, GLXContext);
}
enum {
    GLX_RGBA_BIT = 0x1, GLX_PBUFFER_BIT = 0x4,
    GLX_RENDER_TYPE = 0x8011, GLX_DRAWABLE_TYPE = 0x8010,
    GLX_RED_SIZE = 8, GLX_GREEN_SIZE = 9, GLX_BLUE_SIZE = 10, GLX_ALPHA_SIZE = 11,
    GLX_DEPTH_SIZE = 12, GLX_DOUBLEBUFFER = 5,
    GLX_PBUFFER_WIDTH = 0x8041, GLX_PBUFFER_HEIGHT = 0x8042,
    GLX_RGBA_TYPE = 0x8014,
    GLX_CONTEXT_MAJOR_VERSION_ARB = 0x2091,
    GLX_CONTEXT_MINOR_VERSION_ARB = 0x2092,
    GLX_CONTEXT_PROFILE_MASK_ARB = 0x9126,
    GLX_CONTEXT_CORE_PROFILE_BIT_ARB = 0x1,
};

// ---- minimal OpenGL declarations ----
using GLenum = unsigned int;
using GLuint = unsigned int;
using GLint = int;
using GLsizei = int;
using GLchar = char;
using GLboolean = unsigned char;
using GLbitfield = unsigned int;
extern "C" {
GLuint glCreateShader(GLenum);
void glShaderSource(GLuint, GLsizei, const GLchar* const*, const GLint*);
void glCompileShader(GLuint);
void glGetShaderiv(GLuint, GLenum, GLint*);
void glGetShaderInfoLog(GLuint, GLsizei, GLsizei*, GLchar*);
GLuint glCreateProgram();
void glAttachShader(GLuint, GLuint);
void glLinkProgram(GLuint);
void glGetProgramiv(GLuint, GLenum, GLint*);
void glGetProgramInfoLog(GLuint, GLsizei, GLsizei*, GLchar*);
void glUseProgram(GLuint);
void glGenVertexArrays(GLsizei, GLuint*);
void glBindVertexArray(GLuint);
void glViewport(GLint, GLint, GLsizei, GLsizei);
void glClearColor(float, float, float, float);
void glClear(GLbitfield);
void glDrawArrays(GLenum, GLint, GLsizei);
void glFinish();
void glReadPixels(GLint, GLint, GLsizei, GLsizei, GLenum, GLenum, void*);
GLint glGetUniformLocation(GLuint, const GLchar*);
void glUniform1f(GLint, float);
void glUniform2f(GLint, float, float);
const unsigned char* glGetString(GLenum);
void glGenTextures(GLsizei, GLuint*);
void glBindTexture(GLenum, GLuint);
void glTexImage2D(GLenum, GLint, GLint, GLsizei, GLsizei, GLint, GLenum, GLenum, const void*);
void glTexParameteri(GLenum, GLenum, GLint);
void glGenFramebuffers(GLsizei, GLuint*);
void glBindFramebuffer(GLenum, GLuint);
void glFramebufferTexture2D(GLenum, GLenum, GLenum, GLuint, GLint);
GLenum glCheckFramebufferStatus(GLenum);
GLenum glGetError();
}
enum {
    GL_VERTEX_SHADER = 0x8B31, GL_FRAGMENT_SHADER = 0x8B30,
    GL_COMPILE_STATUS = 0x8B81, GL_LINK_STATUS = 0x8B82,
    GL_COLOR_BUFFER_BIT = 0x4000, GL_TRIANGLES = 0x0004,
    GL_RGB = 0x1907, GL_UNSIGNED_BYTE = 0x1401,
    GL_VENDOR = 0x1F00, GL_RENDERER = 0x1F01, GL_VERSION = 0x1F02,
    GL_PACK_ALIGNMENT = 0x0D05,
    GL_TEXTURE_2D = 0x0DE1, GL_RGBA8 = 0x8058, GL_RGBA = 0x1908,
    GL_TEXTURE_MIN_FILTER = 0x2801, GL_TEXTURE_MAG_FILTER = 0x2800,
    GL_NEAREST = 0x2600,
    GL_FRAMEBUFFER = 0x8D40, GL_COLOR_ATTACHMENT0 = 0x8CE0,
    GL_FRAMEBUFFER_COMPLETE = 0x8CD5,
};
extern "C" void glPixelStorei(GLenum, GLint);

static std::string readFile(const char* path) {
    FILE* f = std::fopen(path, "rb");
    if (!f) { std::fprintf(stderr, "cannot open %s\n", path); std::exit(1); }
    std::string s;
    char buf[8192];
    size_t n;
    while ((n = std::fread(buf, 1, sizeof buf, f)) > 0) s.append(buf, n);
    std::fclose(f);
    return s;
}

static GLuint compile(GLenum type, const std::string& src, const char* name) {
    GLuint sh = glCreateShader(type);
    const char* p = src.c_str();
    glShaderSource(sh, 1, &p, nullptr);
    glCompileShader(sh);
    GLint ok = 0;
    glGetShaderiv(sh, GL_COMPILE_STATUS, &ok);
    if (!ok) {
        char log[4096];
        glGetShaderInfoLog(sh, sizeof log, nullptr, log);
        std::fprintf(stderr, "%s shader error:\n%s\n", name, log);
        std::exit(1);
    }
    return sh;
}

int main(int argc, char** argv) {
    if (argc < 6) {
        std::fprintf(stderr, "usage: %s <scene.frag> <w> <h> <frames> <fps>\n", argv[0]);
        return 1;
    }
    const char* fragPath = argv[1];
    int W = std::atoi(argv[2]), H = std::atoi(argv[3]);
    int frames = std::atoi(argv[4]);
    double fps = std::atof(argv[5]);

    Display* dpy = XOpenDisplay(nullptr);
    if (!dpy) { std::fprintf(stderr, "XOpenDisplay failed (need Xvfb?)\n"); return 1; }
    int screen = XDefaultScreen(dpy);

    int fbAttribs[] = {
        GLX_RENDER_TYPE, GLX_RGBA_BIT,
        GLX_DRAWABLE_TYPE, GLX_PBUFFER_BIT,
        GLX_RED_SIZE, 8, GLX_GREEN_SIZE, 8, GLX_BLUE_SIZE, 8, GLX_ALPHA_SIZE, 8,
        GLX_DEPTH_SIZE, 0, GLX_DOUBLEBUFFER, 0,
        0
    };
    int nCfg = 0;
    GLXFBConfig* cfgs = glXChooseFBConfig(dpy, screen, fbAttribs, &nCfg);
    if (!cfgs || nCfg == 0) { std::fprintf(stderr, "no FBConfig\n"); return 1; }
    GLXFBConfig cfg = cfgs[0];
    XFree(cfgs);

    using CreateCtxAttribs = GLXContext (*)(Display*, GLXFBConfig, GLXContext, int, const int*);
    auto createCtxAttribs = reinterpret_cast<CreateCtxAttribs>(
        glXGetProcAddress(reinterpret_cast<const unsigned char*>("glXCreateContextAttribsARB")));
    GLXContext ctx = nullptr;
    if (createCtxAttribs) {
        int ctxAttribs[] = {
            GLX_CONTEXT_MAJOR_VERSION_ARB, 3,
            GLX_CONTEXT_MINOR_VERSION_ARB, 3,
            GLX_CONTEXT_PROFILE_MASK_ARB, GLX_CONTEXT_CORE_PROFILE_BIT_ARB,
            0
        };
        ctx = createCtxAttribs(dpy, cfg, nullptr, 1, ctxAttribs);
    }
    if (!ctx) ctx = glXCreateNewContext(dpy, cfg, GLX_RGBA_TYPE, nullptr, 1);
    if (!ctx) { std::fprintf(stderr, "context creation failed\n"); return 1; }

    int pbAttribs[] = { GLX_PBUFFER_WIDTH, W, GLX_PBUFFER_HEIGHT, H, 0 };
    GLXPbuffer pbuffer = glXCreatePbuffer(dpy, cfg, pbAttribs);
    if (!pbuffer || !glXMakeContextCurrent(dpy, pbuffer, pbuffer, ctx)) {
        std::fprintf(stderr, "pbuffer / makeCurrent failed\n");
        return 1;
    }
    std::fprintf(stderr, "GL: %s | %s | %s\n",
                 glGetString(GL_VENDOR), glGetString(GL_RENDERER), glGetString(GL_VERSION));

    // Fullscreen triangle generated from gl_VertexID; no vertex buffers at all.
    const char* vertSrc =
        "#version 330 core\n"
        "void main(){\n"
        "  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));\n"
        "  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);\n"
        "}\n";
    GLuint prog = glCreateProgram();
    glAttachShader(prog, compile(GL_VERTEX_SHADER, vertSrc, "vertex"));
    glAttachShader(prog, compile(GL_FRAGMENT_SHADER, readFile(fragPath), "fragment"));
    glLinkProgram(prog);
    GLint linked = 0;
    glGetProgramiv(prog, GL_LINK_STATUS, &linked);
    if (!linked) {
        char log[4096];
        glGetProgramInfoLog(prog, sizeof log, nullptr, log);
        std::fprintf(stderr, "link error:\n%s\n", log);
        return 1;
    }
    glUseProgram(prog);
    GLuint vao = 0;
    glGenVertexArrays(1, &vao);
    glBindVertexArray(vao);
    glViewport(0, 0, W, H);
    glPixelStorei(GL_PACK_ALIGNMENT, 1);

    // Render into an FBO texture, not the pbuffer drawable itself:
    // Mesa's XPutImage readback path rejects the pbuffer visual.
    GLuint tex = 0, fbo = 0;
    glGenTextures(1, &tex);
    glBindTexture(GL_TEXTURE_2D, tex);
    glTexImage2D(GL_TEXTURE_2D, 0, GL_RGBA8, W, H, 0, GL_RGBA, GL_UNSIGNED_BYTE, nullptr);
    glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MIN_FILTER, GL_NEAREST);
    glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MAG_FILTER, GL_NEAREST);
    glGenFramebuffers(1, &fbo);
    glBindFramebuffer(GL_FRAMEBUFFER, fbo);
    glFramebufferTexture2D(GL_FRAMEBUFFER, GL_COLOR_ATTACHMENT0, GL_TEXTURE_2D, tex, 0);
    if (glCheckFramebufferStatus(GL_FRAMEBUFFER) != GL_FRAMEBUFFER_COMPLETE) {
        std::fprintf(stderr, "FBO incomplete\n");
        return 1;
    }

    GLint uTime = glGetUniformLocation(prog, "uTime");
    GLint uRes = glGetUniformLocation(prog, "uResolution");
    GLint uLoop = glGetUniformLocation(prog, "uLoop");
    glUniform2f(uRes, float(W), float(H));
    glUniform1f(uLoop, float(frames / fps));

    std::vector<unsigned char> pixels(size_t(W) * H * 3);
    std::vector<unsigned char> flipped(pixels.size());
    for (int i = 0; i < frames; ++i) {
        glUniform1f(uTime, float(i / fps));
        glClearColor(0.f, 0.f, 0.f, 1.f);
        glClear(GL_COLOR_BUFFER_BIT);
        glDrawArrays(GL_TRIANGLES, 0, 3);
        glFinish();
        glReadPixels(0, 0, W, H, GL_RGB, GL_UNSIGNED_BYTE, pixels.data());
        // GL rows are bottom-up; flip for ffmpeg.
        size_t row = size_t(W) * 3;
        for (int y = 0; y < H; ++y)
            std::memcpy(&flipped[size_t(y) * row], &pixels[size_t(H - 1 - y) * row], row);
        std::fwrite(flipped.data(), 1, flipped.size(), stdout);
        if (i % 30 == 0) std::fprintf(stderr, "frame %d/%d\n", i, frames);
    }
    std::fflush(stdout);
    std::fprintf(stderr, "done, glGetError=0x%x\n", glGetError());

    glXMakeContextCurrent(dpy, 0, 0, nullptr);
    glXDestroyPbuffer(dpy, pbuffer);
    glXDestroyContext(dpy, ctx);
    XCloseDisplay(dpy);
    return 0;
}
