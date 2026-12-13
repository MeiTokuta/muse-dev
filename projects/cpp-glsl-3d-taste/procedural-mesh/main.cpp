// Procedural-mesh counterpart to ../sdf-raymarching.
// Same motif (floating island, torii, sakura at dusk), opposite technique:
// C++ generates explicit triangle meshes (boxes, cylinders, spheres, cones),
// GLSL does toon shading with a shadow map. No assets, no GLFW/glad/GLM.
// Frames go to stdout as raw RGB24; logs go to stderr.
// Usage: ./mesh_taste <width> <height> <frames> <fps> | ffmpeg ...
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <chrono>
#include <functional>
#include <string>
#include <vector>

// ---- minimal X11 / GLX declarations (same as sdf-raymarching) ----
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
void glGenBuffers(GLsizei, GLuint*);
void glBindBuffer(GLenum, GLuint);
void glBufferData(GLenum, long, const void*, GLenum);
void glVertexAttribPointer(GLuint, GLint, GLenum, unsigned char, GLsizei, const void*);
void glEnableVertexAttribArray(GLuint);
void glVertexAttribDivisor(GLuint, GLuint);
void glViewport(GLint, GLint, GLsizei, GLsizei);
void glClearColor(float, float, float, float);
void glClear(GLbitfield);
void glDrawArrays(GLenum, GLint, GLsizei);
void glDrawArraysInstanced(GLenum, GLint, GLsizei, GLsizei);
void glFinish();
void glReadPixels(GLint, GLint, GLsizei, GLsizei, GLenum, GLenum, void*);
GLint glGetUniformLocation(GLuint, const GLchar*);
void glUniform1f(GLint, float);
void glUniform1i(GLint, int);
void glUniform2f(GLint, float, float);
void glUniform3f(GLint, float, float, float);
void glUniformMatrix4fv(GLint, GLsizei, unsigned char, const float*);
const unsigned char* glGetString(GLenum);
GLenum glGetError();
void glPixelStorei(GLenum, GLint);
void glGenTextures(GLsizei, GLuint*);
void glBindTexture(GLenum, GLuint);
void glActiveTexture(GLenum);
void glTexImage2D(GLenum, GLint, GLint, GLsizei, GLsizei, GLint, GLenum, GLenum, const void*);
void glTexParameteri(GLenum, GLenum, GLint);
void glGenFramebuffers(GLsizei, GLuint*);
void glBindFramebuffer(GLenum, GLuint);
void glFramebufferTexture2D(GLenum, GLenum, GLenum, GLuint, GLint);
GLenum glCheckFramebufferStatus(GLenum);
void glGenRenderbuffers(GLsizei, GLuint*);
void glBindRenderbuffer(GLenum, GLuint);
void glRenderbufferStorage(GLenum, GLenum, GLsizei, GLsizei);
void glFramebufferRenderbuffer(GLenum, GLenum, GLenum, GLuint);
void glEnable(GLenum);
void glDisable(GLenum);
void glDepthFunc(GLenum);
void glDepthMask(unsigned char);
void glBlendFunc(GLenum, GLenum);
}
enum {
    GL_VERTEX_SHADER = 0x8B31, GL_FRAGMENT_SHADER = 0x8B30,
    GL_COMPILE_STATUS = 0x8B81, GL_LINK_STATUS = 0x8B82,
    GL_COLOR_BUFFER_BIT = 0x4000, GL_DEPTH_BUFFER_BIT = 0x0100,
    GL_TRIANGLES = 0x0004, GL_RGB = 0x1907, GL_RGBA = 0x1908,
    GL_UNSIGNED_BYTE = 0x1401, GL_FLOAT = 0x1406,
    GL_VENDOR = 0x1F00, GL_RENDERER = 0x1F01, GL_VERSION = 0x1F02,
    GL_PACK_ALIGNMENT = 0x0D05,
    GL_TEXTURE_2D = 0x0DE1, GL_RGBA8 = 0x8058,
    GL_TEXTURE_MIN_FILTER = 0x2801, GL_TEXTURE_MAG_FILTER = 0x2800,
    GL_TEXTURE_WRAP_S = 0x2802, GL_TEXTURE_WRAP_T = 0x2803,
    GL_NEAREST = 0x2600, GL_LINEAR = 0x2601, GL_CLAMP_TO_EDGE = 0x812F,
    GL_TEXTURE0 = 0x84C0,
    GL_FRAMEBUFFER = 0x8D40, GL_COLOR_ATTACHMENT0 = 0x8CE0,
    GL_DEPTH_ATTACHMENT = 0x8D00, GL_FRAMEBUFFER_COMPLETE = 0x8CD5,
    GL_RENDERBUFFER = 0x8D41, GL_DEPTH_COMPONENT24 = 0x81A6,
    GL_DEPTH_COMPONENT = 0x1902,
    GL_ARRAY_BUFFER = 0x8892, GL_STATIC_DRAW = 0x88E4,
    GL_DEPTH_TEST = 0x0B71, GL_LEQUAL = 0x0203,
    GL_BLEND = 0x0BE2, GL_SRC_ALPHA = 0x0302, GL_ONE_MINUS_SRC_ALPHA = 0x0303,
};

// ---- tiny math ----
struct Vec3 {
    float x, y, z;
    Vec3 operator+(Vec3 o) const { return {x + o.x, y + o.y, z + o.z}; }
    Vec3 operator-(Vec3 o) const { return {x - o.x, y - o.y, z - o.z}; }
    Vec3 operator*(float s) const { return {x * s, y * s, z * s}; }
};
static float dot(Vec3 a, Vec3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static Vec3 cross(Vec3 a, Vec3 b) {
    return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x};
}
static Vec3 normalize(Vec3 a) { float l = std::sqrt(dot(a, a)); return a * (1.f / l); }

struct Mat4 { float m[16]; };  // column-major, like OpenGL
static Mat4 identity() {
    Mat4 r{};
    r.m[0] = r.m[5] = r.m[10] = r.m[15] = 1.f;
    return r;
}
static Mat4 mul(const Mat4& a, const Mat4& b) {
    Mat4 r{};
    for (int c = 0; c < 4; ++c)
        for (int row = 0; row < 4; ++row) {
            float s = 0;
            for (int k = 0; k < 4; ++k) s += a.m[k * 4 + row] * b.m[c * 4 + k];
            r.m[c * 4 + row] = s;
        }
    return r;
}
static Mat4 translate(float x, float y, float z) {
    Mat4 r = identity(); r.m[12] = x; r.m[13] = y; r.m[14] = z; return r;
}
static Mat4 scaleM(float x, float y, float z) {
    Mat4 r = identity(); r.m[0] = x; r.m[5] = y; r.m[10] = z; return r;
}
static Mat4 rotX(float a) {
    Mat4 r = identity(); float c = std::cos(a), s = std::sin(a);
    r.m[5] = c; r.m[6] = s; r.m[9] = -s; r.m[10] = c; return r;
}
static Mat4 rotY(float a) {
    Mat4 r = identity(); float c = std::cos(a), s = std::sin(a);
    r.m[0] = c; r.m[2] = -s; r.m[8] = s; r.m[10] = c; return r;
}
static Mat4 rotZ(float a) {
    Mat4 r = identity(); float c = std::cos(a), s = std::sin(a);
    r.m[0] = c; r.m[1] = s; r.m[4] = -s; r.m[5] = c; return r;
}
static Mat4 perspective(float fovy, float aspect, float zn, float zf) {
    Mat4 r{};
    float f = 1.f / std::tan(fovy / 2);
    r.m[0] = f / aspect; r.m[5] = f;
    r.m[10] = (zf + zn) / (zn - zf); r.m[11] = -1.f;
    r.m[14] = 2 * zf * zn / (zn - zf);
    return r;
}
static Mat4 ortho(float l, float rgt, float b, float t, float zn, float zf) {
    Mat4 r = identity();
    r.m[0] = 2 / (rgt - l); r.m[5] = 2 / (t - b); r.m[10] = -2 / (zf - zn);
    r.m[12] = -(rgt + l) / (rgt - l);
    r.m[13] = -(t + b) / (t - b);
    r.m[14] = -(zf + zn) / (zf - zn);
    return r;
}
static Mat4 lookAt(Vec3 eye, Vec3 target, Vec3 up) {
    Vec3 f = normalize(target - eye);
    Vec3 r = normalize(cross(f, up));
    Vec3 u = cross(r, f);
    Mat4 m = identity();
    m.m[0] = r.x; m.m[4] = r.y; m.m[8] = r.z;
    m.m[1] = u.x; m.m[5] = u.y; m.m[9] = u.z;
    m.m[2] = -f.x; m.m[6] = -f.y; m.m[10] = -f.z;
    m.m[12] = -dot(r, eye); m.m[13] = -dot(u, eye); m.m[14] = dot(f, eye);
    return m;
}
static Vec3 xform(const Mat4& m, Vec3 p) {
    return {m.m[0] * p.x + m.m[4] * p.y + m.m[8] * p.z + m.m[12],
            m.m[1] * p.x + m.m[5] * p.y + m.m[9] * p.z + m.m[13],
            m.m[2] * p.x + m.m[6] * p.y + m.m[10] * p.z + m.m[14]};
}

// ---- mesh builder: non-indexed triangle soup, position+color+material ----
struct Mesh {
    std::vector<float> v;  // 7 floats per vertex
    Mat4 cur = identity();
    int faceCount = 0;
    void vert(Vec3 p, Vec3 c, float mat) {
        Vec3 w = xform(cur, p);
        v.insert(v.end(), {w.x, w.y, w.z, c.x, c.y, c.z, mat});
    }
    void tri(Vec3 a, Vec3 b, Vec3 c, Vec3 col, float mat = 0.f) {
        vert(a, col, mat); vert(b, col, mat); vert(c, col, mat);
        ++faceCount;
    }
    void quad(Vec3 a, Vec3 b, Vec3 c, Vec3 d, Vec3 col, float mat = 0.f) {
        tri(a, b, c, col, mat); tri(a, c, d, col, mat);
    }
    void with(const Mat4& m, const std::function<void()>& fn) {
        Mat4 saved = cur;
        cur = mul(cur, m);
        fn();
        cur = saved;
    }
    // deterministic per-face colour jitter, for the faceted look
    Vec3 jitter(Vec3 c, float amt = 0.05f) {
        unsigned h = unsigned(faceCount) * 2654435761u;
        float f = 1.f + amt * (float(h >> 24) / 127.5f - 1.f);
        return c * f;
    }
    void box(Vec3 center, Vec3 size, Vec3 col, float mat = 0.f) {
        Vec3 h = size * 0.5f;
        Vec3 p[8];
        for (int i = 0; i < 8; ++i)
            p[i] = {center.x + ((i & 1) ? h.x : -h.x),
                    center.y + ((i & 2) ? h.y : -h.y),
                    center.z + ((i & 4) ? h.z : -h.z)};
        static const int f[6][4] = {{0,1,3,2},{5,4,6,7},{4,0,2,6},
                                    {1,5,7,3},{2,3,7,6},{4,5,1,0}};
        for (auto& q : f) quad(p[q[0]], p[q[1]], p[q[2]], p[q[3]], col, mat);
    }
    void cylinder(Vec3 a, Vec3 b, float r1, float r2, int seg, Vec3 col,
                  float mat = 0.f, bool caps = true) {
        Vec3 axis = normalize(b - a);
        Vec3 u = normalize(cross(axis, std::fabs(axis.y) < 0.9f ? Vec3{0,1,0} : Vec3{1,0,0}));
        Vec3 w = cross(axis, u);
        for (int i = 0; i < seg; ++i) {
            float t0 = 2 * float(M_PI) * i / seg, t1 = 2 * float(M_PI) * (i + 1) / seg;
            Vec3 d0 = u * std::cos(t0) + w * std::sin(t0);
            Vec3 d1 = u * std::cos(t1) + w * std::sin(t1);
            quad(a + d0 * r1, a + d1 * r1, b + d1 * r2, b + d0 * r2, jitter(col), mat);
            if (caps) {
                tri(a, a + d1 * r1, a + d0 * r1, col, mat);
                tri(b, b + d0 * r2, b + d1 * r2, col, mat);
            }
        }
    }
    void sphere(Vec3 center, Vec3 radii, int seg, int rings, Vec3 col, float mat = 0.f) {
        auto pt = [&](int i, int j) {
            float th = 2 * float(M_PI) * i / seg;
            float ph = float(M_PI) * j / rings;
            return Vec3{center.x + radii.x * std::sin(ph) * std::cos(th),
                        center.y + radii.y * std::cos(ph),
                        center.z + radii.z * std::sin(ph) * std::sin(th)};
        };
        for (int j = 0; j < rings; ++j)
            for (int i = 0; i < seg; ++i)
                quad(pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1),
                     jitter(col, 0.07f), mat);
    }
};

// materials: 0 normal, 1 sea, 2 lantern glow, 3 cloud
static const Vec3 RED{0.78f, 0.23f, 0.16f}, STONE{0.62f, 0.63f, 0.66f},
    GRASS{0.35f, 0.60f, 0.34f}, ROCK{0.52f, 0.44f, 0.40f},
    SAKURA{0.96f, 0.72f, 0.79f}, TRUNK{0.36f, 0.25f, 0.20f},
    GLOW{1.00f, 0.72f, 0.38f}, CLOUD{0.97f, 0.89f, 0.89f};

static Mesh buildIsland() {
    Mesh m;
    // grass cap + faceted rock underside (ring loft with jitter)
    m.sphere({0, 0.02f, 0}, {2.45f, 0.52f, 2.45f}, 24, 10, GRASS);
    {
        const float ringY[] = {0.15f, -0.70f, -1.50f, -2.30f};
        const float ringR[] = {2.18f, 1.55f, 0.85f, 0.05f};
        const int seg = 11;
        auto pt = [&](int ring, int i) {
            float th = 2 * float(M_PI) * i / seg;
            unsigned h = unsigned(ring * 31 + i * 7) * 2654435761u;
            float jr = 1.f + 0.08f * (float(h >> 24) / 127.5f - 1.f);
            return Vec3{ringR[ring] * jr * std::cos(th), ringY[ring],
                        ringR[ring] * jr * std::sin(th)};
        };
        for (int r = 0; r < 3; ++r)
            for (int i = 0; i < seg; ++i)
                m.quad(pt(r, i), pt(r, i + 1), pt(r + 1, i + 1), pt(r + 1, i),
                       m.jitter(ROCK * (1.f - 0.10f * r), 0.08f));
    }
    // stepping stones
    m.cylinder({0, 0.40f, 0.55f}, {0, 0.52f, 0.55f}, 0.42f, 0.42f, 10, STONE);
    m.cylinder({0.05f, 0.34f, 1.15f}, {0.05f, 0.46f, 1.15f}, 0.42f, 0.42f, 10, STONE);
    m.cylinder({-0.05f, 0.26f, 1.70f}, {-0.05f, 0.38f, 1.70f}, 0.42f, 0.42f, 10, STONE);
    // torii: pillars + segmented, slightly arched kasagi
    const float tz = -0.25f;
    for (int s = -1; s <= 1; s += 2)
        m.box({s * 1.02f, 1.35f, tz}, {0.30f, 2.70f, 0.30f}, RED);
    for (int i = 0; i < 9; ++i) {
        float x = -2.0f + 0.5f * i;
        float y = 2.92f + 0.10f * (x / 2.1f) * (x / 2.1f);
        float slope = std::atan(0.20f * x / (2.1f * 2.1f));
        m.with(mul(translate(x, y, tz), rotZ(slope)),
               [&] { m.box({0, 0, 0}, {0.52f, 0.26f, 0.48f}, RED); });
    }
    m.box({0, 2.66f, tz}, {3.36f, 0.22f, 0.40f}, RED);   // shimaki
    m.box({0, 2.02f, tz}, {3.00f, 0.20f, 0.28f}, RED);   // nuki
    m.box({0, 2.34f, tz}, {0.18f, 0.48f, 0.20f}, RED);   // gakuzuka
    // sakura tree
    m.cylinder({-1.65f, 0.10f, -0.85f}, {-1.55f, 1.15f, -0.85f}, 0.16f, 0.11f, 8, TRUNK);
    m.cylinder({-1.55f, 1.05f, -0.85f}, {-2.00f, 1.70f, -0.90f}, 0.09f, 0.05f, 7, TRUNK);
    m.cylinder({-1.55f, 1.10f, -0.85f}, {-1.15f, 1.75f, -0.80f}, 0.09f, 0.05f, 7, TRUNK);
    m.sphere({-1.60f, 2.20f, -0.85f}, {0.85f, 0.85f, 0.85f}, 12, 8, SAKURA);
    m.sphere({-2.15f, 1.90f, -0.80f}, {0.60f, 0.60f, 0.60f}, 10, 7, SAKURA);
    m.sphere({-1.05f, 2.00f, -0.90f}, {0.62f, 0.62f, 0.62f}, 10, 7, SAKURA);
    m.sphere({-1.60f, 2.70f, -0.85f}, {0.55f, 0.55f, 0.55f}, 10, 7, SAKURA);
    // stone lanterns
    for (int s = -1; s <= 1; s += 2) {
        m.with(translate(s * 1.75f, 0.25f, 0.85f), [&] {
            m.box({0, 0.10f, 0}, {0.44f, 0.20f, 0.44f}, STONE);
            m.cylinder({0, 0.15f, 0}, {0, 0.70f, 0}, 0.09f, 0.09f, 8, STONE);
            m.box({0, 0.88f, 0}, {0.38f, 0.32f, 0.38f}, GLOW, 2.f);
            m.with(rotY(float(M_PI) / 4),
                   [&] { m.cylinder({0, 1.04f, 0}, {0, 1.36f, 0}, 0.50f, 0.06f, 4, STONE, 0.f, false); });
            m.sphere({0, 1.44f, 0}, {0.08f, 0.08f, 0.08f}, 8, 6, STONE);
        });
    }
    return m;
}

static Mesh buildCloud() {
    Mesh m;
    m.sphere({0, 0, 0}, {1.15f, 0.34f, 0.62f}, 14, 8, CLOUD, 3.f);
    m.sphere({0.75f, 0.10f, 0}, {0.72f, 0.28f, 0.50f}, 12, 8, CLOUD, 3.f);
    m.sphere({-0.75f, -0.06f, 0}, {0.66f, 0.26f, 0.48f}, 12, 8, CLOUD, 3.f);
    return m;
}

static Mesh buildSea() {
    Mesh m;
    const int seg = 48;
    for (int i = 0; i < seg; ++i) {
        float t0 = 2 * float(M_PI) * i / seg, t1 = 2 * float(M_PI) * (i + 1) / seg;
        m.tri({0, -3.40f, 0},
              {60 * std::cos(t0), -3.40f, 60 * std::sin(t0)},
              {60 * std::cos(t1), -3.40f, 60 * std::sin(t1)},
              {0.14f, 0.40f, 0.48f}, 1.f);
    }
    return m;
}

// ---- shaders ----
static const char* MESH_VERT = R"(
#version 330 core
layout(location=0) in vec3 aPos;
layout(location=1) in vec3 aColor;
layout(location=2) in float aMat;
uniform mat4 uMVP;
uniform mat4 uModel;
uniform mat4 uLightMVP;
out vec3 vWorld; out vec3 vColor; out float vMat; out vec4 vLightPos;
void main(){
    vec4 wp = uModel * vec4(aPos, 1.0);
    vWorld = wp.xyz; vColor = aColor; vMat = aMat;
    vLightPos = uLightMVP * wp;
    gl_Position = uMVP * vec4(aPos, 1.0);
}
)";
static const char* MESH_FRAG = R"(
#version 330 core
in vec3 vWorld; in vec3 vColor; in float vMat; in vec4 vLightPos;
uniform vec3 uCamPos;
uniform float uTime;
uniform float uLoop;
uniform sampler2D uShadowMap;
out vec4 fragColor;
float shadowFactor(float bias){
    vec3 p = vLightPos.xyz / vLightPos.w * 0.5 + 0.5;
    if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0 || p.z > 1.0) return 1.0;
    float lit = 0.0;
    vec2 texel = vec2(1.0 / 2048.0);
    for (int x = -1; x <= 1; ++x)
        for (int y = -1; y <= 1; ++y) {
            float d = texture(uShadowMap, p.xy + vec2(x, y) * texel).r;
            lit += (p.z - bias <= d) ? 1.0 : 0.0;
        }
    return lit / 9.0;
}
void main(){
    // flat shading from screen-space derivatives: no normal attribute needed
    vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
    vec3 viewDir = normalize(uCamPos - vWorld);
    if (dot(n, viewDir) < 0.0) n = -n;
    float ph = fract(uTime / uLoop);
    vec3 alb = vColor;
    if (vMat == 1.0) {  // sea: procedural rings
        n = normalize(vec3(0.07 * sin(vWorld.x * 2.6 + ph * 12.566), 1.0,
                           0.07 * cos(vWorld.z * 2.6 - ph * 12.566)));
        float ring = 0.5 + 0.5 * sin(length(vWorld.xz) * 1.35 - ph * 25.133);
        alb = mix(vec3(0.12, 0.35, 0.44), vec3(0.17, 0.44, 0.51),
                  smoothstep(0.35, 0.65, ring));
    }
    vec3 lig = normalize(vec3(-0.52, 0.72, 0.38));
    float diff = clamp(dot(n, lig), 0.0, 1.0);
    float bands = 0.34 + 0.33 * smoothstep(0.08, 0.28, diff)
                       + 0.33 * smoothstep(0.55, 0.80, diff);
    float bias = 0.003 + 0.010 * (1.0 - diff);
    if (vMat == 1.0) bias = 0.014;
    float sh = shadowFactor(bias);
    if (vMat == 3.0) sh = mix(sh, 1.0, 0.75);
    vec3 amb = mix(vec3(0.32, 0.30, 0.42), vec3(0.55, 0.55, 0.62), 0.5 + 0.5 * n.y);
    vec3 col = alb * (amb + vec3(1.05, 0.82, 0.62) * bands * sh);
    if (vMat == 1.0) {
        float spec = pow(max(dot(reflect(-lig, n), viewDir), 0.0), 70.0);
        col += vec3(1.0, 0.80, 0.55) * spec * 0.9;
    }
    if (vMat == 2.0) {  // lantern glow
        float flicker = 0.12 * sin(ph * 37.7 + vWorld.x * 10.0);
        col = alb * (1.55 + flicker);
    }
    float fres = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);
    col += vec3(0.95, 0.55, 0.60) * fres * 0.28;
    float dist = length(uCamPos - vWorld);
    float fog = 1.0 - exp(-0.035 * max(dist - 9.0, 0.0));
    col = mix(col, vec3(0.95, 0.64, 0.48), fog);
    fragColor = vec4(col, 1.0);
}
)";
static const char* DEPTH_VERT = R"(
#version 330 core
layout(location=0) in vec3 aPos;
uniform mat4 uMVP;
void main(){ gl_Position = uMVP * vec4(aPos, 1.0); }
)";
static const char* DEPTH_FRAG = "#version 330 core\nvoid main(){}\n";
static const char* SKY_VERT = R"(
#version 330 core
out vec2 vUv;
void main(){
    vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
    vUv = p * 2.0 - 1.0;
    gl_Position = vec4(vUv, 1.0, 1.0);
}
)";
static const char* SKY_FRAG = R"(
#version 330 core
in vec2 vUv;
uniform mat4 uInvViewProj;
out vec4 fragColor;
float hash21(vec2 p){
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
}
void main(){
    vec4 far4 = uInvViewProj * vec4(vUv, 1.0, 0.0);
    vec3 rd = normalize(far4.xyz);
    float h = clamp(rd.y, -1.0, 1.0);
    vec3 col = mix(vec3(0.98, 0.62, 0.42), vec3(0.36, 0.42, 0.66), smoothstep(-0.05, 0.35, h));
    col = mix(col, vec3(0.16, 0.20, 0.42), smoothstep(0.30, 0.85, h));
    vec3 moonDir = normalize(vec3(-0.38, 0.20, -0.86));
    float md = dot(rd, moonDir);
    col += vec3(1.0, 0.85, 0.62) * pow(max(md, 0.0), 90.0) * 0.55;
    col = mix(col, vec3(0.99, 0.94, 0.82), smoothstep(0.9982, 0.9988, md));
    vec2 g = floor(vUv * 60.0);
    float star = step(0.992, hash21(g));
    star *= smoothstep(0.35, 0.0, length(fract(vUv * 60.0) - 0.5));
    col += vec3(0.9, 0.93, 1.0) * star * smoothstep(0.15, 0.55, h) * 0.8;
    fragColor = vec4(col, 1.0);
}
)";
// instanced grass tufts / flower dots on the island
static const char* TUFT_VERT = R"(
#version 330 core
layout(location=0) in vec3 aPos;
layout(location=1) in vec4 aOffset;   // xyz + scale
layout(location=2) in vec3 aColor;
uniform mat4 uViewProj;
uniform mat4 uLightMVP;
uniform float uBobY;
out vec3 vWorld; out vec3 vColor; out float vMat; out vec4 vLightPos;
void main(){
    vec3 wp = aOffset.xyz + aPos * aOffset.w + vec3(0.0, uBobY, 0.0);
    vWorld = wp; vColor = aColor; vMat = 0.0;
    vLightPos = uLightMVP * vec4(wp, 1.0);
    gl_Position = uViewProj * vec4(wp, 1.0);
}
)";
// instanced billboard petals, animated entirely in the vertex shader
static const char* PETAL_VERT = R"(
#version 330 core
layout(location=0) in vec2 aPos;
uniform mat4 uViewProj;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform float uTime;
uniform float uLoop;
out vec2 vLocal;
float hash(float n){ return fract(sin(n) * 43758.5453); }
void main(){
    float id = float(gl_InstanceID);
    float ph = fract(uTime / uLoop);
    float cycle = fract(ph + hash(id * 1.31));
    vec3 center = vec3(-3.4 + 6.8 * hash(id * 2.17) + cycle * 1.2
                       + 0.3 * sin(ph * 12.566 + id),
                       3.6 - 6.4 * cycle,
                       -1.5 + 3.5 * hash(id * 3.71));
    float ra = ph * 12.566 + id * 2.39;
    float c = cos(ra), s = sin(ra);
    vec2 local = mat2(c, -s, s, c) * aPos;
    float size = 0.035 + 0.04 * hash(id * 4.13);
    vec3 wp = center + (uCamRight * local.x * 1.8 + uCamUp * local.y) * size;
    vLocal = aPos;
    gl_Position = uViewProj * vec4(wp, 1.0);
}
)";
static const char* PETAL_FRAG = R"(
#version 330 core
in vec2 vLocal;
out vec4 fragColor;
void main(){
    if (length(vLocal) > 1.0) discard;
    fragColor = vec4(0.99, 0.76, 0.82, 0.9);
}
)";
// final grade pass (vignette + gamma), shared look with the SDF version
static const char* GRADE_FRAG = R"(
#version 330 core
in vec2 vUv;
uniform sampler2D uTex;
out vec4 fragColor;
void main(){
    vec3 col = texture(uTex, vUv * 0.5 + 0.5).rgb;
    col *= 1.0 - 0.22 * dot(vUv, vUv);
    col = pow(clamp(col, 0.0, 1.0), vec3(0.92));
    fragColor = vec4(col, 1.0);
}
)";

// ---- GL helpers ----
static GLuint compile(GLenum type, const char* src, const char* name) {
    GLuint sh = glCreateShader(type);
    glShaderSource(sh, 1, &src, nullptr);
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
static GLuint program(const char* vs, const char* fs, const char* name) {
    GLuint p = glCreateProgram();
    glAttachShader(p, compile(GL_VERTEX_SHADER, vs, name));
    glAttachShader(p, compile(GL_FRAGMENT_SHADER, fs, name));
    glLinkProgram(p);
    GLint ok = 0;
    glGetProgramiv(p, GL_LINK_STATUS, &ok);
    if (!ok) {
        char log[4096];
        glGetProgramInfoLog(p, sizeof log, nullptr, log);
        std::fprintf(stderr, "%s link error:\n%s\n", name, log);
        std::exit(1);
    }
    return p;
}
static void uniMat(GLuint p, const char* name, const Mat4& m) {
    glUniformMatrix4fv(glGetUniformLocation(p, name), 1, 0, m.m);
}
struct GpuMesh {
    GLuint vao = 0, vbo = 0;
    GLsizei verts = 0;
};
static GpuMesh uploadMesh(const Mesh& m) {
    GpuMesh g;
    g.verts = GLsizei(m.v.size() / 7);
    glGenVertexArrays(1, &g.vao);
    glBindVertexArray(g.vao);
    glGenBuffers(1, &g.vbo);
    glBindBuffer(GL_ARRAY_BUFFER, g.vbo);
    glBufferData(GL_ARRAY_BUFFER, long(m.v.size() * sizeof(float)), m.v.data(), GL_STATIC_DRAW);
    glVertexAttribPointer(0, 3, GL_FLOAT, 0, 7 * 4, nullptr);
    glEnableVertexAttribArray(0);
    glVertexAttribPointer(1, 3, GL_FLOAT, 0, 7 * 4, reinterpret_cast<void*>(3 * 4));
    glEnableVertexAttribArray(1);
    glVertexAttribPointer(2, 1, GL_FLOAT, 0, 7 * 4, reinterpret_cast<void*>(6 * 4));
    glEnableVertexAttribArray(2);
    return g;
}
static GLuint makeFbo(int w, int h, GLuint& colorTex, bool depthTexOnly,
                      GLuint& depthTex) {
    GLuint fbo = 0;
    glGenFramebuffers(1, &fbo);
    glBindFramebuffer(GL_FRAMEBUFFER, fbo);
    if (depthTexOnly) {
        glGenTextures(1, &depthTex);
        glBindTexture(GL_TEXTURE_2D, depthTex);
        glTexImage2D(GL_TEXTURE_2D, 0, GL_DEPTH_COMPONENT24, w, h, 0,
                     GL_DEPTH_COMPONENT, GL_UNSIGNED_BYTE, nullptr);
        glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MIN_FILTER, GL_LINEAR);
        glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MAG_FILTER, GL_LINEAR);
        glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_WRAP_S, GL_CLAMP_TO_EDGE);
        glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_WRAP_T, GL_CLAMP_TO_EDGE);
        glFramebufferTexture2D(GL_FRAMEBUFFER, GL_DEPTH_ATTACHMENT, GL_TEXTURE_2D, depthTex, 0);
    } else {
        glGenTextures(1, &colorTex);
        glBindTexture(GL_TEXTURE_2D, colorTex);
        glTexImage2D(GL_TEXTURE_2D, 0, GL_RGBA8, w, h, 0, GL_RGBA, GL_UNSIGNED_BYTE, nullptr);
        glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MIN_FILTER, GL_NEAREST);
        glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MAG_FILTER, GL_NEAREST);
        glFramebufferTexture2D(GL_FRAMEBUFFER, GL_COLOR_ATTACHMENT0, GL_TEXTURE_2D, colorTex, 0);
        GLuint rb = 0;
        glGenRenderbuffers(1, &rb);
        glBindRenderbuffer(GL_RENDERBUFFER, rb);
        glRenderbufferStorage(GL_RENDERBUFFER, GL_DEPTH_COMPONENT24, w, h);
        glFramebufferRenderbuffer(GL_FRAMEBUFFER, GL_DEPTH_ATTACHMENT, GL_RENDERBUFFER, rb);
    }
    if (glCheckFramebufferStatus(GL_FRAMEBUFFER) != GL_FRAMEBUFFER_COMPLETE) {
        std::fprintf(stderr, "FBO incomplete\n");
        std::exit(1);
    }
    return fbo;
}

int main(int argc, char** argv) {
    if (argc < 5) {
        std::fprintf(stderr, "usage: %s <w> <h> <frames> <fps>\n", argv[0]);
        return 1;
    }
    int W = std::atoi(argv[1]), H = std::atoi(argv[2]);
    int frames = std::atoi(argv[3]);
    double fps = std::atof(argv[4]);
    double loopSec = frames / fps;

    Display* dpy = XOpenDisplay(nullptr);
    if (!dpy) { std::fprintf(stderr, "XOpenDisplay failed (need Xvfb?)\n"); return 1; }
    int screen = XDefaultScreen(dpy);
    int fbAttribs[] = {
        GLX_RENDER_TYPE, GLX_RGBA_BIT, GLX_DRAWABLE_TYPE, GLX_PBUFFER_BIT,
        GLX_RED_SIZE, 8, GLX_GREEN_SIZE, 8, GLX_BLUE_SIZE, 8, GLX_ALPHA_SIZE, 8,
        GLX_DEPTH_SIZE, 0, GLX_DOUBLEBUFFER, 0, 0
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
        int ctxAttribs[] = {GLX_CONTEXT_MAJOR_VERSION_ARB, 3,
                            GLX_CONTEXT_MINOR_VERSION_ARB, 3,
                            GLX_CONTEXT_PROFILE_MASK_ARB, GLX_CONTEXT_CORE_PROFILE_BIT_ARB, 0};
        ctx = createCtxAttribs(dpy, cfg, nullptr, 1, ctxAttribs);
    }
    if (!ctx) ctx = glXCreateNewContext(dpy, cfg, GLX_RGBA_TYPE, nullptr, 1);
    int pbAttribs[] = {GLX_PBUFFER_WIDTH, W, GLX_PBUFFER_HEIGHT, H, 0};
    GLXPbuffer pbuffer = glXCreatePbuffer(dpy, cfg, pbAttribs);
    if (!ctx || !pbuffer || !glXMakeContextCurrent(dpy, pbuffer, pbuffer, ctx)) {
        std::fprintf(stderr, "context / pbuffer failed\n");
        return 1;
    }
    std::fprintf(stderr, "GL: %s | %s | %s\n",
                 glGetString(GL_VENDOR), glGetString(GL_RENDERER), glGetString(GL_VERSION));

    // scene geometry, generated once on the CPU
    Mesh island = buildIsland(), cloud = buildCloud(), sea = buildSea();
    std::fprintf(stderr, "triangles: island=%d cloud=%d sea=%d\n",
                 island.faceCount, cloud.faceCount, sea.faceCount);
    GpuMesh gIsland = uploadMesh(island), gCloud = uploadMesh(cloud), gSea = uploadMesh(sea);

    // instanced tufts: one small cone, scattered over the island
    GLuint tuftVao = 0;
    int tuftCount = 0;
    int tuftVerts = 0;
    {
        Mesh cone;
        cone.cylinder({0, 0, 0}, {0, 0.16f, 0}, 0.055f, 0.005f, 5, {1, 1, 1});
        std::vector<float> geo;
        for (size_t i = 0; i < cone.v.size(); i += 7)
            geo.insert(geo.end(), {cone.v[i], cone.v[i + 1], cone.v[i + 2]});
        std::vector<float> inst;  // offset xyz, scale, color rgb
        unsigned rng = 12345;
        auto rnd = [&] { rng = rng * 1664525u + 1013904223u; return float(rng >> 8) / 16777216.f; };
        while (tuftCount < 160) {
            float r = 2.25f * std::sqrt(rnd());
            float th = 2 * float(M_PI) * rnd();
            float x = r * std::cos(th), z = r * std::sin(th);
            if (std::fabs(x) < 0.6f && z > 0.1f) continue;              // path
            if (std::fabs(std::fabs(x) - 1.02f) < 0.3f && std::fabs(z + 0.25f) < 0.3f) continue;
            float y = 0.02f + 0.52f * std::sqrt(std::max(0.f, 1.f - (r / 2.45f) * (r / 2.45f))) - 0.03f;
            Vec3 col = rnd() < 0.18f ? Vec3{0.98f, 0.75f, 0.82f}
                                     : GRASS * (0.85f + 0.4f * rnd());
            inst.insert(inst.end(), {x, y, z, 0.8f + 0.7f * rnd(), col.x, col.y, col.z});
            ++tuftCount;
        }
        glGenVertexArrays(1, &tuftVao);
        glBindVertexArray(tuftVao);
        GLuint buf = 0;
        glGenBuffers(1, &buf);
        glBindBuffer(GL_ARRAY_BUFFER, buf);
        glBufferData(GL_ARRAY_BUFFER, long(geo.size() * 4), geo.data(), GL_STATIC_DRAW);
        glVertexAttribPointer(0, 3, GL_FLOAT, 0, 0, nullptr);
        glEnableVertexAttribArray(0);
        glGenBuffers(1, &buf);
        glBindBuffer(GL_ARRAY_BUFFER, buf);
        glBufferData(GL_ARRAY_BUFFER, long(inst.size() * 4), inst.data(), GL_STATIC_DRAW);
        glVertexAttribPointer(1, 4, GL_FLOAT, 0, 7 * 4, nullptr);
        glEnableVertexAttribArray(1);
        glVertexAttribDivisor(1, 1);
        glVertexAttribPointer(2, 3, GL_FLOAT, 0, 7 * 4, reinterpret_cast<void*>(4 * 4));
        glEnableVertexAttribArray(2);
        glVertexAttribDivisor(2, 1);
        tuftVerts = cone.faceCount * 3;
        std::fprintf(stderr, "instanced tufts: %d (cone tris=%d)\n", tuftCount, cone.faceCount);
    }
    // instanced petals: one quad, positions from gl_InstanceID in the shader
    GLuint petalVao = 0;
    const int petalCount = 45;
    {
        float quad[] = {-1,-1, 1,-1, 1,1, -1,-1, 1,1, -1,1};
        glGenVertexArrays(1, &petalVao);
        glBindVertexArray(petalVao);
        GLuint buf = 0;
        glGenBuffers(1, &buf);
        glBindBuffer(GL_ARRAY_BUFFER, buf);
        glBufferData(GL_ARRAY_BUFFER, sizeof quad, quad, GL_STATIC_DRAW);
        glVertexAttribPointer(0, 2, GL_FLOAT, 0, 0, nullptr);
        glEnableVertexAttribArray(0);
    }
    GLuint emptyVao = 0;
    glGenVertexArrays(1, &emptyVao);

    GLuint progMesh = program(MESH_VERT, MESH_FRAG, "mesh");
    GLuint progDepth = program(DEPTH_VERT, DEPTH_FRAG, "depth");
    GLuint progSky = program(SKY_VERT, SKY_FRAG, "sky");
    GLuint progTuft = program(TUFT_VERT, MESH_FRAG, "tuft");
    GLuint progPetal = program(PETAL_VERT, PETAL_FRAG, "petal");
    GLuint progGrade = program(SKY_VERT, GRADE_FRAG, "grade");

    GLuint sceneTex = 0, shadowTex = 0, dummy = 0;
    GLuint sceneFbo = makeFbo(W, H, sceneTex, false, dummy);
    GLuint shadowFbo = makeFbo(2048, 2048, dummy, true, shadowTex);
    GLuint outTex = 0;
    GLuint outFbo = makeFbo(W, H, outTex, false, dummy);
    glPixelStorei(GL_PACK_ALIGNMENT, 1);

    Vec3 lig = normalize({-0.52f, 0.72f, 0.38f});
    Mat4 lightVP = mul(ortho(-7, 7, -7, 7, 1, 32),
                       lookAt(lig * 14.f, {0, 0, 0}, {0, 1, 0}));

    std::vector<unsigned char> pixels(size_t(W) * H * 3), flipped(pixels.size());
    auto t0 = std::chrono::steady_clock::now();
    for (int i = 0; i < frames; ++i) {
        double time = i / fps;
        float ph = float(std::fmod(time / loopSec, 1.0));
        float ang = 2 * float(M_PI) * ph;
        float bobY = 0.12f * std::sin(ang);

        float a = 0.32f * std::sin(ang);
        Vec3 camPos{std::sin(a) * 8.8f, 2.85f + 0.28f * std::sin(ang + 1.3f),
                    std::cos(a) * 8.8f};
        Mat4 view = lookAt(camPos, {0, 0.85f, 0}, {0, 1, 0});
        // fov chosen to roughly match the SDF version's framing
        Mat4 proj = perspective(2 * std::atan(1 / 1.62f), float(W) / H, 0.1f, 80.f);
        Mat4 viewProj = mul(proj, view);
        Mat4 islandModel = translate(0, bobY, 0);
        Mat4 cloudModels[3];
        for (int c = 0; c < 3; ++c)
            cloudModels[c] = translate(-3.4f + c * 3.4f + 0.35f * std::sin(ang + c * 2.1f),
                                       -1.15f - 0.30f * std::sin(c * 2.7f),
                                       -2.0f + c * 0.8f);

        // 1) shadow map pass
        glBindFramebuffer(GL_FRAMEBUFFER, shadowFbo);
        glViewport(0, 0, 2048, 2048);
        glClear(GL_DEPTH_BUFFER_BIT);
        glEnable(GL_DEPTH_TEST);
        glDepthFunc(GL_LEQUAL);
        glUseProgram(progDepth);
        auto drawDepth = [&](const GpuMesh& g, const Mat4& model) {
            uniMat(progDepth, "uMVP", mul(lightVP, model));
            glBindVertexArray(g.vao);
            glDrawArrays(GL_TRIANGLES, 0, g.verts);
        };
        drawDepth(gIsland, islandModel);
        for (auto& cm : cloudModels) drawDepth(gCloud, cm);

        // 2) scene pass: sky, then meshes, tufts, petals
        glBindFramebuffer(GL_FRAMEBUFFER, sceneFbo);
        glViewport(0, 0, W, H);
        glClearColor(0, 0, 0, 1);
        glClear(GL_COLOR_BUFFER_BIT | GL_DEPTH_BUFFER_BIT);
        glDisable(GL_DEPTH_TEST);
        glDepthMask(0);
        glUseProgram(progSky);
        {
            // inverse view-proj via adjugate-free approach: rebuild from basis.
            // Cheaper: pass a matrix that maps NDC ray to world direction using
            // camera basis + fov, encoded as columns.
            Vec3 fw = normalize(Vec3{0, 0.85f, 0} - camPos);
            Vec3 rt = normalize(cross(fw, {0, 1, 0}));
            Vec3 up = cross(rt, fw);
            float tanHalf = 1 / 1.62f;
            Mat4 inv = identity();
            Vec3 cx = rt * (tanHalf * float(W) / H), cy = up * tanHalf;
            inv.m[0] = cx.x; inv.m[1] = cx.y; inv.m[2] = cx.z;
            inv.m[4] = cy.x; inv.m[5] = cy.y; inv.m[6] = cy.z;
            inv.m[8] = fw.x; inv.m[9] = fw.y; inv.m[10] = fw.z;
            inv.m[12] = camPos.x; inv.m[13] = camPos.y; inv.m[14] = camPos.z;
            uniMat(progSky, "uInvViewProj", inv);
        }
        glBindVertexArray(emptyVao);
        glDrawArrays(GL_TRIANGLES, 0, 3);
        glDepthMask(1);
        glEnable(GL_DEPTH_TEST);

        glActiveTexture(GL_TEXTURE0);
        glBindTexture(GL_TEXTURE_2D, shadowTex);
        glUseProgram(progMesh);
        glUniform1i(glGetUniformLocation(progMesh, "uShadowMap"), 0);
        glUniform3f(glGetUniformLocation(progMesh, "uCamPos"), camPos.x, camPos.y, camPos.z);
        glUniform1f(glGetUniformLocation(progMesh, "uTime"), float(time));
        glUniform1f(glGetUniformLocation(progMesh, "uLoop"), float(loopSec));
        auto drawMesh = [&](const GpuMesh& g, const Mat4& model) {
            uniMat(progMesh, "uMVP", mul(viewProj, model));
            uniMat(progMesh, "uModel", model);
            uniMat(progMesh, "uLightMVP", lightVP);
            glBindVertexArray(g.vao);
            glDrawArrays(GL_TRIANGLES, 0, g.verts);
        };
        drawMesh(gSea, identity());
        drawMesh(gIsland, islandModel);
        for (auto& cm : cloudModels) drawMesh(gCloud, cm);

        glUseProgram(progTuft);
        glUniform1i(glGetUniformLocation(progTuft, "uShadowMap"), 0);
        glUniform3f(glGetUniformLocation(progTuft, "uCamPos"), camPos.x, camPos.y, camPos.z);
        glUniform1f(glGetUniformLocation(progTuft, "uTime"), float(time));
        glUniform1f(glGetUniformLocation(progTuft, "uLoop"), float(loopSec));
        uniMat(progTuft, "uViewProj", viewProj);
        uniMat(progTuft, "uLightMVP", lightVP);
        glUniform1f(glGetUniformLocation(progTuft, "uBobY"), bobY);
        glBindVertexArray(tuftVao);
        glDrawArraysInstanced(GL_TRIANGLES, 0, tuftVerts, tuftCount);

        glEnable(GL_BLEND);
        glBlendFunc(GL_SRC_ALPHA, GL_ONE_MINUS_SRC_ALPHA);
        glDepthMask(0);
        glUseProgram(progPetal);
        uniMat(progPetal, "uViewProj", viewProj);
        Vec3 fw = normalize(Vec3{0, 0.85f, 0} - camPos);
        Vec3 rt = normalize(cross(fw, {0, 1, 0}));
        Vec3 up = cross(rt, fw);
        glUniform3f(glGetUniformLocation(progPetal, "uCamRight"), rt.x, rt.y, rt.z);
        glUniform3f(glGetUniformLocation(progPetal, "uCamUp"), up.x, up.y, up.z);
        glUniform1f(glGetUniformLocation(progPetal, "uTime"), float(time));
        glUniform1f(glGetUniformLocation(progPetal, "uLoop"), float(loopSec));
        glBindVertexArray(petalVao);
        glDrawArraysInstanced(GL_TRIANGLES, 0, 6, petalCount);
        glDepthMask(1);
        glDisable(GL_BLEND);

        // 3) grade pass into the output FBO, then read back
        glBindFramebuffer(GL_FRAMEBUFFER, outFbo);
        glViewport(0, 0, W, H);
        glDisable(GL_DEPTH_TEST);
        glUseProgram(progGrade);
        glActiveTexture(GL_TEXTURE0);
        glBindTexture(GL_TEXTURE_2D, sceneTex);
        glUniform1i(glGetUniformLocation(progGrade, "uTex"), 0);
        glBindVertexArray(emptyVao);
        glDrawArrays(GL_TRIANGLES, 0, 3);
        glFinish();
        glReadPixels(0, 0, W, H, GL_RGB, GL_UNSIGNED_BYTE, pixels.data());
        size_t row = size_t(W) * 3;
        for (int y = 0; y < H; ++y)
            std::memcpy(&flipped[size_t(y) * row], &pixels[size_t(H - 1 - y) * row], row);
        std::fwrite(flipped.data(), 1, flipped.size(), stdout);
        if (i % 48 == 0) std::fprintf(stderr, "frame %d/%d\n", i, frames);
    }
    std::fflush(stdout);
    double sec = std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count();
    std::fprintf(stderr, "done: %d frames in %.2f s (%.1f ms/frame), glGetError=0x%x\n",
                 frames, sec, sec * 1000 / frames, glGetError());

    glXMakeContextCurrent(dpy, 0, 0, nullptr);
    glXDestroyPbuffer(dpy, pbuffer);
    glXDestroyContext(dpy, ctx);
    XCloseDisplay(dpy);
    return 0;
}
