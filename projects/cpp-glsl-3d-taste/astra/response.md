```cpp
/*
    ASTRA — The Last Light of Spring
    C++17 / GLX / OpenGL 3.3 core, no external assets or headers.

    Technique: CPU-built, flat-shaded procedural triangle meshes, orthographic
    projection, and an analytic fragment shader for the sky, moon and sea.
    Approximately 14,000–19,000 triangles, four draw calls per frame.
    Main costs: 2x-resolution rasterization, the sky fragment shader, and
    synchronous FBO readback followed by a 2x2 RGB box resolve.
    No shadow map, raymarching, texture sampling or per-pixel loops.
*/
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <vector>
#include <algorithm>
#include <initializer_list>
#include <cstddef>

using U = unsigned int;
using I = int;
using F = float;
using Dpy = struct _XDisplay;
using Config = struct __GLXFBConfigRec*;
using Context = struct __GLXcontextRec*;
using Drawable = unsigned long;
using Proc = void(*)();

extern "C" {
Dpy* XOpenDisplay(const char*);
int XDefaultScreen(Dpy*);
int XCloseDisplay(Dpy*);
int XFree(void*);
Config* glXChooseFBConfig(Dpy*,int,const int*,int*);
Drawable glXCreatePbuffer(Dpy*,Config,const int*);
void glXDestroyPbuffer(Dpy*,Drawable);
Proc glXGetProcAddressARB(const unsigned char*);
int glXMakeContextCurrent(Dpy*,Drawable,Drawable,Context);
void glXDestroyContext(Dpy*,Context);
U glCreateShader(U);
void glShaderSource(U,I,const char* const*,const I*);
void glCompileShader(U);
void glGetShaderiv(U,U,I*);
void glGetShaderInfoLog(U,I,I*,char*);
U glCreateProgram();
void glAttachShader(U,U);
void glLinkProgram(U);
void glGetProgramiv(U,U,I*);
void glGetProgramInfoLog(U,I,I*,char*);
void glUseProgram(U);
I glGetUniformLocation(U,const char*);
void glUniform1i(I,I);
void glUniform1f(I,F);
void glUniform2f(I,F,F);
void glGenVertexArrays(I,U*);
void glBindVertexArray(U);
void glGenBuffers(I,U*);
void glBindBuffer(U,U);
void glBufferData(U,std::ptrdiff_t,const void*,U);
void glEnableVertexAttribArray(U);
void glVertexAttribPointer(U,I,U,unsigned char,I,const void*);
void glGenFramebuffers(I,U*);
void glBindFramebuffer(U,U);
U glCheckFramebufferStatus(U);
void glGenTextures(I,U*);
void glBindTexture(U,U);
void glTexParameteri(U,U,I);
void glTexImage2D(U,I,I,I,I,I,U,U,const void*);
void glFramebufferTexture2D(U,U,U,U,I);
void glGenRenderbuffers(I,U*);
void glBindRenderbuffer(U,U);
void glRenderbufferStorage(U,U,I,I);
void glFramebufferRenderbuffer(U,U,U,U);
void glViewport(I,I,I,I);
void glClear(U);
void glEnable(U);
void glDisable(U);
void glBlendFunc(U,U);
void glDrawArrays(U,I,I);
void glReadPixels(I,I,I,I,U,U,void*);
}

const char* vs = R"GLSL(#version 330 core
layout(location=0) in vec3 position;
layout(location=1) in vec4 colour;
uniform vec2 extent;
out vec2 p;
out vec4 ink;
void main(){
    p=position.xy;
    ink=colour;
    gl_Position=vec4(position.xy/extent,-position.z*0.075,1.0);
}
)GLSL";

const char* fs = R"GLSL(#version 330 core
in vec2 p;
in vec4 ink;
out vec4 frag;
uniform int background;
uniform float T;
float hash(vec2 q){
    vec3 r=fract(vec3(q.xyx)*vec3(.1031,.1030,.0973));
    r+=dot(r,r.yzx+33.33);
    return fract((r.x+r.y)*r.z);
}
void main(){
    if(background==0){frag=ink;return;}
    float x=p.x,y=p.y;
    vec2 moon=vec2(-3.01+.055*sin(T),3.12);
    float d=length(p-moon);
    vec3 c;
    if(y>-.67){
        c=mix(vec3(1.,.775,.570),vec3(.976,.488,.522),
              smoothstep(-.8,1.02,y));
        c=mix(c,vec3(.493,.322,.595),smoothstep(.45,3.03,y));
        c=mix(c,vec3(.106,.120,.309),smoothstep(2.35,5.38,y));
        c+=vec3(.245,.127,.048)*exp(-.68*d*d);
        c+=vec3(.19,.111,.042)*exp(-3.2*abs(d-.813));
        vec3 ivory=mix(vec3(1.,.819,.557),vec3(1.,.973,.805),
                       smoothstep(-.86,.64,y-moon.y));
        c=mix(c,ivory,1.-smoothstep(.807,.820,d));
    }else{
        float v=-.67-y;
        c=mix(vec3(.972,.557,.541),vec3(.501,.374,.577),
              smoothstep(0.,1.27,v));
        c=mix(c,vec3(.145,.237,.445),smoothstep(.65,3.43,v));
        c=mix(c,vec3(.072,.127,.291),smoothstep(2.9,5.1,v));
        float row=floor(v*43./(1.+.14*v));
        float h=hash(vec2(row,13.));
        float dx=x-moon.x+.13*sin(row*2.1+T)+.09*sin(T*2.+row);
        float shine=exp(-abs(dx)*1.95/(.6+.22*v));
        c+=vec3(.29,.124,.046)*shine;
        float cell=3.8/(.8+.23*v);
        float xx=x*cell+.31*sin(T+row*.81)+h*29.;
        float r=hash(vec2(floor(xx),row));
        float line=1.-smoothstep(.12,.46,abs(fract(xx)-.5));
        float sy=fract(v*43./(1.+.14*v));
        line*=1.-smoothstep(.09,.31,abs(sy-.46));
        c+=line*(r-.44)*vec3(.111,.093,.129);
        float sparkle=smoothstep(.42,.91,h+.14*sin(T*2.+row));
        c+=vec3(.66,.40,.17)*line*shine*sparkle*(.55+r);
    }
    frag=vec4(c,1.);
}
)GLSL";

void fail(const char* msg){
    std::fprintf(stderr,"%s\n",msg);
    std::exit(1);
}
U shader(U type,const char* source){
    U s=glCreateShader(type);
    glShaderSource(s,1,&source,nullptr);
    glCompileShader(s);
    I ok=0; glGetShaderiv(s,0x8B81,&ok);
    if(!ok){char b[4096]={};glGetShaderInfoLog(s,4095,nullptr,b);fail(b);}
    return s;
}
U program(){
    U p=glCreateProgram();
    glAttachShader(p,shader(0x8B31,vs));
    glAttachShader(p,shader(0x8B30,fs));
    glLinkProgram(p);
    I ok=0;glGetProgramiv(p,0x8B82,&ok);
    if(!ok){char b[4096]={};glGetProgramInfoLog(p,4095,nullptr,b);fail(b);}
    return p;
}

constexpr F PI=3.14159265359f, TAU=2*PI, G=-.77f;
F sn(F x){return std::sin(x);}
F cs(F x){return std::cos(x);}
F sat(F x){return std::max(0.f,std::min(1.f,x));}
F frac(F x){return x-std::floor(x);}
uint32_t seed;
F rnd(){
    seed=1664525u*seed+1013904223u;
    return F(seed>>8)*(1.f/16777216.f);
}
F rr(F a,F b){return a+(b-a)*rnd();}

struct V{
    F x=0,y=0,z=0;
    V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
    V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
    V operator*(F b)const{return {x*b,y*b,z*b};}
};
V operator*(F s,V v){return v*s;}
V mix(V a,V b,F t){return a+(b-a)*t;}
F dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
F len(V a){return std::sqrt(dot(a,a));}
V unit(V a){return a*(1.f/std::max(.000001f,len(a)));}
V C(U c){return V{F(c>>16),F((c>>8)&255),F(c&255)}*(1.f/255);}
const V Y{0,1,0}, X{1,0,0}, Z{0,0,1};
const V sun=unit(V{-.76f,.78f,.31f});
F T,cy,sy,cp,sp,bob,ex,ey;
bool paper=false;

V project(V a){
    F z=sy*a.x+cy*a.z;
    return {cy*a.x-sy*a.z,cp*a.y-sp*z+bob,sp*a.y+cp*z};
}
struct Vertex{V p,c;F a;};
std::vector<Vertex> mesh;
void vertex(V p,V c,F a=1){
    mesh.push_back({paper?p:project(p),c,a});
}
void tri(V a,V b,V c,V col,F alpha=1){
    vertex(a,col,alpha);vertex(b,col,alpha);vertex(c,col,alpha);
}
void quad(V a,V b,V c,V d,V col,F alpha=1){
    tri(a,b,c,col,alpha);tri(a,c,d,col,alpha);
}
V shade(V c,V n){
    F l=dot(n,sun);
    return c*(.66f+.39f*std::max(0.f,l)+.08f*std::max(0.f,n.z))
          +C(0x110e24)*sat(-l);
}
void disk(V o,V u,V v,V col,int n=16,F alpha=1){
    V a=o+u;
    for(int i=1;i<=n;i++){
        F t=TAU*i/n;
        V b=o+u*cs(t)+v*sn(t);
        tri(o,a,b,col,alpha);a=b;
    }
}
void tube(V a,V b,F r,F s,V col,int n=8){
    V d=unit(b-a);
    V u=unit(cross(d,std::abs(d.z)<.93f?Z:X)),v=cross(u,d);
    F off=n==4?PI*.25f:0;
    for(int i=0;i<n;i++){
        F t=TAU*i/n+off,w=t+TAU/n;
        V e=u*cs(t)+v*sn(t),f=u*cs(w)+v*sn(w);
        V l=a+e*r,m=a+f*r,h=b+e*s,k=b+f*s;
        V normal=unit(unit(e+f)*len(b-a)+d*(r-s));
        quad(l,m,k,h,shade(col,normal));
        tri(b,h,k,shade(col,d));
        tri(a,m,l,col*.59f);
    }
}
void post(V o,F y0,F y1,F r,F s,V col,int n=8){
    tube(o+Y*y0,o+Y*y1,r,s,col,n);
}
void beam(V a,V b,F height,F depth,V col){
    V z=unit(cross(b-a,Y))*(depth*.5f),y=Y*(height*.5f);
    quad(a-y+z,b-y+z,b+y+z,a+y+z,shade(col,unit(z))*1.10f);
    quad(a-y-z,b-y-z,b+y-z,a+y-z,col*.61f);
    quad(a+y-z,b+y-z,b+y+z,a+y+z,col*1.08f);
    quad(a-y-z,b-y-z,b-y+z,a-y+z,col*.54f);
    quad(a-y-z,a+y-z,a+y+z,a-y+z,col*.99f);
    quad(b-y-z,b+y-z,b+y+z,b-y+z,col*.64f);
}

// A faceted ellipsoid with individually displaced vertices and toon bands.
void puff(V o,V r,V dark,V mid,V light,int n=8){
    V q[5][16];
    for(int j=0;j<=4;j++){
        F a=PI*j/4;
        for(int i=0;i<n;i++){
            F t=TAU*(i+.31f*(j&1))/n;
            F f=(j==0||j==4)?1.f:rr(.87f,1.13f);
            q[j][i]=o+V{r.x*cs(t)*sn(a)*f,r.y*cs(a)*f,r.z*sn(t)*sn(a)*f};
        }
    }
    auto face=[&](V a,V b,V c){
        V normal=unit(cross(b-a,c-a));
        F l=dot(normal,sun);
        V color=l<-.03f?dark:(l<.48f?mid:light);
        tri(a,b,c,color*rr(.958f,1.038f));
    };
    for(int j=0;j<4;j++)for(int i=0;i<n;i++){
        int k=(i+1)%n;
        if(j>0)face(q[j][i],q[j][k],q[j+1][k]);
        if(j<3)face(q[j][i],q[j+1][k],q[j+1][i]);
    }
}

void sparkle(F x,F y,F r,V col,F alpha){
    V o{x,y,0};
    quad(o-Y*r,o+X*(r*.16f),o+Y*r,o-X*(r*.16f),col,alpha);
    quad(o-X*r*.75f,o-Y*r*.13f,o+X*r*.75f,o+Y*r*.13f,col,alpha);
}
void cloud(F x,F y,F w,F h,V top,V base,F phase){
    x+=.32f*sn(T+phase);
    for(int i=0;i<8;i++){
        F a=rr(-.75f,.75f),b=rr(.19f,.42f);
        F k=rr(.39f,.93f)*(1-.48f*std::abs(a));
        disk({x+w*a,y+.25f*h*k,0},X*(w*b),Y*(h*k),top,14);
    }
    disk({x,y,0},X*w,Y*(h*.39f),top,22);
    disk({x-.06f*w,y-.13f*h,0},X*(w*1.08f),Y*(h*.24f),base,20);
    disk({x+.47f*w,y-.46f*h,0},X*(w*.78f),Y*(h*.07f),base,14);
}
void scenery(){
    seed=73575;
    for(int i=0;i<83;i++){
        F x=rr(-ex,ex),y=rr(1.4f,ey),s=rr(.013f,.051f);
        F a=rr(0,TAU);
        if((x+3)*(x+3)+(y-3.12f)*(y-3.12f)<.92f)continue;
        sparkle(x,y,s,C(0xffedca),sat((y-1.4f)*.44f)*(.63f+.32f*sn(2*T+a)));
    }
    cloud(-4.47f,2.21f,1.58f,.23f,C(0xd887a3),C(0xfeaf9f),.8f);
    cloud(4.57f,2.54f,1.83f,.21f,C(0xb879a1),C(0xf298a1),3.4f);
    cloud(-2.95f,.67f,2.12f,.33f,C(0xe58390),C(0xffb28d),5.4f);
    cloud(3.98f,.93f,1.67f,.32f,C(0xd87c94),C(0xffac91),2);
    cloud(.01f,.28f,2.34f,.18f,C(0xf4958a),C(0xffc092),3);
    for(int layer=0;layer<2;layer++){
        V col=layer?C(0x88618a):C(0xbd778e);
        F base=layer?-.82f:-.68f;
        V last{-ex,base,0};
        for(int i=0;i<=128;i++){
            F x=-ex+2*ex*i/128;
            F k=.5f+.24f*sn(x*2.3f+layer*4)+.18f*sn(x*4.7f+1.4f*layer);
            F h=(.14f+.67f*sat(std::abs(x)*.23f))*k+rr(-.035f,.035f);
            V next{x,base+h*(layer?.65f:1.f),0};
            if(i)quad({last.x,base,0},last,next,{x,base,0},col);
            last=next;
        }
    }
    cloud(-5.22f,-1.55f,1.79f,.25f,C(0xab87ad),C(0xcc96ae),1.3f);
    cloud(5.04f,-2.01f,1.62f,.34f,C(0x967daa),C(0xb48eb4),4);
    cloud(-4.84f,-3.61f,1.37f,.22f,C(0x665d98),C(0x8973a5),4.7f);
    cloud(4.84f,-3.76f,1.72f,.27f,C(0x5e5c94),C(0x7d70a1),.1f);
}

void rock(V p,F s){
    puff(p,{s,s*rr(.55f,1.04f),s*.83f},
         C(0x39364f),C(0x5b5265),C(0x9c8381),6);
}
void island(){
    seed=1612;
    constexpr int N=23;
    V ring[6][N];
    for(int i=0;i<N;i++){
        F a=TAU*i/N,f=rr(.94f,1.06f);
        V p{3.74f*cs(a)*f,0,2.52f*sn(a)*f};
        ring[0][i]=p+Y*G;
        ring[1][i]=p*1.014f+Y*(G-rr(.09f,.22f));
        ring[2][i]=p*rr(.95f,1.015f)+Y*(G-rr(.28f,.51f));
        ring[3][i]=p*rr(.82f,.99f)+Y*rr(-2.2f,-1.51f);
        ring[4][i]=p*rr(.53f,.81f)+V{-.13f,rr(-2.98f,-2.33f),.04f};
        ring[5][i]=p*rr(.22f,.44f)+V{-.27f,rr(-3.86f,-3.14f),.16f};
    }
    auto cliff=[&](V a,V b,V c,int j){
        V n=unit(cross(b-a,c-a));
        F k=sat(.39f+.71f*dot(n,sun)+rr(-.14f,.14f));
        V color=mix(C(0x211e3b),C(0x99596a),k);
        if(j>=4)color=mix(color,C(0x292541),.31f);
        if(j==0)color=mix(C(0x448066),C(0xa8c567),k);
        if(j==1)color=mix(C(0x234952),C(0x548a61),k);
        tri(a,b,c,color);
    };
    for(int i=0;i<N;i++){
        int k=(i+1)%N;
        tri({0,G,0},ring[0][i],ring[0][k],C(0x72a16c));
        for(int j=0;j<5;j++){
            V a=ring[j][i],b=ring[j][k],c=ring[j+1][k],d=ring[j+1][i];
            cliff(a,b,c,j);cliff(a,c,d,j);
        }
        cliff(ring[5][i],ring[5][k],{-.38f,-4.44f,.07f},5);
    }
    for(int i=0;i<32;i++){
        F a=rr(0,TAU),s=rr(.15f,.36f);
        V p{3.44f*cs(a),G-.066f,2.30f*sn(a)};
        puff(p,{s,s*.51f,s*.75f},C(0x305f55),C(0x62935e),C(0xa1be63),6);
    }
    // A few bits of the island still floating in its wake.
    for(int i=0;i<9;i++){
        F a=TAU*i/9+.18f,s=rr(.072f,.21f);
        V p{cs(a)*rr(2.38f,3.52f),rr(-3.56f,-2.32f),sn(a)*1.15f};
        p.y+=.09f*sn(T+3*a);
        puff(p,{s,s*1.62f,s*.8f},C(0x29233f),C(0x51374f),C(0x99606a),5);
    }
    disk({1.96f,G+.005f,-.17f},X*1.48f,Z*1.31f,C(0x508464),24);
    disk({2.28f,G+.009f,.14f},X*.99f,Z*.71f,C(0x3c715c),18);
    for(int i=0;i<8;i++){
        F z=-1.88f+i*.54f,x=-1.12f+.48f*sn(z*1.27f-.9f);
        if(z>0)x=-1.05f+.53f*sn(z*.76f);
        V p{x,G+.015f,z};
        disk(p,X*.46f,Z*.30f,C(0x4b7460),8);
        V col=i%3==0?C(0xe2bc99):C(0xc7ac91);
        V q[7];
        for(int j=0;j<7;j++){
            F a=TAU*j/7+.2f*i;
            q[j]=p+V{.40f*cs(a)*rr(.86f,1.12f),.054f,.226f*sn(a)};
        }
        for(int j=0;j<7;j++){
            V a=q[j],b=q[(j+1)%7];
            quad(a,b,b-Y*.065f,a-Y*.065f,C(0x847378));
            tri(p+Y*.054f,a,b,col);
        }
    }
    for(int i=0;i<22;i++){
        F a=rr(0,TAU);
        if(std::abs(cs(a))<.35f)continue;
        rock({3.15f*cs(a),G+.035f,1.98f*sn(a)},rr(.11f,.31f));
    }
    for(int i=0;i<134;i++){
        F a=rr(0,TAU),r=std::sqrt(rnd())*.94f;
        V p{3.65f*r*cs(a),G+.016f,2.41f*r*sn(a)};
        if(std::abs(p.x+1-.43f*sn(p.z*.8f))<.5f)continue;
        F h=rr(.075f,.21f);
        for(int j=-1;j<=1;j++){
            V q=p+X*(.034f*j);
            tri(q-X*.027f,q+X*.027f,q+V{j*.065f+.029f*sn(T+p.x),h*rr(.65f,1.15f),0},
                j==0?C(0xc7d26b):C(0x4f8658));
        }
        if(i%5==0)disk(p+Y*h,X*.037f,Y*.033f,C(0xffce7d),5);
    }
}

V gate(F x,F y,F z=0){
    return {-1.02f+.981f*x+.194f*z,y,-.194f*x+.981f*z};
}
void torii(){
    V red=C(0xed4428),bright=C(0xff5830),black=C(0x282139),gold=C(0xffb650);
    for(int i:{-1,1}){
        V a=gate(i*1.10f,G),b=gate(i*.975f,2.20f);
        disk(a+Y*.013f+X*.24f,X*.53f,Z*.27f,C(0x426f59),12);
        post(a,0,.13f,.306f,.269f,C(0xac9090),8);
        post(a,.13f,.20f,.251f,.243f,C(0x655569),8);
        tube(a+Y*.18f,b,.168f,.135f,red,12);
        tube(a+Y*.176f,mix(a,b,.218f),.191f,.17f,black,12);
        tube(mix(a,b,.211f),mix(a,b,.231f),.178f,.176f,gold,12);
        tube(mix(a,b,.88f),mix(a,b,.91f),.167f,.167f,black,12);
        tube(mix(a,b,.948f),b,.198f,.21f,bright,8);
    }
    beam(gate(-1.52f,1.57f),gate(1.52f,1.57f),.186f,.22f,red);
    beam(gate(-1.56f,1.665f),gate(1.56f,1.665f),.038f,.238f,bright);
    for(int i:{-1,1})
        beam(gate(i*1.48f,1.57f),gate(i*1.565f,1.57f),.19f,.23f,black);
    beam(gate(-1.55f,2.096f),gate(1.55f,2.096f),.165f,.29f,red);
    for(int i=-9;i<9;i++){
        F a=i/9.f,b=(i+1)/9.f;
        F h=.222f*a*a*a*a,k=.222f*b*b*b*b;
        beam(gate(1.77f*a,2.241f+h),gate(1.77f*b,2.241f+k),.155f,.35f,bright);
        beam(gate(1.88f*a,2.379f+h),gate(1.88f*b,2.379f+k),.151f,.52f,black);
        beam(gate(1.89f*a,2.455f+h),gate(1.89f*b,2.455f+k),.038f,.54f,C(0x594059));
    }
    beam(gate(-.157f,1.867f,.18f),gate(.157f,1.867f,.18f),.47f,.072f,gold);
    beam(gate(-.128f,1.867f,.224f),gate(.128f,1.867f,.224f),.405f,.045f,black);
    V m=gate(0,1.87f,.254f);
    quad(m+Y*.124f,m+X*.074f,m-Y*.124f,m-X*.074f,gold);
    V last;
    for(int i=0;i<=22;i++){
        F x=-1.02f+2.04f*i/22;
        V p=gate(x,1.105f+.252f*x*x,.09f);
        if(i)tube(last,p,.022f,.022f,C(0xd9a358),5);
        last=p;
    }
    for(int j=-2;j<=2;j++){
        F x=j*.34f;
        V a=gate(x,1.105f+.252f*x*x,.11f);
        for(int k=0;k<3;k++){
            V b=a+V{(k%2?-.048f:.048f)+.014f*sn(T*2+j),-.076f,.01f};
            quad(a-X*.035f,a+X*.035f,b+X*.035f,b-X*.035f,C(0xffe6c1));
            a=b;
        }
    }
}

V lamps[2]={{-2.59f,G,1.02f},{.69f,G,1.35f}};
void lantern(V p){
    V stone=C(0x92808a),dark=C(0x51445e),edge=C(0xb49a92);
    disk(p+Y*.018f+X*.13f,X*.45f,Z*.29f,C(0x456f5d),12);
    post(p,0,.115f,.308f,.275f,stone,6);
    post(p,.115f,.196f,.225f,.16f,dark,6);
    post(p,.196f,.57f,.124f,.096f,stone,6);
    post(p,.57f,.67f,.14f,.275f,stone,6);
    post(p,.67f,.745f,.28f,.27f,edge,6);
    post(p,.745f,1.055f,.203f,.203f,C(0xffdb83),4);
    for(int i:{-1,1})for(int j:{-1,1})
        post(p+V{i*.144f,0,j*.144f},.735f,1.07f,.026f,.026f,dark,4);
    post(p,1.035f,1.10f,.267f,.354f,dark,6);
    post(p,1.10f,1.158f,.36f,.32f,edge,6);
    post(p,1.158f,1.325f,.316f,.078f,dark,6);
    post(p,1.325f,1.386f,.092f,.075f,stone,6);
    post(p,1.386f,1.49f,.075f,.007f,edge,6);
}

struct Knot{F x,y,z,r;};
void branch(std::initializer_list<Knot> path){
    V a;F r=0;
    for(auto k:path){
        V b{k.x,k.y,k.z};
        if(r>0){
            V d=unit(b-a);
            tube(a-d*.025f,b+d*.026f,r,k.r,C(0x70404b),8);
        }
        a=b;r=k.r;
    }
}
void blossom(V o,V r,int id){
    o.x+=.054f*sn(T+id*.27f);
    o.y+=.025f*sn(2*T+id);
    V d=C(0xad365e),m=C(0xef6c91),l=C(0xffb5bb);
    puff(o,r,d,m,l,10);
    for(int i=0;i<8;i++){
        F a=TAU*i/8+.27f;
        V p=o+V{r.x*.73f*cs(a),r.y*rr(-.27f,.33f),r.z*.69f*sn(a)};
        F s=rr(.36f,.63f);
        V light=i%3?C(0xffb4ba):C(0xffd0c8);
        puff(p,{r.x*s,r.y*s*1.24f,r.z*s},d,m,light,7);
    }
    for(int i=0;i<48;i++){
        F a=rr(0,TAU),b=rr(-1.2f,1.2f);
        V p=o+V{r.x*cs(a)*cs(b)*1.12f,r.y*sn(b)*1.02f,r.z*sn(a)*cs(b)*1.14f};
        F s=rr(.024f,.068f);
        V col=i%3?C(0xffc3c5):C(0xffe1cf);
        V u{cs(a)*s,s*.31f,sn(a)*s};
        tri(p-u,p+u,p+Y*s*1.25f,col);
        tri(p-u,p+u,p-Y*s*.83f,col);
    }
}
void tree(){
    seed=9256;
    for(int i=0;i<7;i++){
        F a=i*TAU/7;
        V p{1.92f,G+.15f,-.24f};
        tube(p,p+V{cs(a)*rr(.51f,.9f),-.145f,sn(a)*.60f},
             .158f,.022f,C(0x6d4149),7);
    }
    branch({{1.94f,G,-.24f,.325f},{1.74f,-.09f,-.22f,.266f},
            {1.99f,.56f,-.28f,.231f},{1.78f,1.17f,-.28f,.187f},
            {2.07f,1.85f,-.31f,.143f},{1.80f,2.53f,-.39f,.103f},
            {1.49f,3.56f,-.47f,.029f}});
    branch({{1.94f,.49f,-.27f,.161f},{2.49f,.89f,-.05f,.122f},
            {2.85f,1.44f,.03f,.075f},{3.56f,1.91f,.05f,.024f}});
    branch({{2.49f,.89f,-.05f,.09f},{2.48f,1.51f,.29f,.061f},
            {2.16f,1.91f,.34f,.018f}});
    branch({{1.82f,1.15f,-.29f,.129f},{1.43f,1.48f,-.13f,.092f},
            {1.12f,1.85f,.09f,.054f},{.68f,1.99f,.21f,.014f}});
    branch({{1.78f,2.4f,-.39f,.106f},{1.13f,2.70f,-.45f,.083f},
            {.72f,3.06f,-.38f,.047f},{-.11f,3.24f,-.51f,.012f}});
    branch({{1.13f,2.7f,-.45f,.065f},{.94f,3.35f,-.43f,.025f}});
    branch({{2.01f,1.81f,-.28f,.106f},{2.56f,2.30f,-.43f,.078f},
            {2.83f,2.76f,-.33f,.052f},{3.45f,3.15f,-.31f,.019f}});
    branch({{2.56f,2.3f,-.43f,.061f},{2.30f,2.88f,-.21f,.025f}});
    branch({{1.79f,2.49f,-.35f,.07f},{1.71f,2.84f,.29f,.046f},
            {2.11f,3.1f,.54f,.014f}});
    blossom({1.47f,3.59f,-.49f},{1.01f,.63f,.75f},0);
    blossom({.34f,3.19f,-.47f},{.81f,.41f,.62f},1);
    blossom({2.76f,3.14f,-.39f},{.98f,.55f,.71f},2);
    blossom({1.88f,2.99f,.36f},{.71f,.42f,.57f},3);
    blossom({3.19f,1.98f,.04f},{.88f,.46f,.62f},4);
    blossom({2.54f,1.64f,.28f},{.56f,.32f,.45f},5);
    blossom({1.04f,1.94f,.18f},{.51f,.32f,.43f},6);
}

void petal(V o,V u,V v,V col){
    V a=o-v,b=o+v*.74f;
    tri(a,o-u,b,col);tri(a,b,o+u,col);
    tri(o-u,b,o+v+u*(-.36f),col);
    tri(o+u,b,o+v+u*.36f,col);
}
void petals(F phase){
    seed=5316;
    for(int i=0;i<117;i++){
        F a=rr(0,TAU),r=std::sqrt(rnd());
        V p{1.19f+2.42f*r*cs(a),G+.03f,1.89f*r*sn(a)};
        if(p.x*p.x/13.0f+p.z*p.z/5.5f>.91f)continue;
        F s=rr(.018f,.047f);
        petal(p,V{cs(a)*s,0,sn(a)*s},V{-sn(a)*s,0,cs(a)*s},C(0xffafbb));
    }
    for(int i=0;i<80;i++){
        F a=rr(0,TAU),t=frac(phase*(i%5==0?2.f:1.f)+rnd());
        F x=rr(.03f,3.91f)-t*rr(2.26f,6.21f)+.46f*sn(T*2+a+5*t);
        F y=rr(2.10f,4.14f)-t*rr(4.9f,8.45f)+.18f*cs(a+T*2);
        F z=rr(-.68f,3.25f)+.44f*sn(T+a+t*5);
        F k=rr(.027f,.075f)*sat(13*t)*sat(11*(1-t));
        F b=a+T*3+t*12;
        V u{cs(b)*k*.61f,sn(b)*k*.61f,0};
        V v{-sn(b)*k*cs(a+2*T),cs(b)*k*cs(a+2*T),k*sn(a+2*T)};
        petal({x,y,z},u,v,i%3==0?C(0xff92b2):C(0xffd0d0));
    }
}
void halo(V p,F r,V c,F strength){
    for(int i=0;i<28;i++){
        F a=TAU*i/28,b=TAU*(i+1)/28;
        V u{cs(a)*r,sn(a)*r,0},v{cs(b)*r,sn(b)*r,0};
        vertex(p,c,strength);vertex(p+u*.32f,c,strength*.26f);
        vertex(p+v*.32f,c,strength*.26f);
        vertex(p+u*.32f,c,strength*.26f);vertex(p+u,c,0);vertex(p+v,c,0);
        vertex(p+u*.32f,c,strength*.26f);vertex(p+v,c,0);
        vertex(p+v*.32f,c,strength*.26f);
    }
}
void lights(){
    for(int i=0;i<2;i++){
        V p=project(lamps[i]+Y*.89f+Z*.09f);
        F flicker=.94f+.04f*sn(T*5+i)+.02f*sn(T*9+i);
        halo(p,.69f,C(0xff842b),.56f*flicker);
        halo(p,.29f,C(0xffdb65),.72f*flicker);
    }
    seed=957;
    for(int i=0;i<15;i++){
        F a=rr(0,TAU);
        V q{rr(-3.17f,3.14f)+.14f*sn(T+a),rr(-.82f,.68f)+.12f*sn(2*T+a),rr(.18f,2.68f)};
        V p=project(q);
        F k=.45f+.42f*sn(a+2*T);
        halo(p,.113f,C(0xffb944),k*.46f);
        disk(p,X*.018f,Y*.018f,C(0xffde84),6,k);
    }
}

int main(int argc,char** argv){
    if(argc!=5)fail("Usage: ./astra_scene <width> <height> <frames> <fps>");
    int w=std::atoi(argv[1]),h=std::atoi(argv[2]),frames=std::atoi(argv[3]);
    double fps=std::atof(argv[4]);
    if(w<1||h<1||w>8192||h>8192||frames<1||!(fps>0)||!std::isfinite(fps))
        fail("Invalid dimensions, frame count or frame rate.");
    Dpy* d=XOpenDisplay(nullptr);
    if(!d)fail("XOpenDisplay failed.");
    int attrs[]={0x8010,4,0x8011,1,8,8,9,8,10,8,0};
    int count=0;
    Config* configs=glXChooseFBConfig(d,XDefaultScreen(d),attrs,&count);
    if(!configs||!count)fail("No RGBA GLX pbuffer configuration.");
    Config cfg=configs[0];
    int pa[]={0x8041,1,0x8040,1,0};
    Drawable pb=glXCreatePbuffer(d,cfg,pa);
    using Create=Context(*)(Dpy*,Config,Context,int,const int*);
    auto create=reinterpret_cast<Create>(
        glXGetProcAddressARB((const unsigned char*)"glXCreateContextAttribsARB"));
    if(!create||!pb)fail("GLX context extension or pbuffer unavailable.");
    int ca[]={0x2091,3,0x2092,3,0x9126,1,0};
    Context ctx=create(d,cfg,nullptr,1,ca);
    XFree(configs);
    if(!ctx||!glXMakeContextCurrent(d,pb,pb,ctx))fail("GLX context creation failed.");

    int W=2*w,H=2*h;
    U fbo,tex,depth,vao,vbo;
    glGenFramebuffers(1,&fbo);glBindFramebuffer(0x8D40,fbo);
    glGenTextures(1,&tex);glBindTexture(0x0DE1,tex);
    glTexParameteri(0x0DE1,0x2801,0x2600);
    glTexParameteri(0x0DE1,0x2800,0x2600);
    glTexImage2D(0x0DE1,0,0x8058,W,H,0,0x1908,0x1401,nullptr);
    glFramebufferTexture2D(0x8D40,0x8CE0,0x0DE1,tex,0);
    glGenRenderbuffers(1,&depth);glBindRenderbuffer(0x8D41,depth);
    glRenderbufferStorage(0x8D41,0x81A6,W,H);
    glFramebufferRenderbuffer(0x8D40,0x8D00,0x8D41,depth);
    if(glCheckFramebufferStatus(0x8D40)!=0x8CD5)fail("Incomplete framebuffer.");
    glViewport(0,0,W,H);
    U prog=program();glUseProgram(prog);
    I bg=glGetUniformLocation(prog,"background"),tm=glGetUniformLocation(prog,"T");
    ey=5.f*std::max(1.f,F(h)/w);ex=ey*w/h;
    glUniform2f(glGetUniformLocation(prog,"extent"),ex,ey);
    glGenVertexArrays(1,&vao);glBindVertexArray(vao);
    glGenBuffers(1,&vbo);glBindBuffer(0x8892,vbo);
    glEnableVertexAttribArray(0);glEnableVertexAttribArray(1);
    glVertexAttribPointer(0,3,0x1406,0,sizeof(Vertex),nullptr);
    glVertexAttribPointer(1,4,0x1406,0,sizeof(Vertex),(void*)offsetof(Vertex,c));
    mesh.reserve(100000);
    std::vector<unsigned char> rgba(size_t(W)*H*4),rgb(size_t(w)*h*3);
    for(int frame=0;frame<frames;frame++){
        // time/loopPeriod = (frame/fps)/(frames/fps) = frame/frames.
        F phase=F(double(frame)/frames);
        T=TAU*phase;
        F yaw=.112f*sn(T-.34f),pitch=.306f+.024f*sn(T+.72f);
        cy=cs(yaw);sy=sn(yaw);cp=cs(pitch);sp=sn(pitch);bob=.092f*sn(T);
        mesh.clear();paper=true;
        tri({-ex,-ey,0},{3*ex,-ey,0},{-ex,3*ey,0},C(0xffffff));
        scenery();
        int worldStart=int(mesh.size());
        paper=false;
        island();torii();tree();
        for(V p:lamps)lantern(p);
        petals(phase);
        int glowStart=int(mesh.size());
        paper=true;lights();
        int end=int(mesh.size());
        if(end/3>60000)fail("Triangle budget exceeded.");
        if(frame==0)std::fprintf(stderr,"Astra: %dx%d, %d triangles, 4 draws\n",w,h,end/3);
        glBufferData(0x8892,std::ptrdiff_t(mesh.size()*sizeof(Vertex)),mesh.data(),0x88E0);
        glClear(0x0100);
        glDisable(0x0B71);glDisable(0x0BE2);
        glUniform1f(tm,T);glUniform1i(bg,1);
        glDrawArrays(0x0004,0,3);
        glUniform1i(bg,0);
        glEnable(0x0BE2);glBlendFunc(0x0302,0x0303);
        glDrawArrays(0x0004,3,worldStart-3);
        glDisable(0x0BE2);glEnable(0x0B71);
        glDrawArrays(0x0004,worldStart,glowStart-worldStart);
        glDisable(0x0B71);glEnable(0x0BE2);glBlendFunc(0x0302,1);
        glDrawArrays(0x0004,glowStart,end-glowStart);
        glReadPixels(0,0,W,H,0x1908,0x1401,rgba.data());
        for(int y=0;y<h;y++){
            const unsigned char* a=rgba.data()+size_t(H-2-2*y)*W*4;
            const unsigned char* b=a+W*4;
            unsigned char* out=rgb.data()+size_t(y)*w*3;
            for(int x=0;x<w;x++,a+=8,b+=8)
                for(int c=0;c<3;c++)
                    *out++=(a[c]+a[c+4]+b[c]+b[c+4]+2)>>2;
        }
        if(std::fwrite(rgb.data(),1,rgb.size(),stdout)!=rgb.size())fail("Output write failed.");
    }
    std::fflush(stdout);
    glXMakeContextCurrent(d,0,0,nullptr);
    glXDestroyContext(d,ctx);glXDestroyPbuffer(d,pb);XCloseDisplay(d);
    return 0;
}
```

**Technical summary:** The scene uses procedural, flat-shaded triangle meshes with an orthographic camera. Angular rock formations, layered blossom clusters, curved torii beams, stone lanterns and individual falling petals are generated entirely in C++. A GLSL fragment shader supplies the dusk gradient, moon, atmospheric glow and shimmering sea.

Four draw calls separate the background, distant scenery, depth-tested island and additive lantern glows. The program renders exclusively into an offscreen framebuffer at twice the requested resolution, then performs a four-sample box resolve while converting to top-down RGB24.

Motion is driven by normalized loop phase, with fixed-seed procedural generation ensuring deterministic geometry. The camera, island, clouds, blossoms, reflections and particles all use periodic motion.

The design avoids shadow maps, expensive lighting passes and fragment-shader loops. It targets the specified llvmpipe budget, although actual compilation and render timing have not been verified on your VM.