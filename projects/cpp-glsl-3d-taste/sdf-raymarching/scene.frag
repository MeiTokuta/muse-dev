#version 330 core
// SDF raymarching scene: a floating island with a torii gate at dusk.
// Every object is a signed distance function; there are no meshes,
// no textures and no assets. Flat toon-ish shading on purpose.
out vec4 fragColor;
uniform float uTime;
uniform float uLoop;
uniform vec2 uResolution;

const float PI = 3.14159265;

// ---------- SDF primitives (after Inigo Quilez) ----------
float sdSphere(vec3 p, float r) { return length(p) - r; }

float sdEllipsoid(vec3 p, vec3 r) {
    float k0 = length(p / r);
    float k1 = length(p / (r * r));
    return k0 * (k0 - 1.0) / k1;
}

float sdRoundBox(vec3 p, vec3 b, float r) {
    vec3 q = abs(p) - b;
    return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
    vec3 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    return length(pa - ba * h) - r;
}

float sdRoundCone(vec3 p, vec3 a, vec3 b, float r1, float r2) {
    vec3 ba = b - a;
    float l2 = dot(ba, ba);
    float rr = r1 - r2;
    float a2 = l2 - rr * rr;
    float il2 = 1.0 / l2;
    vec3 pa = p - a;
    float y = dot(pa, ba);
    float z = y - l2;
    float x2 = dot(pa * l2 - ba * y, pa * l2 - ba * y);
    float y2 = y * y * l2;
    float z2 = z * z * l2;
    float k = sign(rr) * rr * rr * x2;
    if (sign(z) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2;
    if (sign(y) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1;
    return (sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
}

// capped cone: radius r1 at y=-h, r2 at y=+h, flat caps
float sdCappedCone(vec3 p, float h, float r1, float r2) {
    vec2 q = vec2(length(p.xz), p.y);
    vec2 k1 = vec2(r2, h);
    vec2 k2 = vec2(r2 - r1, 2.0 * h);
    vec2 ca = vec2(q.x - min(q.x, (q.y < 0.0) ? r1 : r2), abs(q.y) - h);
    vec2 cb = q - k1 + k2 * clamp(dot(k1 - q, k2) / dot(k2, k2), 0.0, 1.0);
    float sgn = (cb.x < 0.0 && ca.y < 0.0) ? -1.0 : 1.0;
    return sgn * sqrt(min(dot(ca, ca), dot(cb, cb)));
}

float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
}

vec2 opU(vec2 a, vec2 b) { return a.x < b.x ? a : b; }

vec3 rotZ(vec3 p, float a) {
    float c = cos(a), s = sin(a);
    return vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z);
}

// materials
const float M_GRASS = 1.0, M_ROCK = 2.0, M_TORII = 3.0, M_STONE = 4.0,
            M_GLOW = 5.0, M_SAKURA = 6.0, M_TRUNK = 7.0, M_CLOUD = 8.0,
            M_SEA = 9.0;

vec2 map(vec3 p) {
    float ph = fract(uTime / uLoop);
    float ang = 2.0 * PI * ph;
    vec3 q = p;
    q.y -= 0.12 * sin(ang);              // island bobbing
    vec2 d = vec2(1e5, 0.0);

    // island: grass cap + tapered rock underside
    d = opU(d, vec2(sdEllipsoid(q - vec3(0.0, 0.02, 0.0), vec3(2.45, 0.52, 2.45)), M_GRASS));
    float rock = sdCappedCone(q - vec3(0.0, -1.05, 0.0), 1.25, 0.10, 2.10) - 0.08;
    rock += 0.05 * sin(atan(q.z, q.x) * 7.0 + q.y * 2.0);   // faceting
    d = opU(d, vec2(rock, M_ROCK));

    // stepping stones
    d = opU(d, vec2(sdEllipsoid(q - vec3(0.0, 0.46, 0.55), vec3(0.42, 0.10, 0.30)), M_STONE));
    d = opU(d, vec2(sdEllipsoid(q - vec3(0.05, 0.40, 1.15), vec3(0.42, 0.10, 0.30)), M_STONE));
    d = opU(d, vec2(sdEllipsoid(q - vec3(-0.05, 0.32, 1.70), vec3(0.42, 0.10, 0.30)), M_STONE));

    // torii gate
    float tz = -0.25;
    for (int s = -1; s <= 1; s += 2) {
        float sx = float(s);
        d = opU(d, vec2(sdRoundBox(q - vec3(sx * 1.02, 1.35, tz), vec3(0.15, 1.35, 0.15), 0.05), M_TORII));
        // upturned kasagi tips
        vec3 tip = rotZ(q - vec3(sx * 1.94, 2.99, tz), -sx * 0.16);
        d = opU(d, vec2(sdRoundBox(tip, vec3(0.28, 0.11, 0.22), 0.05), M_TORII));
    }
    d = opU(d, vec2(sdRoundBox(q - vec3(0.0, 2.92, tz), vec3(1.95, 0.13, 0.24), 0.06), M_TORII)); // kasagi
    d = opU(d, vec2(sdRoundBox(q - vec3(0.0, 2.66, tz), vec3(1.68, 0.11, 0.20), 0.05), M_TORII)); // shimaki
    d = opU(d, vec2(sdRoundBox(q - vec3(0.0, 2.02, tz), vec3(1.50, 0.10, 0.14), 0.04), M_TORII)); // nuki
    d = opU(d, vec2(sdRoundBox(q - vec3(0.0, 2.34, tz), vec3(0.09, 0.24, 0.10), 0.03), M_TORII)); // gakuzuka

    // sakura tree
    d = opU(d, vec2(sdCapsule(q, vec3(-1.65, 0.10, -0.85), vec3(-1.55, 1.15, -0.85), 0.14), M_TRUNK));
    d = opU(d, vec2(sdCapsule(q, vec3(-1.55, 1.05, -0.85), vec3(-2.00, 1.70, -0.90), 0.08), M_TRUNK));
    d = opU(d, vec2(sdCapsule(q, vec3(-1.55, 1.10, -0.85), vec3(-1.15, 1.75, -0.80), 0.08), M_TRUNK));
    float fol = sdSphere(q - vec3(-1.60, 2.20, -0.85), 0.85);
    fol = smin(fol, sdSphere(q - vec3(-2.15, 1.90, -0.80), 0.60), 0.35);
    fol = smin(fol, sdSphere(q - vec3(-1.05, 2.00, -0.90), 0.62), 0.35);
    fol = smin(fol, sdSphere(q - vec3(-1.60, 2.70, -0.85), 0.55), 0.35);
    d = opU(d, vec2(fol, M_SAKURA));

    // stone lanterns
    for (int s = -1; s <= 1; s += 2) {
        vec3 l = q - vec3(float(s) * 1.75, 0.25, 0.85);
        d = opU(d, vec2(sdRoundBox(l - vec3(0.0, 0.10, 0.0), vec3(0.22, 0.10, 0.22), 0.03), M_STONE));
        d = opU(d, vec2(sdCapsule(l, vec3(0.0, 0.15, 0.0), vec3(0.0, 0.70, 0.0), 0.09), M_STONE));
        d = opU(d, vec2(sdRoundBox(l - vec3(0.0, 0.88, 0.0), vec3(0.19, 0.16, 0.19), 0.03), M_GLOW));
        d = opU(d, vec2(sdCappedCone(l - vec3(0.0, 1.18, 0.0), 0.16, 0.36, 0.06) - 0.02, M_STONE));
        d = opU(d, vec2(sdSphere(l - vec3(0.0, 1.42, 0.0), 0.08), M_STONE));
    }

    // drifting clouds (not attached to the island)
    for (int i = 0; i < 3; i++) {
        float fi = float(i);
        vec3 c = vec3(-3.4 + fi * 3.4 + 0.35 * sin(ang + fi * 2.1),
                      -1.15 - 0.30 * sin(fi * 2.7),
                      -2.0 + fi * 0.8);
        float cl = sdEllipsoid(p - c, vec3(1.15, 0.34, 0.62));
        cl = smin(cl, sdEllipsoid(p - c - vec3(0.75, 0.10, 0.0), vec3(0.72, 0.28, 0.50)), 0.30);
        cl = smin(cl, sdEllipsoid(p - c + vec3(0.75, -0.06, 0.0), vec3(0.66, 0.26, 0.48)), 0.30);
        d = opU(d, vec2(cl, M_CLOUD));
    }

    // sea
    d = opU(d, vec2(p.y + 3.40, M_SEA));
    return d;
}

vec3 calcNormal(vec3 p) {
    const vec2 e = vec2(1.0, -1.0) * 0.0018;
    return normalize(e.xyy * map(p + e.xyy).x + e.yyx * map(p + e.yyx).x +
                     e.yxy * map(p + e.yxy).x + e.xxx * map(p + e.xxx).x);
}

float softShadow(vec3 ro, vec3 rd) {
    float res = 1.0, t = 0.05;
    for (int i = 0; i < 24; i++) {
        float h = map(ro + rd * t).x;
        res = min(res, 10.0 * h / t);
        t += clamp(h, 0.03, 0.35);
        if (res < 0.01 || t > 18.0) break;
    }
    return clamp(res, 0.0, 1.0);
}

float calcAO(vec3 p, vec3 n) {
    float occ = 0.0, sca = 1.0;
    for (int i = 0; i < 4; i++) {
        float h = 0.04 + 0.10 * float(i);
        occ += (h - map(p + n * h).x) * sca;
        sca *= 0.75;
    }
    return clamp(1.0 - 1.6 * occ, 0.0, 1.0);
}

float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
}

vec3 albedo(float m, vec3 p) {
    float ph = fract(uTime / uLoop);
    if (m == M_GRASS) {
        float patch = step(0.5, hash21(floor(p.xz * 3.5)));
        return mix(vec3(0.33, 0.57, 0.33), vec3(0.38, 0.62, 0.35), patch);
    }
    if (m == M_ROCK) {
        float band = 0.5 + 0.5 * sin(p.y * 6.0 + sin(atan(p.z, p.x) * 3.0));
        return mix(vec3(0.42, 0.36, 0.34), vec3(0.58, 0.50, 0.44), band);
    }
    if (m == M_TORII)  return vec3(0.78, 0.23, 0.16);
    if (m == M_STONE)  return vec3(0.62, 0.63, 0.66);
    if (m == M_GLOW)   return vec3(1.00, 0.72, 0.38);
    if (m == M_SAKURA) {
        float n = hash21(floor(p.xy * 11.0) + floor(p.z * 11.0));
        return mix(vec3(0.95, 0.68, 0.76), vec3(0.98, 0.78, 0.84), n);
    }
    if (m == M_TRUNK) return vec3(0.36, 0.25, 0.20);
    if (m == M_CLOUD) return vec3(0.97, 0.88, 0.88);
    if (m == M_SEA) {
        float ring = 0.5 + 0.5 * sin(length(p.xz) * 1.35 - ph * 2.0 * PI * 2.0);
        float band = smoothstep(0.35, 0.65, ring);
        return mix(vec3(0.12, 0.35, 0.44), vec3(0.17, 0.44, 0.51), band);
    }
    return vec3(1.0);
}

vec3 skyColor(vec3 rd, vec2 uv) {
    float h = clamp(rd.y, -1.0, 1.0);
    vec3 col = mix(vec3(0.98, 0.62, 0.42), vec3(0.36, 0.42, 0.66), smoothstep(-0.05, 0.35, h));
    col = mix(col, vec3(0.16, 0.20, 0.42), smoothstep(0.30, 0.85, h));
    // moon
    vec3 moonDir = normalize(vec3(-0.38, 0.20, -0.86));
    float md = dot(rd, moonDir);
    col += vec3(1.0, 0.85, 0.62) * pow(max(md, 0.0), 90.0) * 0.55;          // glow
    col = mix(col, vec3(0.99, 0.94, 0.82), smoothstep(0.9982, 0.9988, md)); // disc
    // stars (screen-space, subtle)
    vec2 g = floor(uv * 60.0);
    float star = step(0.992, hash21(g));
    vec2 f = fract(uv * 60.0) - 0.5;
    star *= smoothstep(0.35, 0.0, length(f));
    col += vec3(0.9, 0.93, 1.0) * star * smoothstep(0.15, 0.55, h) * 0.8;
    return col;
}

void main() {
    vec2 uv = (2.0 * gl_FragCoord.xy - uResolution) / uResolution.y;
    float ph = fract(uTime / uLoop);
    float ang = 2.0 * PI * ph;

    // camera: gentle sway so the loop is seamless
    float a = 0.32 * sin(ang);
    vec3 ro = vec3(sin(a) * 8.8, 2.85 + 0.28 * sin(ang + 1.3), cos(a) * 8.8);
    vec3 ta = vec3(0.0, 0.85, 0.0);
    vec3 fw = normalize(ta - ro);
    vec3 rt = normalize(cross(fw, vec3(0.0, 1.0, 0.0)));
    vec3 up = cross(rt, fw);
    vec3 rd = normalize(fw * 1.62 + rt * uv.x + up * uv.y);

    // raymarch
    float t = 0.0;
    vec2 hit = vec2(-1.0);
    for (int i = 0; i < 64; i++) {
        vec3 p = ro + rd * t;
        vec2 d = map(p);
        if (d.x < 0.0012 * t + 0.0008) { hit = vec2(t, d.y); break; }
        t += d.x * 0.85;
        if (t > 45.0) break;
    }

    vec3 col;
    if (hit.x < 0.0) {
        col = skyColor(rd, uv);
    } else {
        vec3 p = ro + rd * hit.x;
        vec3 n = calcNormal(p);
        if (hit.y == M_SEA) {
            n = normalize(vec3(0.07 * sin(p.x * 2.6 + ang * 2.0), 1.0,
                               0.07 * cos(p.z * 2.6 - ang * 2.0)));
        }
        vec3 lig = normalize(vec3(-0.52, 0.72, 0.38));
        float diff = clamp(dot(n, lig), 0.0, 1.0);
        // toon bands for the flat look
        float bands = 0.34 + 0.33 * smoothstep(0.08, 0.28, diff)
                           + 0.33 * smoothstep(0.55, 0.80, diff);
        float sh = softShadow(p + n * 0.02, lig);
        if (hit.y == M_CLOUD) sh = mix(sh, 1.0, 0.75);
        float ao = calcAO(p, n);
        vec3 alb = albedo(hit.y, p);
        vec3 amb = mix(vec3(0.32, 0.30, 0.42), vec3(0.55, 0.55, 0.62), 0.5 + 0.5 * n.y);
        col = alb * (amb * ao + vec3(1.05, 0.82, 0.62) * bands * sh);
        // specular glint on the sea
        if (hit.y == M_SEA) {
            float spec = pow(max(dot(reflect(-lig, n), -rd), 0.0), 70.0);
            col += vec3(1.0, 0.80, 0.55) * spec * 0.9;
        }
        // lanterns glow from within
        if (hit.y == M_GLOW) {
            float flicker = 0.12 * sin(ang * 6.0 + p.x * 10.0);
            col = alb * (1.55 + flicker);
        }
        // pink rim light
        float fres = pow(1.0 - max(dot(n, -rd), 0.0), 3.0);
        col += vec3(0.95, 0.55, 0.60) * fres * 0.28;
        // distance fog toward the horizon colour
        float fog = 1.0 - exp(-0.030 * max(hit.x - 9.0, 0.0));
        col = mix(col, vec3(0.95, 0.64, 0.48), fog);
    }

    // falling sakura petals (screen-space overlay)
    for (int i = 0; i < 26; i++) {
        float fi = float(i);
        float seed = hash21(vec2(fi, 7.31));
        float cycle = fract(ph + seed);
        vec2 pos = vec2(-1.15 + 2.3 * hash21(vec2(fi, 3.17)) + cycle * 0.35
                        + 0.10 * sin(ang * 2.0 + seed * 40.0),
                        1.15 - 2.3 * cycle);
        vec2 d = uv - pos;
        float ra = ang * 2.0 + seed * 25.0;
        float c = cos(ra), s = sin(ra);
        d = mat2(c, -s, s, c) * d;
        float size = 0.55 + 0.7 * hash21(vec2(fi, 9.73));
        float e = length(d / (vec2(0.038, 0.021) * size)) - 1.0;
        float alpha = smoothstep(0.25, -0.25, e) * 0.9;
        col = mix(col, vec3(0.99, 0.76, 0.82), alpha);
    }

    // vignette + gentle grade
    col *= 1.0 - 0.22 * dot(uv, uv);
    col = pow(clamp(col, 0.0, 1.0), vec3(0.92));
    fragColor = vec4(col, 1.0);
}
