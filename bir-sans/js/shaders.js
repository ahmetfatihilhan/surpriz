/* GLSL for the scene. WebGL2, no libraries. */
(function(){
'use strict';
const V='#version 300 es\nprecision highp float;precision highp int;precision highp sampler3D;\n';

const HASH=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+3.7));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}`;

/* the whole scene is lit by the tree itself, a cool moon behind it, the open gift and one soft key for macro shots */
const LIT=`
uniform vec3 uCam,uGP,uFlashC;uniform float uTime,uWarm,uGI,uKey,uShOn,uAmb,uJf;uniform sampler2D uEnv;uniform highp sampler2D uShadow;uniform mat4 uSM;uniform sampler3D uN3;
uniform vec4 uHL[3];float HS=1.;
vec3 hl(vec3 N,vec3 W,float wrap){vec3 c=vec3(0.);for(int i=0;i<3;i++){if(uHL[i].w<.002)continue;vec3 l=uHL[i].xyz-W;float q=dot(l,l);c+=(i==2?vec3(1.,.675,.375)*HS*exp(-q*.40):vec3(1.,.68,.40))*uHL[i].w*max((dot(N,l)*inversesqrt(q)+wrap)/(1.+wrap),0.)/(q*3.4+.05);}return c;}
vec3 hlS(vec3 N,vec3 V,vec3 W,float p){vec3 c=vec3(0.),R=reflect(-V,N);for(int i=0;i<3;i++){if(uHL[i].w<.002)continue;vec3 l=uHL[i].xyz-W;float q=dot(l,l);c+=vec3(1.,.78,.52)*uHL[i].w*pow(max(dot(R,l)*inversesqrt(q),0.),p)/(q*1.6+.10);}return c;}
uniform vec3 uAm,uDc,uDd,uFg,uHc,uMs,uZe,uHo,uMd,uGl,uGc,uGt;uniform float uDay,uSn,uDk;const vec3 TUN=vec3(1.,.605,.292);
// soft shadow of the whole tree, found directly from its cone
float treeSh(vec3 P){float lx=dot(uDd.xz,uDd.xz),t=max(-dot(P.xz,uDd.xz)/max(lx,1e-3),0.);vec3 q=P+uDd*t;float h=clamp((q.y-.3)/5.4,0.,1.),R=2.05*pow(1.-h,.9)+.02;return 1.-.88*smoothstep(R*1.12,R*.50,length(q.xz))*step(q.y,5.9)*step(.001,t)*uDay;}
vec3 bounce(vec3 N,vec3 W){float q=dot(W.xz,W.xz);return vec3(1.,.55,.27)*uWarm*.115*(.62-.38*N.y)/(1.+q*.42)*exp(-max(W.y,0.)*1.1);}
float shLin(float z){return (2.*.12*7.)/(7.12-(z*2.-1.)*(7.-.12));}
uniform float uSho;float shadow(vec3 W,vec3 N){if(uShOn<.5)return 1.;if(uSho>.5){vec3 c=(uSM*vec4(W+N*.012,1.)).xyz*.5+.5;if(c.x<.01||c.x>.99||c.y<.01||c.y>.99)return 1.;float a=ign(gl_FragCoord.xy+uJf*vec2(5.588,3.117))*6.2832,s=0.;for(int i=0;i<5;i++){float f=sqrt((float(i)+.5)/5.)*.0088,t=a+float(i)*2.4;s+=step(c.z-.0032,textureLod(uShadow,c.xy+vec2(cos(t),sin(t))*f,0.).r);}return s/5.;}vec3 P=W+N*.010;vec4 q=uSM*vec4(P,1.);if(q.w<=.12)return 1.;vec3 c=q.xyz/q.w*.5+.5;if(c.x<.01||c.x>.99||c.y<.01||c.y>.99)return 1.;
 float zr=q.w-.016,a=ign(gl_FragCoord.xy+uJf*vec2(5.588,3.117))*6.2832,b=0.,n=0.;
 for(int i=0;i<4;i++){float f=sqrt((float(i)+.5)/4.)*.022,t=a+float(i)*2.4;float z=shLin(textureLod(uShadow,c.xy+vec2(cos(t),sin(t))*f,0.).r);if(z<zr){b+=z;n+=1.;}}
 if(n<.5)return 1.;b/=n;float w=clamp((zr-b)/b*.085,.0012,.030),s=0.;
 for(int i=0;i<5;i++){float f=sqrt((float(i)+.5)/5.)*w,t=a+float(i)*2.4;s+=step(zr,shLin(textureLod(uShadow,c.xy+vec2(cos(t),sin(t))*f,0.).r));}return mix(1.,s/5.,smoothstep(.497,.385,max(abs(c.x-.5),abs(c.y-.5))));}
vec3 treeL(vec3 N,vec3 W,float wrap,out float mx){vec3 s=vec3(0.);float d=0.;for(int i=0;i<3;i++){float y=.55+float(i)*1.15;vec3 l=vec3(0.,y,0.)-W;float q=dot(l,l);l*=inversesqrt(q);float k=(1.10-float(i)*.28)/(q+.46);k*=1.35/(1.+q*.17);d+=max((dot(N,l)+wrap)/(1.+wrap),0.)*k;}mx=d;return TUN*d*1.12*uWarm;}
vec3 giftL(vec3 N,vec3 W,float wrap){vec3 l=uGP-W;float q=dot(l,l);l*=inversesqrt(q);float up=smoothstep(-.42,.10,W.y-uGP.y+length(W.xz-uGP.xz)*.62-.10);return vec3(1.,.66,.36)*uGI*up*max((dot(N,l)+wrap)/(1.+wrap),0.)/(q*(2.1+q*1.5)+.10)*.33+hl(N,W,wrap)*.34;}
vec3 ambL(vec3 N){return uAm*(.62+.38*N.y+1.25*max(N.z,0.))+uDc*max(dot(N,uDd),0.);}
vec3 lightAll(vec3 N,vec3 W,float wrap,float sh){float m;return ambL(N)+treeL(N,W,wrap,m)*sh+giftL(N,W,wrap)+uFlashC*(.4+.6*max(N.z,0.));}
vec3 env(vec3 d,float lod){vec3 c=textureLod(uEnv,vec2(atan(d.z,d.x)*.1591549+.5,acos(clamp(d.y,-1.,1.))*.3183099),lod).rgb;c*=c;float w=smoothstep(.02,.22,c.r-c.b);float m=max(c.r,max(c.g,c.b));return c*(1.+m*m*9.)*mix(.55*(1.-uDay),uWarm*1.15+.02*(1.-uDay),w)+mix(uMs*.30,mix(uHo,uZe,smoothstep(0.,.75,d.y))+uDc*.9*pow(max(dot(d,uDd),0.),24.),smoothstep(-.22,.20,d.y))*max(uDay*.85,uDk*.62)+uFlashC*.25;}
vec3 bulbs(vec3 d,float lod){vec3 c=textureLod(uEnv,vec2(atan(d.z,d.x)*.1591549+.5,acos(clamp(d.y,-1.,1.))*.3183099),lod).rgb;c*=c;float m=max(c.r,max(c.g,c.b));return c*(1.+m*m*9.)*smoothstep(.02,.22,c.r-c.b)*(uWarm*1.15+.03);}
uniform vec3 uKP;vec3 keyL(vec3 N,vec3 W){vec3 d=W-uKP;float f=exp(-dot(d,d)*1.9);return (vec3(1.,.91,.82)*max((dot(N,vec3(-.545,.622,.562))+.25)/1.25,0.)*1.15+vec3(.66,.68,.72)*max(dot(N,vec3(.80,.30,-.52)),0.)*.50)*uKey*f;}
vec3 ambS(vec3 N,float sh){return uAm*(.62+.38*N.y+1.25*max(N.z,0.))+uDc*max(dot(N,uDd),0.)*mix(1.,sh,uDay);}
float ggx(vec3 N,vec3 V,vec3 L,float r){vec3 H=normalize(V+L);float nh=max(dot(N,H),0.),a=r*r,d=nh*nh*(a*a-1.)+1.;return a*a/(3.1416*d*d)*max(dot(N,L),0.)*.25;}
vec3 studio(vec3 d,float r){vec3 L=normalize(vec3(-.60,.58,.55)),X=normalize(cross(vec3(0.,1.,0.),L)),Y=cross(L,X);float z=dot(d,L);vec2 q=vec2(dot(d,X),dot(d,Y))/max(z,.05);float a=smoothstep(.30+r,.30-r,abs(q.x))*smoothstep(.50+r,.50-r,abs(q.y))*step(.05,z);L=normalize(vec3(.93,.20,.02));X=normalize(cross(vec3(0.,1.,0.),L));Y=cross(L,X);z=dot(d,L);q=vec2(dot(d,X),dot(d,Y))/max(z,.05);float b=smoothstep(.10+r,.10-r,abs(q.x))*smoothstep(.75+r,.75-r,abs(q.y))*step(.05,z);return(vec3(1.,.94,.86)*a*1.15+vec3(.82,.86,.94)*b*.52)*uKey;}
uniform vec2 uHz;vec3 fogged(vec3 c,vec3 W){float d=length(W-uCam);c=mix(c,uFg,1.-exp(-max(d-7.,0.)*.055));return mix(c,uHc,uHz.x*smoothstep(uHz.y,uHz.y+1.7,d));}`;

/* the air: xy is its speed, zw how far it has carried things, both in screen heights */
const AIR=`uniform sampler2D uFl;uniform float uTanH;vec4 air(vec4 q){return textureLod(uFl,clamp(q.xy/max(q.w,.05)*.5+.5,.003,.997),0.);}`;
const HEIGHT=`
float hgt(vec2 p){float r=length(p);float n=sin(p.x*.71+1.1)*cos(p.y*.63-.5)*.55+sin(p.x*1.7-p.y*1.3+.7)*.22+sin(p.x*3.1+p.y*2.7)*.07;return n*.17*smoothstep(1.0,5.5,r)+.05*exp(-r*r*.35)+.62*smoothstep(6.5,17.,r)*(sin(p.x*.23+.8)*cos(p.y*.19+.3)+.45*sin(p.x*.41-p.y*.33+2.));}`;

const PTS=`uniform mat4 uView,uProj;uniform float uPx,uFocus,uAper,uMaxPt,uSee,uFk;${AIR}
out vec3 vCol;out float vA,vSoft;out vec2 vS;
void put(vec3 p,vec3 col,float a,float size,vec2 sd){vec4 mv=uView*vec4(p,1.);float z=max(-mv.z,.05);vec4 q=uProj*mv;
 vec4 fl=air(q);mv.xy+=fl.zw*2.*uTanH*z*uFk;q=uProj*mv;z=max(-mv.z,.05);
 float base=size*uPx/z,coc=abs(z-uFocus)/z*uAper*uPx*(z<uFocus?.8:1.),s=base+coc,cons=base/s;
 vA=a*(1.+min(length(fl.xy),1.5)*uFk*1.1)*max(pow(cons,1.62),.0016)*clamp(base/1.5,.10,1.)*smoothstep(.12,.6,-mv.z);vSoft=smoothstep(2.,9.,coc);vCol=col;vS=sd;gl_PointSize=clamp(s,1.4,uMaxPt);
 vec4 q2=uProj*vec4(mv.xy,mv.z+min(coc/uPx*z*uSee,min(z*.62,3.2)),1.);q.z=q2.z/q2.w*q.w;gl_Position=q;}`;
const S={};
/* light points: a crisp core in focus, a clean optical disc out of focus */
S.pt=V+`in vec3 vCol;in float vA,vSoft;in vec2 vS;out vec4 o;
void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float g=exp(-r*5.2);float d=smoothstep(1.,.62,r)*(.86+.14*smoothstep(.2,.8,r));o=vec4(vCol*mix(g,d*.80,vSoft)*vA,0.);}`;
/* snow: small flakes are soft clumps with an uneven outline that tumbles */
S.flk=V+`in vec3 vCol;in float vA,vSoft;in vec2 vS;out vec4 o;
void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);if(r>1.)discard;float a=atan(q.y,q.x)+vS.x;float e=.66+.05*sin(a*2.+vS.y*20.)+.045*sin(a*3.-vS.y*31.);float f=smoothstep(e+.30,e-.46,r);
 float d=smoothstep(1.,.45,r);o=vec4(vCol*mix(f,d*.50,vSoft)*vA,0.);}`;

S.full=V+`layout(location=0) in vec2 aP;out vec2 vUv;void main(){vUv=aP*.5+.5;gl_Position=vec4(aP,.9999,1.);}`;
S.skyF=V+`in vec2 vUv;out vec4 o;uniform vec3 uR,uU,uF,uCam;uniform float uTan,uAsp,uTime,uWarm,uHalo;uniform vec2 uHaloP;uniform vec3 uZe,uHo,uMd,uGl,uSc,uDd,uMs,uFt;uniform float uNi,uCl,uDay,uDk;uniform sampler3D uN3;uniform sampler2D uFo;${HASH}
void main(){vec2 q=vUv*2.-1.;vec3 d=normalize(uF+q.x*uR*uTan*uAsp+q.y*uU*uTan);float y=d.y,az=atan(d.x,-d.z),da=az-atan(uDd.x,-uDd.z);
 // three colours from the horizon up, and the last light lying low and wide where the sun went
 vec3 c=mix(uHo,uMd,smoothstep(-.015,.25,y));c=mix(c,uZe,smoothstep(.10,.72,y));float sdt=dot(d,uDd),low=exp(-da*da*.95);c*=mix(1.,.66+.40*low,uDk);c+=uGl*low*exp(-max(y-.005,0.)*9.);
 // thin high clouds, lit from below
 if(uCl>.01){vec2 cp=vec2(az*1.1+uTime*.004,y*5.2);float cn=textureLod(uN3,vec3(cp*.42,.3),0.).a*.60+textureLod(uN3,vec3(cp*vec2(1.25,1.9)+.2,.6),0.).a*.28+textureLod(uN3,vec3(cp*vec2(3.1,5.2),.1),0.).a*.12;float cm=smoothstep(.47,.76,cn)*uCl*smoothstep(.015,.13,y)*(1.-smoothstep(.46,.92,y));vec3 cc=mix(uHo*1.10,uMd*1.25,smoothstep(.05,.42,y))+uSc*(.10+.42*pow(max(sdt,0.),3.));c=mix(c,cc,cm*.72);}
 if(uDay>.01)c+=uSc*(pow(max(sdt,0.),6.)*.085+pow(max(sdt,0.),90.)*.20+smoothstep(.99935,.99968,sdt)*3.2)*uDay;
 if(uNi>.01){vec2 sg=vec2(az*cos(y)*58.,y*58.),si=floor(sg);float sh=h21(si);vec2 so=h22(si+7.)*.7+.15;float sd=length(fract(sg)-so);c+=vec3(1.,.90,.84)*step(.905,sh)*exp(-sd*sd*(260.+900.*fract(sh*91.)))*(.028+.085*pow(fract(sh*37.),5.))*(.7+.3*sin(uTime*(1.+3.*fract(sh*53.))+sh*90.))*smoothstep(.16,.42,y)*uNi;}
 // three rows of firs, mist drifting between them
 float ms=textureLod(uN3,vec3(az*.75-uTime*.006,y*2.6,uTime*.004),0.).a;vec3 mist=uMs*(.55+1.1*ms),glo=uGl*low;
 float v1=(y+.006)/.112;vec3 T=vec3(0.);T.b=texture(uFo,vec2(az*.625+uCam.x*.002,1.-clamp(v1*1.55,0.,.999))).b*step(0.,v1);T.g=texture(uFo,vec2(az*.625+.37+uCam.x*.005,1.-clamp(v1*1.10,0.,.999))).g*step(0.,v1);T.r=texture(uFo,vec2(az*.625+.71+uCam.x*.011,1.-clamp(v1*.74,0.,.999))).r*step(0.,v1);
 float nd=1.-uDay;vec3 far=mix(uMs,uHo,.35)+glo*.30;c+=mist*.30*nd*exp(-pow((y-.03)*11.,2.));c=mix(c,mix(far,uFt,mix(.34,.40,uDay)),T.b*.82);c+=mist*.24*nd*exp(-pow((y-.012)*17.,2.));c=mix(c,mix(uMs+glo*.12,uFt,mix(.62,.70,uDay)),T.g*.92);c+=mist*.22*nd*exp(-pow((y-.002)*24.,2.));c=mix(c,mix(uMs,uFt,.90)+vec3(1.,.5,.2)*uWarm*.0012*exp(-pow(az*1.4,2.)),T.r*.96);
 c=mix(c,uMs*(.75+.5*ms)+glo*.10,exp(-max(y+.004,0.)*mix(62.,40.,uDay)));{vec3 tv=vec3(0.,2.5,0.)-uCam;float tl=length(tv);vec3 tn=tv/tl;float td=length(d-tn*dot(d,tn))*tl;c+=vec3(1.,.48,.19)*uWarm*(1.-uDay)*(.0042*exp(-td*td*.13)+.0022*exp(-td*.62));}
 vec2 hq=(q-uHaloP)*vec2(uAsp,1.);float hr=length(hq);c+=vec3(.62,.36,.30)*uHalo*(.0090*exp(-hr*2.8)+.0036*exp(-hr*1.1));
 o=vec4(c,1.);}`;

/* ---------- ground ---------- */
S.snowV=V+`layout(location=0) in vec2 aP;uniform mat4 uView,uProj;out vec3 vW,vN;${HEIGHT}
void main(){float h=hgt(aP),e=.06;vN=normalize(vec3(h-hgt(aP+vec2(e,0.)),e,h-hgt(aP+vec2(0.,e))));vW=vec3(aP.x,h,aP.y);gl_Position=uProj*uView*vec4(vW,1.);}`;
S.relF=V+`in vec2 vUv;out vec4 o;${HASH}
const mat2 RO=mat2(.80,.60,-.60,.80);float dn(vec2 p){float a=vn(p*1.7)*.46;p=RO*p;a+=vn(p*4.1+7.)*.17;p=RO*p;a+=vn(p*10.+3.)*.055;p=RO*p;a+=vn(p*31.+5.)*.020;p=RO*p;a+=vn(p*93.)*.012;return a;}
void main(){vec2 p=(vUv-.5)*8.;float e=.012,a=dn(p);o=vec4(clamp(vec2(a-dn(p+vec2(e,0.)),a-dn(p+vec2(0.,e)))*(.20/e)*.42/2.4+.5,0.,1.),a,1.);}`;
S.snowF=V+`in vec3 vW,vN;out vec4 o;uniform vec4 uAO[5],uBX[4],uBH[4],uBR[8];uniform float uTreeAO,uWnd,uTanH;uniform vec2 uPx1;uniform sampler2D uRel;${HASH}${LIT}
// what stands between the snow and the light in the hand: four boxes and the nearest roses. Sharp where they touch the snow, softer further out
float inWay(vec3 P,vec3 L){float s=1.;vec3 d=L-P;for(int i=0;i<4;i++){if(uBH[i].w<.5)continue;vec3 p=P-uBX[i].xyz;float c=cos(uBX[i].w),n=sin(uBX[i].w);vec3 o=vec3(p.x*c-p.z*n,p.y,p.x*n+p.z*c),r=vec3(d.x*c-d.z*n,d.y,d.x*n+d.z*c);r=mix(r,vec3(1e-3),lessThan(abs(r),vec3(1e-3)));vec3 m=1./r,a=-m*o,k=abs(m)*uBH[i].xyz,t1=a-k,t2=a+k;float tn=max(max(t1.x,t1.y),t1.z),tf=min(min(t2.x,t2.y),t2.z),w=mix(.008,.20,clamp(tn,0.,1.));s*=1.-smoothstep(-w,w*.8,tf-tn)*smoothstep(-.01,.02,tf)*smoothstep(1.,.96,tn);}
 float dd=dot(d,d);for(int i=0;i<8;i++){if(uBR[i].w<.01)continue;vec3 q=uBR[i].xyz-P;float t=clamp(dot(q,d)/dd,0.,1.),e=length(P+d*t-uBR[i].xyz),w=.012+.10*t;s*=1.-.92*smoothstep(uBR[i].w+w,uBR[i].w-w*.7,e)*smoothstep(.0,.06,t);}return s;}
// one grain in a hundred is turned just so: which ones changes with every step of the light or the eye
vec4 spk(vec2 p,float s){vec2 g=p*s,c=floor(g),f=fract(g)-.5,h=h22(c);return vec4(normalize(vec3(h.x-.5,.52,h.y-.5)),smoothstep(.30,.06,length(f-(h-.5)*.45)));}
void main(){vec2 xz=vW.xz;float r=length(xz),dist=length(vW-uCam);vec3 V=normalize(uCam-vW);float k=smoothstep(17.,4.,dist),nk=smoothstep(8.5,2.4,dist);
 vec4 rl=texture(uRel,xz*.125+.5),rf=nk>0.?texture(uRel,mat2(.80,.60,-.60,.80)*xz*.71+.21):vec4(.5,.5,.34,1.);float a=rl.b+(rf.b-.34)*.42*nk;vec2 sl=(rl.rg-.5)*2.5+(rf.rg-.5)*1.55*nk;
 float ao=1.;for(int i=0;i<5;i++){vec4 s=uAO[i];if(s.w<.01)continue;vec2 v=xz-s.xy,q=abs(mat2(cos(s.z),-sin(s.z),sin(s.z),cos(s.z))*v)-s.w;float d=length(max(q,0.));ao*=1.-.78*exp(-d*13.);sl+=normalize(v+1e-4)*.55*exp(-d*d*260.);}
 vec3 N=normalize(vN+vec3(sl.x,0.,sl.y));float me=smoothstep(-.10,.10,uSn*1.42-.16-(textureLod(uN3,vec3(xz*.31,.7),0.).a*.72+rl.b*.45));N=normalize(mix(normalize(N+vec3(rl.r-.5,0.,rl.g-.5)*2.),N,me));
 ao*=mix(1.,smoothstep(-.35,1.25,r)*.82+.18,uTreeAO);ao*=mix(1.,.80+.55*a,me);float sh=shadow(vW,vN);if(uHL[2].w>.02)HS=inWay(vW+vec3(0.,.004,0.),uHL[2].xyz);
 float pool=.10+.90*exp(-r*r*.030),far=.045+1.36*exp(-r*r*.105);
 // the tree: a raking light that finds every crumb, and the same light coming back out of the snow, softer and redder
 float m=0.,m0=0.;for(int i=0;i<3;i++){float y=.55+float(i)*1.15;vec3 q=vec3(0.,y,0.)-vW;float qq=dot(q,q);q*=inversesqrt(qq);float kk=(1.10-float(i)*.28)/(qq+.46)*1.35/(1.+qq*.17);m+=max((dot(N,q)+.10)/1.10,0.)*kk;m0+=max((dot(vN,q)+.42)/1.42,0.)*kk;}
 vec3 l=uAm*vec3(.94,1.,1.10)*(.62+.38*N.y+1.25*max(N.z,0.))*ao*mix(.80*pool,1.,max(uDay,uDk*.92))+uDc*mix(1.9,1.,max(uDay,uDk))*max(dot(N,uDd),0.)*treeSh(vW)*mix(1.,sh,uDay)*mix(ao*.70*pool,mix(ao,1.,.5),max(uDay,uDk*.92))
  +TUN*vec3(1.12,.99,.83)*1.12*uWarm*far*ao*(m*1.12*mix(.05,1.,sh)+m0*vec3(.42,.27,.20)*mix(.30,1.,sh))+giftL(N,vW,.22)*ao*(.10+.90*exp(-dot(xz-uGP.xz,xz-uGP.xz)*1.6))+uFlashC*.7;
 vec3 alb=mix(uGc*(.35+1.1*a),vec3(.80,.85,.93)*(.82+.34*a),me);vec3 col=alb*l;k*=me;
 if(k>.01){vec3 Lt=normalize(vec3(0.,1.5,0.)-vW),Ht=normalize(Lt+V),Lh=uHL[2].xyz-vW,Hh=normalize(normalize(Lh)+V),Hm=normalize(uDd+V);float hq=uHL[2].w*HS/(dot(Lh,Lh)*2.2+.30);vec3 ct=TUN*vec3(1.,1.12,1.35)*m0*uWarm*far*sh*30.,ch=vec3(1.,.84,.62)*hq*7.,cm=uDc*(1.-uDay)*20.*pool;
  // the grains keep their size on the screen: two neighbouring sizes, cross-faded with the distance
  float lv=log2(1./(uPx1.y*uTanH*2.*dist*5.2)),l0=floor(lv),br=.25+1.5*pow(fract(rf.b*37.+rl.b*91.),2.);for(int i=0;i<2;i++){vec4 g=spk(xz+float(i)*3.7+l0,exp2(l0+float(i)));if(g.w<.01)continue;vec3 q=max(vec3(dot(g.xyz,Ht),dot(g.xyz,Hh),dot(g.xyz,Hm)),0.);q=pow(q,vec3(420.));col+=(ct*q.x+ch*q.y+cm*q.z)*g.w*k*br*(i==0?1.-lv+l0:lv-l0);}}
 {vec2 dq=xz*vec2(.16,.55)+vec2(-uWnd*.42,uWnd*.06);float dr=textureLod(uN3,vec3(dq,uTime*.03),0.).a*.6+textureLod(uN3,vec3(dq*vec2(2.7,2.2)-vec2(uWnd*.5,0.),uTime*.05),0.).a*.4;dr=smoothstep(.52,.80,dr)*smoothstep(2.5,7.,dist);col+=(l*.07+uMs*.06*mix(pool,1.,uDk))*dr*me;}
 {vec3 rv=reflect(-V,N);float sp=pow(max(dot(rv,uDd),0.),7.);col+=uDc*(sp*.13+max(-N.z*2.2-.10,0.)*.10)*uDk*ao*me;}float rim=pow(1.-max(dot(N,V),0.),3.);col+=(uHo*.16+uMd*.30)*rim*.5*ao*mix(pool,1.,uDk);
 col=fogged(col,vW);vec3 gd=-V;float gz=atan(gd.x,-gd.z),da=gz-atan(uDd.x,-uDd.z),gm=textureLod(uN3,vec3(gz*.75-uTime*.006,gd.y*2.6,uTime*.004),0.).a;vec3 hz=uMs*(.75+.5*gm)+uGl*exp(-da*da*.95)*.10;o=vec4(mix(col,hz,max(1.-exp(-pow(max(dist-8.,0.)*.034,1.4)),smoothstep(34.,47.,dist))),1.);}`;
/* a meadow of single blades, bent by the same air as everything else */
S.grassV=V+`layout(location=0) in vec2 aG;layout(location=1) in vec4 aA;layout(location=2) in vec4 aB;uniform mat4 uView,uProj;uniform float uTime3,uGr,uPxW;${AIR}${HASH}${LIT.replace(/float shLin[^]*?abs\(c\.y-\.5\)\)\)\);\}(?=\nvec3 treeL)/,'uniform float uSho;')}out vec3 vC;
void main(){float g=smoothstep(aB.x*.55,aB.x*.55+.45,uGr);if(g<.02){gl_Position=vec4(0.,0.,-2.,1.);vC=vec3(0.);return;}vec3 b=aA.xyz;float t=aG.y,H=aA.w*g;vec4 f=air(uProj*(uView*vec4(b,1.)));vec3 R=vec3(uView[0][0],uView[1][0],uView[2][0]);float wv=sin(uTime3*1.3+b.x*2.1+b.z*1.6)*.11+sin(uTime3*2.6+b.x*5.+b.z*3.)*.045;
 vec3 bd=vec3(cos(aB.y),0.,sin(aB.y))*(.16+.30*fract(aB.y*7.))+R*(wv+clamp(f.z*2.8,-.85,.85)+clamp(f.x*.30,-.4,.4));float bl=dot(bd,bd);vec3 p=b+vec3(0.,H*t*(1.-.32*min(bl,1.4)*t),0.)+bd*H*t*t;vec4 mv=uView*vec4(p,1.);mv.x+=aG.x*max(aB.z,-mv.z*uPxW*.52)*(1.-t*t*.94);gl_Position=uProj*mv;
 vec3 vd=normalize(p-uCam);float sh=treeSh(p);if(uSho>.5){vec3 sc=(uSM*vec4(b+vec3(0.,.05,0.),1.)).xyz*.5+.5;if(sc.x>.01&&sc.x<.99&&sc.y>.01&&sc.y<.99)sh*=.12+.88*step(sc.z-.003,textureLod(uShadow,sc.xy,0.).r);}vec3 a=mix(uGc*.42,mix(uGc,uGt,.20+.80*aB.w*aB.w),t*t*.6+t*.4);a*=.72+.55*fract(aB.x*17.3);vec3 l=uAm*(.55+1.5*t)*mix(1.55,1.,uDay)+uDc*mix(1.5,1.,uDay)*sh*(.25+.75*t)*(.55+.55*uDd.y+2.1*pow(max(dot(vd,uDd),0.),5.)*t);l+=giftL(vec3(0.,1.,0.),p,.9)*.8*t+uFlashC*.4*t;vC=fogged(a*l,p);}`;

/* ---------- tree ---------- */
const GROW=`uniform float uGrow;float grown(float h,float r){float k=clamp((uGrow*1.42-h*.80-r*.14)/.48,0.,1.);return k*k*(3.-2.*k);}`;
const TW=`uniform float uTime2;vec3 sway(vec3 p){float r=length(p.xz);float s=sin(uTime2*.8+p.y*1.7+p.x*1.3)*.0060+sin(uTime2*2.1+p.z*3.1+p.y*2.)*.0030;p+=vec3(s,s*.4,-s*.6)*r;vec4 q=uProj*(uView*vec4(p,1.));vec2 o=air(q).zw;o*=.15/(1.+length(o)*5.);o*=2.*uTanH*max(q.w,.1)*smoothstep(.05,1.9,r);return p+vec3(uView[0][0],uView[1][0],uView[2][0])*o.x+vec3(uView[0][1],uView[1][1],uView[2][1])*o.y;}`;
/* every needle is a ribbon that always shows its width to the camera */
S.needleV=V+`layout(location=0) in vec4 aG;layout(location=1) in vec4 aA;layout(location=2) in vec4 aB;layout(location=3) in vec4 aC;layout(location=4) in vec4 aD;
uniform mat4 uView,uProj;uniform vec3 uCam;uniform float uTime,uWarm,uFront,uGI,uPxW,uBeat,uAmb,uNN,uNq;uniform vec2 uRe;uniform vec3 uGP,uFlashC;uniform vec4 uHL[3];uniform vec2 uHz;${AIR}${GROW}${TW}
uniform vec3 uAm,uDc,uDd,uFg,uHc,uMs,uZe,uHo,uMd,uGc,uGt;uniform float uDay,uSn,uDk;out vec3 vC;
void main(){vec3 b=aA.xyz;float h=aD.w,rn=fract(aB.w);vec2 rd=normalize(b.xz+1e-4);float g=grown(h,rn);
 // the closer the shoot, the more needles it carries and the finer they are; each one grows in, none appears
 float nr=1.-smoothstep(3.7,8.6,length(b-uCam)),nu=floor(float(gl_VertexID)/3.)/uNN,lf=clamp((mix(.27,uNq,nr*nr*mix(.42,1.,smoothstep(.16,.50,aC.w)))*1.07-nu)/.07,0.,1.);
 if(g<=.001||lf<=0.||dot(rd,normalize(uCam.xz))<-.32){gl_Position=vec4(0.,0.,-2.,1.);vC=vec3(0.);return;}
 float len=aA.w*g,t=aG.x,ln=fract(aG.w),side=floor(aG.w)-1.;bool tw=side>1.5;vec3 T=normalize(aB.xyz),X=normalize(cross(T,vec3(.13,1.,.21))),Y=cross(X,T);
 float ca=aG.y,sa=aG.z,ro=rn*6.283;vec2 cs=vec2(ca*cos(ro)-sa*sin(ro),ca*sin(ro)+sa*cos(ro));vec3 O=tw?normalize(vec3(rd.x*.4,1.,rd.y*.4)):X*cs.x+Y*cs.y;
 // short underneath, fuller on top and to the sides, all of them leaning towards the tip
 float nl=mix((.050+.036*ln)*(1.-t*.35),(.036+.024*ln)*(1.-t*.30)*mix(.62,1.,smoothstep(-.95,.15,O.y)),nr)*mix(.6,1.,g)*lf;
 vec3 rt=b+T*t*len,dr=normalize(O*mix(.80,.74,nr)+T*mix(.72,.80,nr)+vec3(0.,.10,0.)),tip=rt+dr*nl;bool isT=side>.5&&!tw;
 vec3 p=sway(isT?tip:rt);vec4 mv=uView*vec4(p,1.);vec3 vd=mat3(uView)*(tw?T:dr);vec2 pr=normalize(vec2(-vd.y,vd.x)+1e-5);float z=max(-mv.z,.05);float w=max(mix(.0034,.0022,nr),uPxW*z*.58*(1.30-.30*nr));
 if(tw){w=max(.0040*(1.-t*.55),uPxW*z*.6);mv.xy+=pr*w*(side<2.5?-1.:1.);}else if(!isT)mv.xy+=pr*w*(side<-.5?-1.:1.);gl_Position=uProj*mv;
 vec3 N=normalize(O+vec3(rd.x,.25,rd.y)*.55),vv=normalize(uCam-p);float ao=aC.w*mix(.50,1.,t)*(isT?1.:tw?.8:.42);
 vec3 alb=mix(vec3(.013,.044,.027),vec3(.036,.094,.044),ln)*(.7+.6*rn);alb=mix(alb,vec3(.075,.140,.050),(isT?.55:.10)*fract(rn*5.3)*nr);if(tw)alb=vec3(.060,.034,.018);
 // what is left of the snow lies on some shoots, on their upper side
 float fr=smoothstep(.10,.80,O.y+.25*sin(rn*40.+t*9.))*smoothstep(.70,.86,fract(rn*7.7+t*.10))*(isT?.9:.5)*(tw?0.:1.);alb=mix(alb*(1.+uDay*vec3(.35,.45,.10)),vec3(.55,.63,.76),fr*.62*uSn);float ice=(1.-smoothstep(h-.05,h+.12,uFront))*uSn;alb=mix(alb,vec3(.70,.74,.84)*(.70+.45*rn),ice*(isT?.94:.80));
 vec3 vv0=-vv;vec3 l=(uAm*(2.08+2.2*ice)*(.6+.4*N.y)+uDc*(2.0*max(dot(N,uDd),0.)+(uDay+uDk*.30)*1.5*pow(max(dot(vv0,uDd),0.),3.)))*ao+ice*(uAm*vec3(9.6,9.0,7.8)+uDc*(.05+.62*pow(max(dot(vv0,uDd),0.),4.)*aC.w))*(.40+.60*aC.w)*(.7+.3*t)+uDc*uDay*5.0*pow(max(dot(vv0,uDd),0.),4.)*pow(aC.w,3.)*t*t*(isT?1.:.3);
 float lit=smoothstep(0.,.07,uFront-h)*mix(1.,uRe.y,smoothstep(0.,.10,uRe.x-h));
 vec3 q1=b+aC.xyz-p,q2=b+aD.xyz-p;float d1=dot(q1,q1),d2=dot(q2,q2);vec3 l1=q1*inversesqrt(d1),l2=q2*inversesqrt(d2);float e1=(.30+.70*max(dot(N,l1),0.))/(d1*62.+1.),e2=(.30+.70*max(dot(N,l2),0.))/(d2*62.+1.);
 l+=vec3(1.,.56,.225)*(e1+e2)*1.62*lit*uWarm*(1.+uBeat*.25);l+=vec3(1.,.42,.13)*lit*uWarm*.050*ao;
 vec3 gq=uGP-p;l+=vec3(1.,.62,.3)*uGI*.10/(dot(gq,gq)*1.6+.4);for(int i=0;i<3;i++){vec3 hq=uHL[i].xyz-p;float hd=dot(hq,hq);l+=vec3(1.,.60,.30)*uHL[i].w*(.25+.75*max(dot(N,hq)*inversesqrt(hd),0.))/(hd*4.2+.10)*.62;}l+=uFlashC*(.3+.7*max(N.z,0.))*ao;
 l+=vec3(1.,.50,.18)*(e1+e2)*lit*uWarm*pow(1.-abs(dot(vv,N)),3.)*.9;
 // wax: a thin line of light runs along a needle that turns the right way
 vec3 gls=vec3(0.);if(!tw){float a1=dot(dr,normalize(l1+vv)),a2=dot(dr,normalize(l2+vv));gls=vec3(1.,.72,.42)*(pow(max(1.-a1*a1,0.),26.)/(d1*70.+1.)+pow(max(1.-a2*a2,0.),26.)/(d2*70.+1.))*lit*uWarm*.115*(isT?.35:1.)*(1.-ice)*aC.w;}
 float dist=length(p-uCam);vC=mix(alb*l+gls,uFg,1.-exp(-max(dist-7.,0.)*.055));vC=mix(vC,uHc,uHz.x*smoothstep(uHz.y,uHz.y+1.7,dist));}`;
S.flat=V+`in vec3 vC;out vec4 o;void main(){o=vec4(vC,1.);}`;
/* wood and lying snow share one instanced capsule */
S.limbV=V+`layout(location=0) in vec3 aG;layout(location=1) in vec4 aA;layout(location=2) in vec4 aB;layout(location=3) in vec4 aC;layout(location=4) in vec4 aD;
uniform mat4 uView,uProj;uniform vec3 uCam;uniform float uSnowy,uSn,uFront;${AIR}${GROW}${TW}out vec3 vW,vN,vL1,vL2;out vec3 vP;
void main(){vec3 b=aA.xyz;float h=aD.w,rn=fract(aB.w);float g=grown(h,rn);if(uSnowy>.5)g=smoothstep(.35,1.,g)*smoothstep(rn*.62,rn*.62+.38,uSn)*(1.-smoothstep(0.,.13+.10*rn,uFront-h));vec2 rd=normalize(b.xz+1e-4);if(g<=.001||dot(rd,normalize(uCam.xz))<-.45){gl_Position=vec4(0.,0.,-2.,1.);vW=vN=vL1=vL2=vP=vec3(0.);return;}
 vec3 T=normalize(aB.xyz),X=normalize(cross(T,vec3(.01,1.,.02))),Y=cross(X,T);vec3 n,p;
 if(uSnowy>.5){vec3 q=aG;float xx=q.x*q.x,lump=1.+.20*sin(q.x*4.2+rn*40.)+.13*sin(q.x*7.7+q.z*2.6+rn*70.);vec3 s=vec3(aA.w*.60,aC.w*.46*(1.-.62*xx),aC.w*.80*(1.-.55*xx))*g;p=b+T*q.x*s.x+Y*(max(q.y,-.30)*s.y*lump-aC.w*.13+sin(q.x*3.+rn*20.)*aC.w*.10)+X*(q.z*s.z*lump+sin(q.x*2.6+rn*33.)*aC.w*.16);n=normalize(T*q.x/s.x+Y*q.y/s.y+X*q.z/s.z);}
 else{float t=aG.x;float r=aC.w*mix(1.,.35,t);p=b+T*t*aA.w*g+(X*aG.y+Y*aG.z)*r;n=normalize(X*aG.y+Y*aG.z);}
 p=sway(p);vW=p;vN=n;vP=vec3(abs(aG.x),aG.y,rn);vL1=b+aC.xyz;vL2=b+aD.xyz;gl_Position=uProj*uView*vec4(p,1.);}`;
S.limbF=V+`in vec3 vW,vN,vL1,vL2,vP;out vec4 o;uniform float uSnowy,uFront,uBeat;uniform vec2 uRe;${HASH}${LIT}
void main(){vec3 N=normalize(vN),V=normalize(uCam-vW);vec3 a;float r=length(vW.xz);
 if(uSnowy>.5){float nb=textureLod(uN3,vW*3.7+vP.z*7.,0.).a*.6+textureLod(uN3,vW*9.1,0.).a*.4;if(nb<.13+.40*pow(vP.x,5.)+.30*smoothstep(-.02,-.45,vP.y))discard;vec3 g=textureLod(uN3,vW*2.3,0.).rgb-.5,g2=textureLod(uN3,vW*6.1,0.).rgb-.5;N=normalize(N+g*.42+g2*.34);N=normalize(mix(N,vec3(0.,1.,0.),.22));a=vec3(.72,.77,.86)*(.86+.28*nb);}else a=vec3(.060,.034,.020)*(.5+textureLod(uN3,vW*vec3(9.,3.,9.),0.).a);
 float h=clamp((vW.y-.35)/5.3,0.,1.),lit=smoothstep(0.,.07,uFront-h)*mix(1.,uRe.y,smoothstep(0.,.10,uRe.x-h));float ao=mix(.30,1.,smoothstep(.0,.55,r/(2.05*(1.-h)+.12)));float ice=uSnowy>.5?0.:(1.-smoothstep(h-.05,h+.12,uFront))*uSn;a=mix(a,vec3(.62,.66,.76),ice*.82);
 vec3 l=(uAm*(2.08+5.*ice)*(.6+.4*N.y)+uDc*2.0*max(dot(N,uDd),0.))*mix(ao,1.,ice*.5);
 vec3 q1=vL1-vW,q2=vL2-vW;float d1=dot(q1,q1),d2=dot(q2,q2);float wr=uSnowy>.5?.45:.1;float e1=max((dot(N,q1)*inversesqrt(d1)+wr)/(1.+wr),0.)/(d1*60.+1.),e2=max((dot(N,q2)*inversesqrt(d2)+wr)/(1.+wr),0.)/(d2*60.+1.);
 l+=vec3(1.,.50,.185)*(e1+e2)*1.25*lit*uWarm*(1.+uBeat*.25);l+=vec3(1.,.42,.13)*lit*uWarm*.050*ao;l+=giftL(N,vW,.3)*.5+uFlashC*(.3+.7*max(N.z,0.))*ao;if(uSnowy>.5){l+=vec3(1.,.56,.24)*(1./(d1*26.+1.)+1./(d2*26.+1.))*.16*lit*uWarm;float y=dot(l,vec3(.30,.55,.15));l=mix(l,y*vec3(1.18,1.02,.86),.55);}
 o=vec4(fogged(a*l,vW),1.);}`;
S.bulbV=V+`layout(location=0) in vec4 aA;layout(location=1) in vec4 aB;uniform vec3 uCam;uniform float uFront,uWarm,uTime,uBeat,uGlow,uKeep,uBp;uniform vec2 uRe;${PTS}${GROW}${TW}
void main(){float h=aA.w;vec3 p=sway(aA.xyz);float hs=fract(aB.x*7.31+aB.y*3.17);float lit=smoothstep(0.,.045,uFront-h)*uWarm*smoothstep(uKeep+.02,uKeep-.10,hs);if(lit<.003||dot(normalize(p.xz+1e-4),normalize(uCam.xz))<-.30){gl_Position=vec4(0.,0.,-2.,1.);gl_PointSize=1.;vA=0.;vCol=vec3(0.);vSoft=0.;vS=vec2(0.);return;}
 float wv=fract(uBp-h*.85+aB.x*.10);float br=.70+.12*sin(uTime*(.6+aB.x*.8)+aB.x*40.)+.62*exp(-wv*4.6)*smoothstep(0.,.06,wv);float fl=exp(-pow((uFront-h-.035)*20.,2.))*step(uFront,1.12)+exp(-pow((uRe.x-h-.035)*16.,2.))*step(uRe.x,1.12)*.9;br*=mix(1.,uRe.y,smoothstep(0.,.07,uRe.x-h));
 vec3 c=mix(vec3(1.,.53,.195),vec3(1.,.655,.32),aB.y);if(uGlow>.5)put(p,c*(.118+fl*.8)*br*lit,.42,.30,vec2(0.));else put(p,mix(c,vec3(1.,.82,.58),.36)*(12.+aB.z*5.+fl*18.)*br*lit,1.,.034,vec2(0.));}`;
S.ballV=V+`layout(location=0) in vec2 aG;layout(location=1) in vec4 aA;layout(location=2) in vec4 aB;uniform mat4 uView,uProj;uniform float uShow,uTime2;${AIR}out vec2 vQ;out vec3 vW;flat out vec4 vB;flat out vec3 vC;flat out float vR;
void main(){float g=smoothstep(0.,.12,uShow-aB.w);vec3 c=aA.xyz;c.x+=sin(uTime2*.9+aB.z*30.)*.006;float r=aA.w*g;vec3 R=vec3(uView[0][0],uView[1][0],uView[2][0]),U=vec3(uView[0][1],uView[1][1],uView[2][1]),F=vec3(uView[0][2],uView[1][2],uView[2][2]);vec4 aq=uProj*(uView*vec4(c,1.));vec2 ao=air(aq).zw;ao*=.15/(1.+length(ao)*5.)*2.*uTanH*max(aq.w,.1);c+=R*ao.x+U*ao.y;vQ=aG*1.42;vec3 p=c+(R*vQ.x+U*vQ.y+F*.6)*r;vW=p;vB=aB;vC=c;vR=r;gl_Position=g<=0.?vec4(0.,0.,-2.,1.):uProj*uView*vec4(p,1.);}`;
S.ballF=V+`in vec2 vQ;in vec3 vW;flat in vec4 vB;flat in vec3 vC;flat in float vR;uniform mat4 uView;out vec4 o;${HASH}${LIT}
void main(){vec3 R=vec3(uView[0][0],uView[1][0],uView[2][0]),U=vec3(uView[0][1],uView[1][1],uView[2][1]),F=vec3(uView[0][2],uView[1][2],uView[2][2]);float r2=dot(vQ,vQ);
 if(r2>1.){float cw=.135,cy=vQ.y;if(abs(vQ.x)<cw&&cy>.88&&cy<1.16){float s=vQ.x/cw;vec3 N=normalize(R*s+F*sqrt(max(1.-s*s,0.)));o=vec4(vec3(1.,.70,.36)*(env(reflect(-F,N),3.2)*.9+.004)*(.6+.4*step(.5,fract(vQ.x*30.))),1.);return;}float lr=length((vQ-vec2(0.,1.22))*vec2(1.,1.));if(abs(lr-.075)<.018){o=vec4(vec3(.9,.6,.3)*.10*uWarm+.004,1.);return;}discard;}
 float z=sqrt(1.-r2);vec3 N=normalize(R*vQ.x+U*vQ.y+F*z),V=normalize(uCam-vC),rf=reflect(-V,N);float fr=.045+.955*pow(1.-max(dot(N,V),0.),5.);float k=vB.x;
 vec3 tint=k<.5?vec3(.30,.010,.022):k<1.5?vec3(.90,.60,.30):vec3(.75,.80,.88);vec3 e=env(rf,.4),e2=env(rf,3.6);vec3 c;
 if(k<1.5)c=tint*(e*1.15+e2*.35)+e*fr;else{vec3 t=refract(-V,N,.72);c=env(t,1.2)*.55*tint+e*(fr*1.2+.05);}
 float dy=smoothstep(-.2,.9,N.y)*smoothstep(.45,.8,textureLod(uN3,N*.35+vB.z,0.).a);c=mix(c,vec3(.75,.8,.9)*(ambL(N)+TUN*uWarm*.10),dy*.55*uSn);
 o=vec4(fogged(c,vW),1.);}`;

/* ---------- gifts ---------- */
S.meshV=V+`layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;uniform mat4 uView,uProj,uModel;out vec3 vW,vN,vL,vLN;out vec4 vC;void main(){vec4 w=uModel*vec4(aP,1.);vW=w.xyz;vL=aP;vLN=aN;vC=aC;vN=mat3(uModel)*aN;gl_Position=uProj*uView*w;}`;
S.depF=V+`out vec4 o;void main(){o=vec4(1.);}`;
S.paperF=V+`in vec3 vW,vN,vL,vLN;in vec4 vC;out vec4 o;uniform vec3 uPaper,uHalf;uniform float uOpen,uGlow,uLid,uCover,uYaw,uFine,uSoft;${HASH}${LIT}
void main(){vec3 N=normalize(vN),V=normalize(uCam-vW);if(dot(N,V)<0.)N=-N;vec3 an=abs(vLN);
 if(uOpen>.5&&vLN.y>.6){vec2 m=uHalf.xz-abs(vL.xz);float w=min(m.x,m.y),ins=smoothstep(.0085,.0110,w);vec3 rimc=uPaper*(lightAll(N,vW,.2,1.)+vec3(1.,.66,.36)*uGlow*.25);
  vec3 rd=-V;float cy=cos(uYaw),sy=sin(uYaw);rd=vec3(rd.x*cy-rd.z*sy,rd.y,rd.x*sy+rd.z*cy);vec3 hb=vec3(uHalf.x-.010,uHalf.y-.006,uHalf.z-.010);vec3 t3=(sign(rd)*hb-vL)/rd;float t=min(min(t3.x,t3.z),rd.y<0.?(-hb.y-vL.y)/rd.y:1e3);vec3 q=vL+rd*t;float fl=step(q.y,-hb.y+.002);
  vec3 lp=vec3(0.,-hb.y*.45,0.);vec3 dl=lp-q;float dd=dot(dl,dl);float dp=(q.y+hb.y)/(2.*hb.y);float gr=.86+.22*textureLod(uN3,q*9.,0.).a;vec3 wall=vec3(1.,.60,.27)*uPaper*gr*uGlow*(.030/(dd+.012))*mix(1.,.55,dp);
  float core=exp(-dot(q.xz,q.xz)*90.)*fl;wall+=vec3(1.,.78,.50)*uGlow*core*2.2;wall*=mix(1.,.72,smoothstep(.03,0.,min(hb.x-abs(q.x),hb.z-abs(q.z)))*fl);o=vec4(mix(rimc,wall,ins),1.);return;}
 // heavy uncoated paper: fibre, a few soft creases, folded ends on two sides
 vec3 q=vL*3.1+uHalf*7.;vec3 g=textureLod(uN3,q*.55,0.).rgb-.5,g2=textureLod(uN3,q*3.7,0.).rgb-.5;float cr=0.;
 if(an.x>.7&&uLid<.5&&uFine<.5){vec2 f=vec2(abs(vL.z)/uHalf.z,(vL.y+uHalf.y)/(2.*uHalf.y));float ln=abs(f.y-(.5+.5*(f.x-.02)))*.5;float ln2=abs((1.-f.y)-(.5+.5*(f.x-.02)))*.5;cr=smoothstep(.012,.0,min(ln,ln2))*step(.02,f.x);N=normalize(N+vec3(0.,(f.y>.5?1.:-1.)*smoothstep(.05,0.,min(ln,ln2))*.18,0.));}
 N=normalize(N+(g*.055+g2*.050)*mix(1.,.22,uFine));float sh=shadow(vW,normalize(vN));float mx;vec3 l=ambS(N,sh)+treeL(N,vW,.34,mx)*mix(sh,1.,.3)+bounce(N,vW)*1.5+giftL(N,vW,.15)*.8+uFlashC*(.3+.7*max(N.z,0.))+keyL(N,vW)+vec3(1.,.90,.77)*uFine*uSoft*max((dot(N,normalize(vec3(-.52,.58,.63)))+.10)/1.10,0.);
 float base=mix(mix(.18,.42,uFine),1.,smoothstep(-uHalf.y,-uHalf.y+mix(.16,.10,uFine),vL.y))*mix(1.,vC.y,step(1.5,uLid));if(uLid>.5&&uLid<1.5)base=mix(.75,1.,smoothstep(-uHalf.y,uHalf.y,vL.y));
 vec3 alb=uPaper*(mix(.90,.965,uFine)+mix(.16,.05,uFine)*textureLod(uN3,q*7.,0.).a)*(1.-cr*.38);if(uLid>1.5){float rin=length(vL.xz);bool ins=dot(vN,vec3(V))*1.<0.;vec3 rd=normalize(vec3(vL.x,0.,vL.z)+1e-4);if(dot(normalize(vN),V)*dot(vLN,rd)<0.)base*=mix(.05,.80,smoothstep(-.35,.13,vL.y));}vec3 c=alb*l*base;
 vec3 Lt=normalize(vec3(0.,1.6,0.)-vW);c+=TUN*uWarm*ggx(N,V,Lt,.46)*sh*.22/(dot(vW.xz,vW.xz)*.3+.5);c+=env(reflect(-V,N),4.6)*(.012+.10*pow(1.-max(dot(N,V),0.),5.))*base;
 float sn=uSn*uCover*smoothstep(.62,.95,N.y)*smoothstep(.40,.62,textureLod(uN3,vec3(vW.xz*.9,.4)+uHalf,0.).a+.18*textureLod(uN3,vec3(vW.xz*5.,.8),0.).a);c=mix(c,vec3(.80,.85,.93)*(ambL(vec3(0.,1.,0.))+treeL(vec3(0.,1.,0.),vW,.4,mx)*sh),sn);
 if(uFine>.5&&uLid<1.5){ // a hairline of gold leaf, set in from the edge of the lid
  float gd=9.;if(uLid>.5){vec2 m=uHalf.xz-abs(vL.xz);gd=an.y>.7?abs(min(m.x,m.y)-.021):abs(vL.y+uHalf.y-.0125);}float gw=max(fwidth(gd),.0004),ga=smoothstep(.0013+gw,.0013-gw*.2,gd);vec3 R=reflect(-V,N),H1=normalize(normalize(uHL[2].xyz-vW)+V);c=mix(c,vec3(1.,.67,.30)*(env(R,2.4)*1.2+l*.55+uSoft*.5*pow(max(dot(N,normalize(vec3(-.52,.58,.63)+V)),0.),6.)+vec3(1.,.8,.6)*uHL[2].w*HS*pow(max(dot(N,H1),0.),24.)*.5),ga*.92);}
 {float sd=uHalf.y-vL.y;float seam=uLid>.5?0.:step(an.y,.7)*uGlow*(exp(-sd*95.)*1.5+exp(-sd*26.)*.20);if(uLid>.5&&uLid<1.5)seam=step(vLN.y,-.5)*uGlow*.9;c+=vec3(1.,.57,.235)*seam;}o=vec4(fogged(c,vW),1.);}`;
/* thin paper: it carries the light inside it, darker where two sheets lie over each other */
S.wrapF=V+`in vec3 vW,vN,vL,vLN;in vec4 vC;out vec4 o;uniform float uGlow,uSoft;${HASH}${LIT}
void main(){vec3 N=normalize(vN),V=normalize(uCam-vW),rd=normalize(vec3(vL.x,0.,vL.z)+1e-4);bool ins=dot(vLN,rd)*dot(N,V)<0.;if(dot(N,V)<0.)N=-N;vec3 g=textureLod(uN3,vL*2.7+vC.w*.3,0.).rgb-.5,g2=textureLod(uN3,vL*8.9,0.).rgb-.5;N=normalize(N+g*.13+g2*.09);
 float t=vC.z,sh=shadow(vW,N),mx,mb;vec3 l=ambS(N,sh)+treeL(N,vW,.2,mx)*sh+bounce(N,vW)*.6+giftL(N,vW,.2)*.8+uFlashC*(.3+.7*max(N.z,0.))+keyL(N,vW);vec3 bk=treeL(-N,vW,.1,mb)*.40+hl(-N,vW,.2)*.12;
 vec3 alb=vec3(.72,.655,.555)*(.93+.12*textureLod(uN3,vL*13.,0.).a);float ov=smoothstep(.62,.98,abs(vC.x))*(1.-vC.w*.4);float ao=ins?mix(.16,.75,smoothstep(.55,1.,t)):vC.y;
 vec3 c=alb*(l*ao+bk*vec3(1.,.80,.60));
 // the light in the middle of it, seen through one sheet or two
 float gl=uGlow*(.20+.80*exp(-pow((vL.y+.36)*2.3,2.)))*(1.-.50*ov)*(ins?.8:1.)*(1.+g.x*.28+g2.y*.22)*mix(1.,.38,smoothstep(.70,1.,t));c+=vec3(1.,.60,.275)*alb*gl;
 vec3 K=normalize(vec3(-.545,.622,.562));c+=vec3(1.,.93,.84)*uKey*pow(max(dot(N,normalize(K+V)),0.),14.)*.030*ao;c+=env(reflect(-V,N),4.8)*(.015+.10*pow(1.-max(dot(N,V),0.),5.))*ao;
 float cut=smoothstep(.985,1.,t)+smoothstep(.985,1.,abs(vC.x));c*=1.+.35*min(cut,1.);o=vec4(fogged(c,vW),1.);}`;
S.sprigF=V+`in vec3 vW,vN,vL;in vec4 vC;out vec4 o;${HASH}${LIT}
void main(){vec3 N=normalize(vN),V=normalize(uCam-vW);if(dot(N,V)<0.)N=-N;float sh=shadow(vW,N),mx,mb;vec3 l=ambS(N,sh)+treeL(N,vW,.35,mx)*sh+giftL(N,vW,.3)+uFlashC*.6+keyL(N,vW)*1.1;vec3 bk=treeL(-N,vW,.1,mb);float n=textureLod(uN3,vL*5.,0.).a;
 vec3 a=vC.z>.5?vec3(.80,.77,.72):mix(vec3(.050,.070,.040),vec3(.125,.150,.105),n)*(1.+.35*smoothstep(.75,1.,vC.x));vec3 c=a*(l+bk*.35)*vC.y;if(vC.z<.5){vec3 K=normalize(vec3(-.545,.622,.562));c+=vec3(.80,.90,.88)*uKey*pow(max(dot(N,normalize(K+V)),0.),9.)*.026*vC.y;}o=vec4(fogged(c,vW),1.);}`;
S.satinF=V+`in vec3 vW,vN,vL,vLN;in vec4 vC;out vec4 o;uniform vec3 uRib;uniform float uGlow,uSoft;${HASH}${LIT}
void main(){vec3 N=normalize(vN),V=normalize(uCam-vW);
 // which way the ribbon runs, read from how its width changes across the picture
 vec3 d1=dFdx(vW),d2=dFdy(vW),r1=cross(d2,N),r2=cross(N,d1);vec3 B=r1*dFdx(vC.x)+r2*dFdy(vC.x);float bl=length(B);B=bl>1e-7?B/bl:vec3(1.,0.,0.);if(dot(N,V)<0.)N=-N;vec3 T=normalize(cross(B,N));
 float sh=mix(.25,1.,shadow(vW,N)),k=clamp(vC.x,-1.,1.);vec3 g=textureLod(uN3,vL*1.7,0.).rgb-.5,g2=textureLod(uN3,vL*5.3+.3,0.).rgb-.5;N=normalize(N+g*.16+g2*.05+B*(k*.24+.07*sin(k*2.6+g.x*2.)));
 float mx;vec3 l=ambS(N,sh)+treeL(N,vW,.25,mx)*sh+bounce(N,vW)+giftL(N,vW,.3)+uFlashC*.6+keyL(N,vW);vec3 K=normalize(vec3(-.52,.58,.63));l+=vec3(1.,.90,.77)*uSoft*max((dot(N,K)+.10)/1.10,0.);
 vec3 Lt=normalize(vec3(0.,1.8,0.)-vW),H=normalize(Lt+V),Hk=normalize(K+V),Lh=uHL[2].xyz-vW,Hh=normalize(normalize(Lh)+V);float hq=uHL[2].w*HS/(dot(Lh,Lh)*2.4+.25);
 // satin: the light runs along the threads in one broad band, much less across them
 float t1=dot(T,H),t2=dot(T,Hk),t3=dot(T,Hh);vec3 sp=TUN*uWarm*mx*sh*(pow(max(1.-t1*t1,0.),22.)*.50+pow(max(dot(N,H),0.),14.)*.35)+vec3(1.,.90,.80)*uSoft*pow(max(1.-t2*t2,0.),20.)*pow(max(dot(N,Hk),0.),5.)*.85+vec3(1.,.74,.48)*hq*pow(max(1.-t3*t3,0.),20.)*pow(max(dot(N,Hh),0.),4.)*.60+vec3(1.,.91,.82)*uKey*.10*pow(max(1.-t2*t2,0.),20.)*pow(max(dot(N,Hk),0.),5.);
 float ed=smoothstep(.86,.97,abs(k)),ao=vC.y;vec3 deep=uRib*vec3(.62,.50,.50),c=mix(deep,uRib*1.12,smoothstep(.0,.55,dot(l,vec3(.33))*9.))*l*ao*(1.-ed*.28);
 c+=mix(uRib,vec3(1.),.20)*(sp+env(reflect(-V,N),5.2)*.34)*ao;c+=uRib*pow(1.-max(dot(N,V),0.),3.)*(l*1.2+uDc)*ao;
 c*=.96+.04*sin(k*52.);c+=uRib*vec3(1.,.6,.3)*uGlow*.30;o=vec4(fogged(c,vW),1.);}`;

/* ---------- roses: two baked states blended, occlusion baked for both sides ---------- */
const ROSE=`uniform float uRose,uMore,uTime3,uFz;uniform mat4 uM;${AIR}
float gr(vec4 r1){return smoothstep(r1.w,r1.w+.22,uRose);}float op(vec4 r1,vec4 r2){return clamp(smoothstep(r1.w+.06,r1.w+.62,uRose)*(.55+.45*r2.y)*mix(.66,1.,uFz)+uMore*.5,0.,1.12);}
mat3 basis(vec4 r0,vec4 r1,vec4 r2){vec2 w=vec2(0.);if(uFz>.5)w=air(uProj*(uView*vec4(r0.xyz+vec3(0.,.1,0.),1.))).zw*2.2;vec3 up=normalize(vec3(r1.x+sin(uTime3*.55+r2.x*6.28)*.018+w.x,1.+w.y*.4,r1.y+cos(uTime3*.47+r2.x*5.)*.016));vec3 r=normalize(cross(up,vec3(0.,0.,1.)));return mat3(r,up,cross(r,up));}
vec3 spin(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(v.x*c+v.z*s,v.y,-v.x*s+v.z*c);}`;
S.roseV=V+`layout(location=0) in vec3 aP;layout(location=1) in vec3 aQ;layout(location=2) in vec3 aN;layout(location=3) in vec3 aM;layout(location=4) in vec4 aO;layout(location=5) in vec4 aU;layout(location=6) in vec4 aR0;layout(location=7) in vec4 aR1;layout(location=8) in vec4 aR2;
uniform mat4 uView,uProj;${ROSE}out vec3 vW,vN;out vec4 vO,vU;out float vRn;
void main(){float g=gr(aR1),b=op(aR1,aR2);mat3 B=basis(aR0,aR1,aR2);vec3 l=mix(aQ,aP,b)*1.2,n=normalize(mix(aM,aN,clamp(b,0.,1.)));float a=aR2.x*6.283;l=spin(l,a);n=spin(n,a);
 float s=aR0.w*mix(.25,1.,g);vec3 top=aR0.xyz+B[1]*aR1.z*g;if(uFz<.5){vec3 up=normalize(vec3(aR1.x*2.15,1.,aR1.y*2.15)),r=normalize(cross(up,vec3(0.,0.,1.)));B=mat3(r,up,cross(r,up));}vW=(uM*vec4(top+B*l*s,1.)).xyz;vN=mat3(uM)*(B*n);vO=vec4(mix(aO.zw,aO.xy,clamp(b,0.,1.)),b,0.);vU=aU;vRn=aR2.z;gl_Position=g<=.001?vec4(0.,0.,-2.,1.):uProj*uView*vec4(vW,1.);}`;
S.roseF=V+`in vec3 vW,vN;in vec4 vO,vU;in float vRn;out vec4 o;uniform float uFz;${HASH}${LIT}
void main(){vec3 N=normalize(vN),V=normalize(uCam-vW);bool f=dot(N,V)>0.;if(!f)N=-N;float ao=f?vO.x:vO.y;float u=vU.x,v=vU.y*2.-1.,t=vU.z;
 float ve=textureLod(uN3,vec3(v*1.7+vRn,u*.35,t*3.),0.).a;N=normalize(N+(textureLod(uN3,vec3(v*2.6,u*1.1,t*5.+vRn),0.).rgb-.5)*.20);
 float sh=shadow(vW,N);float mx;vec3 lt=treeL(N,vW,.10,mx)*sh;vec3 l=(ambS(N,sh)+bounce(N,vW)*.8+giftL(N,vW,.2)+uFlashC*(.3+.7*max(N.z,0.))+keyL(N,vW)*1.25)*ao+lt*mix(ao,1.,.25);
 vec3 a=mix(vec3(.080,.0018,.0052),vec3(.360,.0085,.0190),smoothstep(.10,.95,u)*(.45+.55*t));a*=(.78+.40*ve)*(.86+.28*vRn);a=mix(a,vec3(.16,.012,.012),smoothstep(.93,1.,u+abs(v)*.05)*.35);
 float mxb;vec3 bk=treeL(-N,vW,.0,mxb);vec3 c=a*l;c+=vec3(.42,.012,.018)*mxb*uWarm*sh*.30*mix(.3,1.,u)*ao; // light through the petal
 float vel=pow(1.-abs(dot(N,V)),2.6);c+=vec3(.36,.05,.07)*vel*(l*.50)*ao;c*=mix(.62+.60*ao,1.,uFz);
 vec3 Lt=normalize(vec3(0.,1.6,0.)-vW);c+=TUN*uWarm*ggx(N,V,Lt,.52)*sh*ao*.10*mx;c+=keyL(N,vW)*ao*pow(max(dot(N,normalize(vec3(-.545,.622,.562)+V)),0.),18.)*.045;
 float fz=smoothstep(.72,1.,u)*smoothstep(.55,.78,textureLod(uN3,vW*4.7,0.).a+.25*textureLod(uN3,vW*19.,0.).a)*smoothstep(.1,.7,N.y);c=mix(c,vec3(.78,.84,.93)*l,fz*.16*uFz*uSn);
 o=vec4(fogged(c,vW),1.);}`;
S.stemV=V+`layout(location=0) in vec3 aG;layout(location=6) in vec4 aR0;layout(location=7) in vec4 aR1;layout(location=8) in vec4 aR2;uniform mat4 uView,uProj;uniform float uKind;${ROSE}out vec3 vW,vN;out vec2 vUV;
void main(){mat3 B=basis(aR0,aR1,aR2);float g=gr(aR1),L=aR1.z*g,s=aR0.w;vec3 p,n;float id=float(gl_InstanceID%6);
 if(uKind<.5){float r=.0058*(1.15-aG.y*.3);p=aR0.xyz+B*vec3(aG.x*r,aG.y*L,aG.z*r);n=B*vec3(aG.x,0.,aG.z);vUV=vec2(aG.y,0.);}
 else if(uKind<1.5){float li=mod(id,3.);float an=aR2.x*6.283+li*2.2;float ln=(li<.5?.105:.080)*(s/.085)*smoothstep(aR1.w+.05,aR1.w+.3,uRose);float u=aG.x,v=aG.y,w=.31*pow(sin(3.1416*pow(u,.8)),.85)*(1.+.05*sin(u*46.));vec3 l=vec3(u*ln,(u*.55-u*u*.85)*ln+abs(v)*w*ln*.30,v*w*ln);
  vec3 l2=vec3((u+.04)*ln,((u+.04)*.55-(u+.04)*(u+.04)*.85)*ln+abs(v)*w*ln*.30,v*w*ln);vec3 tg=normalize(l2-l),bt=normalize(vec3(0.,sign(v)*.30,1.));n=cross(bt,tg);l=vec3(l.x*cos(an)-l.z*sin(an),l.y,l.x*sin(an)+l.z*cos(an));n=vec3(n.x*cos(an)-n.z*sin(an),n.y,n.x*sin(an)+n.z*cos(an));p=aR0.xyz+B[1]*L*(uFz>.5?.34+li*.20:.84+li*.045)+B*l*(uFz>.5?1.:.34);n=B*n;vUV=vec2(u,v);}
 else{float an=(mod(id,5.))*1.2566+aR2.x*6.;float u=aG.x,v=aG.y,w=.13*(1.-u*.92);float b=op(aR1,aR2);float th=mix(.15,1.9,b*.75);vec3 l=vec3(.045+sin(th*u)*.36*u+.02,cos(th*u*1.1)*.34*u-.02,v*w)*s*1.1;l=vec3(l.x*cos(an)-l.z*sin(an),l.y,l.x*sin(an)+l.z*cos(an));n=B*normalize(vec3(cos(an),-.4,sin(an)));p=aR0.xyz+B[1]*L+B*l;vUV=vec2(u,v);}
 vW=(uM*vec4(p,1.)).xyz;vN=mat3(uM)*n;gl_Position=g<=.001?vec4(0.,0.,-2.,1.):uProj*uView*vec4(vW,1.);}`;
S.stemF=V+`in vec3 vW,vN;in vec2 vUV;out vec4 o;uniform float uKind,uFz;${HASH}${LIT}
void main(){vec3 N=normalize(vN),V=normalize(uCam-vW);if(dot(N,V)<0.)N=-N;float vn1=uKind>.5&&uKind<1.5?smoothstep(.03,.0,abs(vUV.y))+smoothstep(.10,.0,abs(fract(vUV.x*7.-abs(vUV.y)*1.6)-.5))*.35:0.;vec3 a=mix(vec3(.010,.034,.014),vec3(.024,.060,.022),textureLod(uN3,vW*3.,0.).a)*(1.+vn1*.55);if(uKind<.5)a=mix(vec3(.030,.040,.016),vec3(.050,.022,.016),vUV.x);
 float sh=shadow(vW,N),mx;vec3 l=ambS(N,sh)+treeL(N,vW,.2,mx)*sh+giftL(N,vW,.3)+uFlashC*.6+keyL(N,vW);vec3 c=a*l;vec3 Lt=normalize(vec3(0.,1.6,0.)-vW);c+=TUN*uWarm*mx*ggx(N,V,Lt,.36)*sh*.16;c+=a*TUN*mx*uWarm*sh*pow(max(dot(-Lt,V),0.),2.)*.8;
 float fz=smoothstep(.45,.8,N.y)*smoothstep(.52,.75,textureLod(uN3,vW*3.3,0.).a);c=mix(c,vec3(.78,.84,.93)*l,fz*.10*step(.5,uKind)*uFz*uSn);o=vec4(fogged(c,vW),1.);}`;

/* ---------- popcorn ---------- */
S.cornV=V+`layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aO;layout(location=3) in vec4 aI;layout(location=4) in vec4 aQ;uniform mat4 uView,uProj;out vec3 vW,vN,vO,vL;out float vT;
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){float s=fract(aI.w);vec3 p=aP*1.2;vL=p;vW=aI.xyz+rot(aQ,p)*s;vN=rot(aQ,aN);vO=aO;vT=floor(aI.w)*.125;gl_Position=s<.003?vec4(0.,0.,-2.,1.):uProj*uView*vec4(vW,1.);}`;
S.cornF=V+`in vec3 vW,vN,vO,vL;in float vT;out vec4 o;${HASH}${LIT}
void main(){vec3 V=normalize(uCam-vW),N=normalize(vN);vec3 g=textureLod(uN3,vL*1.9+vT,0.).rgb-.5,g2=textureLod(uN3,vL*5.7+vT,0.).rgb-.5;N=normalize(N+g*.30+g2*.24);float ao=vO.x,th=vO.y,hu=vO.z;ao*=.86+.28*textureLod(uN3,vL*4.1,0.).a;
 vec3 aoc=pow(vec3(clamp(ao,0.,1.)),vec3(.82,1.12,1.75)); // bounce inside the folds is warm
 vec3 alb=mix(vec3(.91,.86,.72),vec3(.93,.72,.36),smoothstep(.55,.15,ao)*.75);alb=mix(alb,vec3(.20,.060,.012),hu*.9);alb*=.95+.08*vT;
 float sh=shadow(vW,N),mx;vec3 l=ambL(N)*1.3+treeL(N,vW,.45,mx)*sh+giftL(N,vW,.45)*1.5+uFlashC*(.3+.7*max(N.z,0.));
 vec3 K=normalize(vec3(-.62,.62,.48));float kd=dot(N,K);float ky=uKey*mix(.16,1.,smoothstep(.15,.75,vW.y));l+=vec3(1.,.90,.78)*ky*(max((kd+.32)/1.32,0.)*.92);l+=vec3(.42,.55,.85)*ky*max(dot(N,normalize(vec3(.8,.25,-.55))),0.)*.42;
 vec3 c=alb*l*aoc;c+=vec3(1.,.72,.40)*alb*th*(ky*.16*pow(max(dot(-K,V),0.)+.35,2.)+uGI*.035/(dot(uGP-vW,uGP-vW)+.3));
 c+=vec3(1.,.95,.88)*ky*ggx(N,V,K,.50)*.16*ao;o=vec4(fogged(c,vW),1.);}`;

/* ---------- snow ---------- */
const FLOW=`uniform sampler3D uN3;uniform float uTime,uFall,uWind,uTurb,uGust,uBurstK,uAsm,uSpin;uniform vec3 uBurst;
const vec3 BMIN=vec3(-8.,-.25,-7.);const vec3 BSZ=vec3(16.,13.8,21.);
vec3 swirl(vec3 p){vec3 a=textureLod(uN3,p*vec3(.055,.050,.055)+vec3(0.,uTime*.006,uTime*.004),0.).rgb-.5;vec3 b=textureLod(uN3,p*vec3(.17,.14,.17)+vec3(uTime*.013,-uTime*.009,0.),0.).rgb-.5;return a*vec3(3.4,1.5,3.4)*(.55+uGust*1.5)+b*vec3(1.05,.6,1.05);}
vec3 snowPos(vec4 a,vec4 b){float sp=.34+a.z*a.z*.95;vec3 p;p.y=BMIN.y+mod(a.y*BSZ.y-uFall*sp,BSZ.y);p.x=BMIN.x+mod(a.x*BSZ.x+uWind*(.45+b.x*.9),BSZ.x);p.z=BMIN.z+a.w*BSZ.z;float k=smoothstep(0.,1.2,p.y+.2);p+=swirl(p)*uTurb*k;p.x+=sin(uTime*(.8+b.y*1.4)+b.z*6.28)*.045;p.y=max(p.y,.02);return p;}`;
S.dustV=V+`layout(location=0) in vec4 aA;layout(location=1) in vec4 aB;layout(location=2) in vec4 aT;layout(location=3) in vec2 aK;
uniform float uFront,uWarm,uPulse,uDens,uHold,uVeil,uDk;uniform vec3 uFlashC,uCam,uAm,uDc,uDd,uMd;uniform vec4 uHL[3];uniform mat3 uCR;uniform sampler2D uY;uniform vec3 uPth[14];uniform float uWk;${FLOW}${PTS}
void main(){bool tree=aT.w>.5;float stk=0.;vec3 p=snowPos(aA,aB);
 // the snowfall is born from the crystal: every flake starts on its surface
 float cd=length(aK),st=aB.x*aB.x*.16+.05*aB.z+.10*(1.-clamp(cd,0.,1.)),bk=clamp((uBurstK-st)/(1.-st),0.,1.),be=1.-pow(1.-bk,2.6);vec3 cr=uBurst+uCR*vec3(aK,(aB.y-.5)*.03);vec3 dir=normalize(cr-uBurst+(aB.xyz-.5)*.28+1e-3);
 if(bk<1.){vec3 m=cr+dir*(be*2.6*(.4+aB.w))+swirl(cr+dir*be*2.)*be*.7;p=mix(m,p,smoothstep(.12,1.,be));}
 float born=smoothstep(0.,.02,uBurstK),a=born*smoothstep(-.03,.03,uDens-fract(aA.z*7.31+aB.w*.37));if(tree)a=born*smoothstep(-.05,.05,uDens*.62-fract(aA.z*3.17+aB.w*.71));
 float ve=textureLod(uN3,p*vec3(.052,.040,.052)+vec3(-uWind*.010,uFall*.012,uTime*.004),0.).a*.7+textureLod(uN3,p*vec3(.13,.09,.13)+vec3(-uWind*.02,uFall*.03,0.),0.).a*.3;a*=mix(1.,smoothstep(.36,.70,ve)*1.30,uVeil*smoothstep(.2,.9,uBurstK));
 float big=aB.w*aB.w,size=.0125+.017*big+.014*step(.985,aB.w),gl=pow(max(sin(uTime*(1.6+aB.y*4.)+aB.z*60.),0.),18.);
 // what lights a flake: the whole sky, the last light behind it, the tree
 vec3 vd=normalize(p-uCam);float ph=pow(max(dot(vd,uDd),0.),7.);vec3 sky=(uAm*(8.5+7.*aB.z)+uMd*.30)*(1.+.25*uDk),col=sky*(1.+gl*2.2)+uDc*(.50+2.4*ph)*(.55+.9*aB.z+gl*1.6);
 float dax=dot(p.xz,p.xz);col+=vec3(1.,.55,.24)*uWarm*1.55/(1.+dax*.30+max(p.y-5.2,0.)*1.6)*(.6+.8*aB.z);
 {float e0=1.-smoothstep(.0,.35,uBurstK);col=mix(col,mix(vec3(1.0,.72,.45)*1.25,vec3(.74,.84,1.05)*.95,smoothstep(.05,.75,cd+(aB.z-.5)*.5))*(.55+.9*aB.y+gl*3.),e0*.86);}
 if(tree){float h=clamp((aT.y-.3)/5.5,0.,1.),s0=h*.46+aB.x*.13,k=clamp((uAsm-s0)/.41,0.,1.);
  if(k>0.){ // round the trunk the way the light goes, inwards, and down on to a branch of its own
   float sr=length(p.xz),sa=atan(p.z,p.x),tr=length(aT.xz),da=mod(sa-atan(aT.z,aT.x),6.2832),ks=k*k*(3.-2.*k),ka=mix(ks,ks*ks*(3.-2.*ks),.30),kr=1.-pow(1.-ks,1.55),up=sin(ks*3.1416);
   float an=sa-da*ka,r=mix(sr,tr,kr)+up*(.10+.42*aB.w)*(1.-h*.6),y=mix(p.y,aT.y,ks)+up*(.12+.40*aB.z);vec3 wob=(textureLod(uN3,vec3(h*.7,an*.10,uTime*.04)+aB.xyz*.10,0.).rgb-.5)*up*.55;p=vec3(cos(an)*r,y,sin(an)*r)+wob;
   float fly=smoothstep(0.,.25,k)*(1.-smoothstep(.72,1.,k)),land=smoothstep(.80,.93,k)*(1.-smoothstep(.93,1.,k)),rs=smoothstep(.78,1.,k);stk=rs;
   col+=sky*fly*(.9+gl*2.)+(sky*2.4+vec3(1.,.72,.44)*.35)*land;a=mix(a,1.,smoothstep(.05,.5,k));
   float on=smoothstep(h-.02,h+.08,uFront)*uWarm,tw=pow(.5+.5*sin(uTime*(.5+aB.w*1.2)+aB.z*51.),14.);vec3 rest=mix(sky*(.62+tw*1.6)+uDc*.30,vec3(1.,.62,.30)*(.06+tw*1.6)+sky*.16,on);
   col=mix(col,rest,rs);size=mix(size,.0086+.004*big,rs);a=mix(a,mix(1.,.62,on)*(1.-.94*uHold),rs);}}
 for(int i=0;i<3;i++){vec3 lq=p-uHL[i].xyz;col+=vec3(1.,.64,.33)*uHL[i].w*1.9/(dot(lq,lq)*3.4+.12);}
 if(!tree&&aB.y<.17&&uWk>.002){float n=aB.y/.17,g0=fract(aA.x*7.13-uTime*(.34+.22*aA.w)),g=pow(g0,.82),x=g*13.,fi=min(floor(x),12.);int q=int(fi);vec3 c=mix(uPth[q],uPth[q+1],x-fi);float an=aA.z*6.283+g*(2.4+aB.z*3.),rr=(.030+.62*g*g)*sqrt(n);vec3 tn=normalize(uPth[q]-uPth[q+1]+1e-4),sx=normalize(cross(tn,vec3(.12,1.,.07))),sy=cross(sx,tn);vec3 w=c+(sx*cos(an)+sy*sin(an))*rr+(textureLod(uN3,c*.45+aB.xyz*.6,0.).rgb-.5)*.9*g;w.y-=g*g*.55;float e=smoothstep(0.,.05,g0)*pow(1.-g,1.35)*uWk;p=mix(p,w,step(.001,e));col=mix(vec3(1.,.88,.68)*3.4,vec3(1.,.60,.28)*1.25,smoothstep(0.,.45,g))*(.35+1.1*pow(aB.w,3.)+gl*3.);size=.0068+.011*aB.w*aB.w;a=e;}
 if(uPulse>0.&&uPulse<3.4){vec3 dv=p-vec3(0.,6.0,0.);float d=length(dv),g=exp(-pow((d-uPulse*6.4)/1.0,2.))*exp(-uPulse*.75);if(!tree)p+=dv/max(d,.001)*g*.80;col+=vec3(1.,.60,.28)*g*1.6;}
 col+=uFlashC*.5;{vec4 mv=uView*vec4(p,1.);vec2 fo=air(uProj*mv).zw;float L=length(fo);fo=mix(fo*.55/(1.+L*2.),fo*.15/(1.+L*5.)*smoothstep(.05,1.9,length(p.xz)),stk)*2.*uTanH*max(-mv.z,.1);p+=vec3(uView[0][0],uView[1][0],uView[2][0])*fo.x+vec3(uView[0][1],uView[1][1],uView[2][1])*fo.y;}put(p,col,a,size,vec2(uTime*(aB.x-.5)*3.+aB.y*6.,aB.z));
 // warmth a hand has left in the air
 {vec3 wm=textureLod(uY,clamp(gl_Position.xy/max(gl_Position.w,.05)*.5+.5,.003,.997),0.).rgb;float w=max(wm.r-wm.b*1.25,0.);w=w*w/(w+.18);vCol+=vec3(1.,.60,.28)*min(w,3.2)*(2.6+gl*4.);vA=max(vA,min(w,1.)*.55*born*vA/(vA+.12));}}`;
/* a few flakes close to the lens: far too near to be sharp, so they are discs of light */
S.heroV=V+`layout(location=0) in vec2 aG;layout(location=1) in vec4 aA;layout(location=2) in vec4 aB;uniform mat4 uView,uProj;uniform float uWarm,uDens,uBack;uniform vec3 uCam,uVel,uFlashC,uAm,uDc,uDd,uMd;uniform vec4 uHL[3];${FLOW}${AIR}out vec2 vQ;out vec3 vCol;out float vE;
void main(){vec3 f=vec3(-uView[0][2],-uView[1][2],-uView[2][2]);vec3 box=vec3(3.6,5.0,3.6);vec3 org=uCam+f*2.2-box*.5;vec3 q=aA.xyz*box;float sp=.45+aA.z*.75;q.y-=uFall*sp;q.x+=uWind*(.6+aB.x*.8);vec3 p=org+mod(q-org,box);p+=(textureLod(uN3,p*.21+vec3(0.,uTime*.02,0.),0.).rgb-.5)*vec3(1.2,.7,1.2)*uTurb;
 vec4 mv=uView*vec4(p,1.);vec4 af=air(uProj*mv);mv.xy+=af.zw*2.*uTanH*max(-mv.z,.05)*1.1;float z=max(-mv.z,.05),s=.0052+.0050*aB.w,coc=.0118*pow(max(1.-z/5.0,0.),1.3),S=s+coc;mv.xy+=aG*S;vQ=aG;vE=clamp(coc/s*.35,0.,1.);
 vec3 vd=normalize(p-uCam);float ph=pow(max(dot(vd,uDd),0.),5.);vec3 l=uAm*4.2+uMd*.12+uDc*(.10+.95*ph)+vec3(1.,.55,.24)*uWarm*.16+uFlashC*.5;for(int i=0;i<3;i++){vec3 lq=p-uHL[i].xyz;l+=vec3(1.,.64,.33)*uHL[i].w*.6/(dot(lq,lq)*2.4+.25);}
 vCol=l*mix(1.5,.30,vE)*(.45+.75*aB.z)*step(aB.y,uDens)*smoothstep(.45,.95,z)*smoothstep(4.0,3.0,z)*uBack;gl_Position=uProj*mv;}`;
S.heroF=V+`in vec2 vQ;in vec3 vCol;in float vE;out vec4 o;
void main(){float r=length(vQ);if(r>1.)discard;float disc=smoothstep(1.,.55,r)*(.86+.14*smoothstep(.2,.7,r)),dot_=exp(-r*r*4.2);o=vec4(vCol*mix(dot_,disc,vE),0.);}`;

/* loose petals that join the snow after a yes */
S.fallV=V+`layout(location=0) in vec2 aG;layout(location=1) in vec4 aA;layout(location=2) in vec4 aB;uniform mat4 uView,uProj;uniform float uPetal,uPetFall,uPs;${FLOW}${AIR}out vec3 vW,vN;out vec2 vU;
void main(){vec3 lo=vec3(-2.1,-.1,.1),sz=vec3(4.5,4.4,5.3);vec3 p;p.y=lo.y+mod(aA.y*sz.y-uPetFall*(.34+.20*aA.z),sz.y);p.x=lo.x+aA.x*sz.x;p.z=lo.z+aA.w*sz.z;p+=swirl(p)*.42;p.x+=sin(uTime*(.7+aB.x)+aB.y*6.)*.16;{vec4 pq=uProj*(uView*vec4(p,1.));vec2 po=air(pq).zw*2.*uTanH*max(pq.w,.1);p+=vec3(uView[0][0],uView[1][0],uView[2][0])*po.x+vec3(uView[0][1],uView[1][1],uView[2][1])*po.y;}
 float a=uTime*(.5+aB.z*1.1)+aB.x*30.,b=uTime*(.4+aB.y*.9)+aB.w*30.;mat3 R=mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a))*mat3(1.,0.,0.,0.,cos(b),sin(b),0.,-sin(b),cos(b));
 float u=aG.x,v=aG.y;vec3 l=vec3(v*.40*pow(sin(3.1416*(u*.80+.12)),.7),(u-.5),.34*(u-.4)*(u-.4)+.26*v*v*u);vec3 lu=vec3(v*.40*pow(sin(3.1416*((u+.03)*.80+.12)),.7),(u-.47),.34*(u-.37)*(u-.37)+.26*v*v*u),lv=l+vec3(.02,0.,.26*((v+.05)*(v+.05)-v*v)*u);
 float s=mix(.062,.088,uPs)*(.75+.5*aB.w)*smoothstep(0.,.25,uPetal-aB.z*.75);vW=p+R*l*s;vN=R*normalize(cross(lu-l,lv-l));vU=vec2(u,v);gl_Position=s<.001?vec4(0.,0.,-2.,1.):uProj*uView*vec4(vW,1.);}`;
S.fallF=V+`in vec3 vW,vN;in vec2 vU;out vec4 o;uniform vec3 uPa,uPb;uniform float uPs;${HASH}${LIT}
void main(){vec3 N=normalize(vN),V=normalize(uCam-vW);if(dot(N,V)<0.)N=-N;float ve=textureLod(uN3,vec3(vU.y*.8,vU.x*.2,.4),0.).a;vec3 a=mix(uPa,uPb,vU.x)*(.75+.45*ve);a*=1.-.45*uPs*smoothstep(.05,.0,abs(vU.y));float mx,mb;vec3 l=ambL(N)*1.4+treeL(N,vW,.25,mx)+giftL(N,vW,.4)+vec3(1.,.8,.6)*uKey*.30*max(dot(N,normalize(vec3(-.6,.6,.5))),0.);treeL(-N,vW,0.,mb);
 vec3 c=a*l+uPb*(vec3(1.21,1.4,.8)*mb*uWarm*.45+uDc*uDay*1.5*pow(max(dot(-V,uDd),0.),3.));c+=vec3(.36,.06,.08)*pow(1.-abs(dot(N,V)),2.4)*l*.4;o=vec4(fogged(c,vW),1.);}`;

/* ---------- the single crystal the story starts from: a thin plate of clear ice, relief from a physical growth model ---------- */
S.cryV=V+`layout(location=0) in vec2 aG;uniform mat4 uView,uProj,uModel;out vec2 vUv;out vec3 vW,vT,vB,vN;void main(){vUv=aG*.5+.5;vec4 w=uModel*vec4(aG,0.,1.);vW=w.xyz;vT=normalize(uModel[0].xyz);vB=normalize(uModel[1].xyz);vN=normalize(uModel[2].xyz);gl_Position=uProj*uView*w;}`;
S.cryF=V+`in vec2 vUv;in vec3 vW,vT,vB,vN;out vec4 o;uniform sampler2D uTex;uniform vec3 uCam;uniform float uTime,uA,uBack;uniform vec3 uSeed;
float H(vec2 u){return textureLod(uTex,u,0.).r;}
vec3 lgt(vec3 d,float w){vec3 c=vec3(1.,.74,.46)*pow(max(dot(d,uSeed),0.),mix(900.,26.,w))*mix(26.,1.7,w);c+=vec3(.58,.75,1.)*pow(max(dot(d,normalize(vec3(-.75,.45,.25))),0.),mix(160.,12.,w))*mix(3.2,.55,w);c+=vec3(.64,.74,1.)*pow(max(dot(d,normalize(vec3(.8,.55,.15))),0.),mix(220.,14.,w))*mix(3.4,.45,w);c+=vec3(.40,.52,.85)*smoothstep(.02,.0,abs(d.y-.42))*smoothstep(-.2,.6,d.z)*.6;return c;}
void main(){float e=1.15/1024.;vec3 V=normalize(uCam-vW);vec3 Vt=vec3(dot(V,vT),dot(V,vB),dot(V,vN));float h=texture(uTex,vUv).r;vec2 pu=vUv-Vt.xy/max(abs(Vt.z),.25)*h*.012;h=texture(uTex,pu).r;
 float m=smoothstep(.10,.24,h);if(m<.01)discard;float hr=H(pu+vec2(e,0.)),hl=H(pu-vec2(e,0.)),hu=H(pu+vec2(0.,e)),hd=H(pu-vec2(0.,e)),f=e*4.;vec2 g1=vec2(hr-hl,hu-hd),g4=vec2(H(pu+vec2(f,0.))-H(pu-vec2(f,0.)),H(pu+vec2(0.,f))-H(pu-vec2(0.,f)));
 vec2 g=g1*1.7+g4*1.35;vec3 nt=normalize(vec3(-g,.62));float s=sign(dot(V,vN));vec3 N=normalize(vT*nt.x+vB*nt.y+vN*nt.z*s),N2=normalize(vT*nt.x+vB*nt.y-vN*nt.z*s);
 // where the hidden light would shine through the plate
 vec3 hit=uCam+uSeed*(dot(vW-uCam,vN)/(abs(dot(uSeed,vN))<.05?.05*s:dot(uSeed,vN))),dl=hit-vW;vec2 l2=vec2(dot(dl,vT),dot(dl,vB));float ld=length(l2);l2/=max(ld,1e-3);float near=exp(-ld*1.55),core=exp(-ld*ld*9.);
 float fr=.03+.97*pow(1.-max(dot(N,V),0.),5.);vec3 c=lgt(reflect(-V,N),0.)*(fr+.10)+lgt(reflect(-V,N),.6)*.055;
 // refraction through both faces, split slightly by wavelength
 for(int i=0;i<3;i++){float ior=1./(1.296+float(i)*.022);vec3 t=refract(-V,N,ior);t=refract(t,N2,1./ior*.985);if(dot(t,t)<.01)t=reflect(-V,N2);vec3 q=lgt(t,.02)*.55+lgt(t,.75)*.17;c[i]+=q[i]*uBack;}
 // edges and ridges: thin, bright, and coloured by which way they face
 float len=length(g4),ed=smoothstep(.05,.42,len),rg=smoothstep(.035,.16,h*4.-hr-hl-hu-hd),fc=dot(-g4/max(len,1e-4),l2);vec3 warm=vec3(1.,.70,.38),cold=vec3(.46,.62,1.);
 c+=mix(cold*.150,warm*(.07+1.55*near),smoothstep(-.35,.85,fc)*smoothstep(1.9,.2,ld))*ed*(.55+.45*uBack);c+=mix(cold,vec3(1.,.93,.84),near)*rg*(.085+.70*near);c+=warm*uBack*(near*near*.095+core*.36)*(.35+.65*h);
 c+=cold*.0065*(1.+uBack*.4);o=vec4(c*m*uA,m*mix(.16,.42,ed)*uA);}`;

S.sprV=V+`uniform mat4 uView,uProj;uniform vec3 uPos;uniform vec2 uSz;out vec2 vQ;void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vQ=c;vec4 mv=uView*vec4(uPos,1.);mv.xy+=c*uSz;gl_Position=uProj*mv;}`;
S.sprF=V+`in vec2 vQ;out vec4 o;uniform vec3 uCol;uniform vec4 uP;uniform float uTime;uniform sampler3D uN3;uniform sampler2D uFl;uniform vec2 uPx1;
void main(){vec2 q=vQ;if(uP.x>.25&&uP.x<1.2||uP.x<-.5)q-=texture(uFl,gl_FragCoord.xy*uPx1).zw*vec2(1.7,1.1);if(uP.x>.5){float t=q.y*.5+.5;float w=mix(.115,.62,t);float e=smoothstep(w,0.,abs(q.x));float n=textureLod(uN3,vec3(q.x*.35,t*.28-uTime*.02,uTime*.01),0.).a,s=textureLod(uN3,vec3(q.x/w*.55,t*.05-uTime*.012,.6),0.).a;float f=clamp(1.-t,0.,1.);o=vec4(mix(uCol,vec3(1.,.86,.66)*uCol.r,.30*f*f)*e*e*smoothstep(0.,.03,t)*(f*f*f*1.5+pow(f,8.)*2.2)*(.35+.75*n+.55*s),0.);return;}
 if(uP.x>1.2){float r=length(q);o=vec4(uCol*pow(max(1.-r,0.),2.2),0.);return;}
 if(uP.x<-.5){vec2 m=q;if(uP.x>-1.5){float t=q.y*.5+.5;m.x+=(textureLod(uN3,vec3(t*.55-uTime*.055,uP.y,.3),0.).r-.5)*1.5*t;vec3 w=textureLod(uN3,vec3(m.x*.28,t*.36-uTime*.040,uP.y+uTime*.008),0.).rgb-.5;float n=textureLod(uN3,vec3(m.x*.42+w.x*.55,t*.42-uTime*.062+w.y*.5,uP.y+uTime*.012),0.).a;float e=smoothstep(mix(.20,.80,t),0.,abs(m.x));o=vec4(uCol*e*e*pow(max(n-.32,0.)*2.1,1.35)*smoothstep(0.,.10,t)*pow(clamp(1.-t,0.,1.),1.3),0.);}else{vec3 w=textureLod(uN3,vec3(q*.20,uP.y+uTime*.006),0.).rgb-.5;float n=textureLod(uN3,vec3(q.x*.24+uTime*.010*uP.z,q.y*.20,uP.y)+w*.35,0.).a;o=vec4(uCol*pow(max(1.-dot(q,q),0.),2.)*smoothstep(.34,.80,n),0.);}return;}
 float r=length(q),c=cos(uP.z),s=sin(uP.z);vec2 rq=vec2(c*q.x-s*q.y,s*q.x+c*q.y);float core=exp(-r*r*260.)*2.4+exp(-r*r*26.)*.20+exp(-r*5.2)*.11;
 float st=exp(-abs(rq.y)*170.)*exp(-abs(rq.x)*7.5)+exp(-abs(rq.x)*170.)*exp(-abs(rq.y)*6.);float an=atan(q.y,q.x);float ray=pow(.5+.5*sin(an*23.+1.),3.)*pow(.5+.5*sin(an*9.+2.),2.)*exp(-r*6.)*.05;
 o=vec4(uCol*(core+uP.y*(st*.62+ray))*smoothstep(1.,.5,r),0.);}`;

/* ---------- light sculptures: the glow of the bubble rebuilt as solid objects ---------- */
S.lightV=V+`layout(location=0) in vec4 aS;layout(location=1) in vec4 aP;layout(location=2) in vec4 aN;layout(location=3) in vec4 aQ;layout(location=4) in vec4 aM;
uniform vec3 uCam,uCenA,uCenB,uGP;uniform vec4 uYawA,uYawB;uniform float uTime,uMorph,uArc,uBright,uEvA,uEvB,uFadeL,uDraw,uSc;uniform sampler3D uN3;${PTS}
vec3 place(vec4 q,vec4 n,vec3 cen,vec4 yw,float ev,out vec3 N,out float br){vec3 p=q.xyz,m=n.xyz;float f=floor(q.w+.5);br=n.w;float seed=aS.y;
 if(f>.5&&f<1.5){float t=fract(uTime*.13+aS.y);p.y+=t*.95;vec3 w=textureLod(uN3,vec3(p.x*.5,p.y*.42-uTime*.05,aS.z*.2),0.).rgb-.5;p.x+=w.x*.62*t;p.z+=w.z*.62*t;p.xz*=1.+t*.5;br*=sin(t*3.1416)*.55;}
 else if(f>1.5&&f<2.5){br*=ev;p+=normalize(p-vec3(0.,.42,0.)+1e-3)*(1.-ev)*.55;}
 else if(f>2.5&&f<3.5){br*=.35+2.6*smoothstep(.16,0.,abs(fract(aS.x*3.-uTime*.22)-.5));}
 else if(f>3.5&&f<4.5){float a=.245*ev;p.x-=.62;p=vec3(p.x*cos(a)-(p.y+.7)*sin(a),p.x*sin(a)+(p.y+.7)*cos(a)-.7,p.z);p.x+=.62;m=vec3(m.x*cos(a)-m.y*sin(a),m.x*sin(a)+m.y*cos(a),m.z);}
 else if(f>4.5&&f<5.5){float a=-.245*ev;p.x+=.62;p=vec3(p.x*cos(a)-(p.y+.7)*sin(a),p.x*sin(a)+(p.y+.7)*cos(a)-.7,p.z);p.x-=.62;m=vec3(m.x*cos(a)-m.y*sin(a),m.x*sin(a)+m.y*cos(a),m.z);}
 float c=cos(yw.x),s=sin(yw.x),cp=cos(yw.y),sp=sin(yw.y);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);m=vec3(m.x*c+m.z*s,m.y,-m.x*s+m.z*c);p=vec3(p.x,p.y*cp-p.z*sp,p.y*sp+p.z*cp);m=vec3(m.x,m.y*cp-m.z*sp,m.y*sp+m.z*cp);N=m;return cen+p*yw.z;}
void main(){vec3 Na,Nb;float ba,bb;vec3 a=place(aP,aN,uCenA,uYawA,uEvA,Na,ba),b=place(aQ,aM,uCenB,uYawB,uEvB,Nb,bb);
 float k=clamp((uMorph*1.42-mix(aS.x,aS.y,.42)*.42),0.,1.),e=k*k*k*(k*(k*6.-15.)+10.);vec3 p=mix(a,b,e);float mid=sin(e*3.1416);vec3 fl=textureLod(uN3,p*.42+vec3(0.,-uTime*.10,uTime*.05),0.).rgb-.5,f2=textureLod(uN3,p*1.3+aS.yzw*.2,0.).rgb-.5;p+=(fl*1.5+f2*.42)*mid*uArc;p.y+=mid*uArc*.16;
 vec3 N=normalize(mix(Na,Nb,e)+1e-4),V=normalize(uCam-p);float nv=dot(N,V),br=mix(ba,bb,e);float hasN=step(.2,length(mix(Na,Nb,e)));
 float rim=pow(1.-abs(nv),2.4);vec3 L=normalize(vec3(-.45,.75,.55));float df=max(dot(N,L),0.),sp=pow(max(dot(reflect(-L,N),V),0.),22.);float body=nv<0.?.055+rim*.30:.105+rim*1.05+df*.17+sp*1.3;body=mix(body,1.35,mid*.75);if(hasN<.5)body=1.;
 float tw=.82+.18*sin(uTime*(1.5+aS.z*3.)+aS.w*40.);vec3 c=mix(vec3(1.,.60,.28),vec3(1.,.90,.76),clamp(rim*.75+sp+df*.25,0.,1.));c=mix(c,vec3(1.,.72,.42),mid*.6);
 float dr=smoothstep(aS.x-.02,aS.x+.015,uDraw*1.04);put(p,c*body*br*tw*uBright*3.0,uFadeL*dr,(.0050+.0046*aS.w*aS.w)*uSc,vec2(0.));}`;

/* ---------- the speech bubble and the two answers, cast in clear glass ---------- */
S.glass=V+`in vec2 vUv;out vec4 o;uniform sampler2D uS,uFl;uniform vec2 uRes;uniform vec4 uBox,uB1,uB2;uniform vec4 uK;uniform vec3 uPr,uDrw;uniform vec2 uHov;uniform vec3 uPtr;uniform float uTime,uTail,uA0;
// uBox centre.xy half.xy (px), uB1 uB2 pills, uK: visibility, merge, shrink, light ; uPr: pill visibility, pressed 1, pressed 2
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float rb(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return min(max(q.x,q.y),0.)+pow(pow(max(q.x,0.),2.5)+pow(max(q.y,0.),2.5),.4)-r;}
float cp(vec2 p,vec2 b){p=abs(p);p.x=max(p.x-(b.x-b.y),0.);return length(p)-b.y;}
float tri(vec2 p,vec2 a,vec2 b,vec2 c){vec2 e0=b-a,e1=c-b,e2=a-c,v0=p-a,v1=p-b,v2=p-c;vec2 q0=v0-e0*clamp(dot(v0,e0)/dot(e0,e0),0.,1.),q1=v1-e1*clamp(dot(v1,e1)/dot(e1,e1),0.,1.),q2=v2-e2*clamp(dot(v2,e2)/dot(e2,e2),0.,1.);float s=sign(e0.x*e2.y-e0.y*e2.x);vec2 d=min(min(vec2(dot(q0,q0),s*(v0.x*e0.y-v0.y*e0.x)),vec2(dot(q1,q1),s*(v1.x*e1.y-v1.y*e1.x))),vec2(dot(q2,q2),s*(v2.x*e2.y-v2.y*e2.x)));return -sqrt(d.x)*sign(d.y);}
float U;float map(vec2 p){float d=1e5;if(uBox.z>1.){vec2 q=p-uBox.xy;d=rb(q,uBox.zw,min(uBox.z,uBox.w)*mix(.78,1.,uK.z));if(uTail>.01){float t=tri(q,vec2(-.27,-.72)*uBox.zw,vec2(.09,-.72)*uBox.zw,vec2(-.30,-1.-.27*uTail)*uBox.zw)-U*4.;d=sm(d,t,U*16.);}}
 if(uB1.z>1.){float e=cp(p-uB1.xy,uB1.zw);d=sm(d,e,uK.y*U*150.+.01);}if(uB2.z>1.){float e=cp(p-uB2.xy,uB2.zw);d=sm(d,e,.01+uK.y*U*150.);}return d;}
void main(){vec2 p=gl_FragCoord.xy;U=min(uRes.x/390.,uRes.y/700.);vec3 bg=texture(uS,vUv).rgb;float d=map(p);
 float glowO=exp(-max(d,0.)/(U*26.))*uK.w*.022+exp(-max(d,0.)/(U*7.))*uK.w*.020;float shd=exp(-max(map(p+vec2(0.,U*10.)),0.)/(U*22.))*.34*uK.x;
 vec3 outc=bg*(1.-shd*step(0.,d))+vec3(1.,.66,.36)*glowO*uK.x;
 vec3 th=vec3(0.);if(uDrw.y>.002){vec2 tq=(p-uBox.xy)/max(uBox.z,1.);float ta=fract((atan(tq.y,tq.x)-uA0)/6.28318),be=uDrw.x-ta;float tr=smoothstep(0.,.010,be)*(.30+1.9*exp(-max(be,0.)*13.));float w=exp(-d*d/(U*U*1.1))+.10*exp(-abs(d)/(U*5.));th=mix(vec3(1.,.74,.46),vec3(1.,.93,.82),exp(-max(be,0.)*9.))*w*tr*uDrw.y;}outc+=th;if(d>U*1.5||uK.x<.003){o=vec4(outc,1.);return;}
 float e=U*.8;vec2 g=vec2(map(p+vec2(e,0.))-map(p-vec2(e,0.)),map(p+vec2(0.,e))-map(p-vec2(0.,e)));g/=max(length(g),1e-4);
 float R=U*20.,x=clamp(-d/R,0.,1.);float hz=sqrt(max(1.-(1.-x)*(1.-x),0.)); // dome profile near the rim, flat inside
 float sl=(1.-x)/max(hz,.16);float bendA=min(sl,3.2);vec2 n2=g*bendA;float tz=smoothstep(-.80,-1.02,(p.y-uBox.y)/max(uBox.w,1.))*uTail*smoothstep(.34,.16,abs(p.x-uBox.x+uBox.z*.14)/max(uBox.z,1.));vec2 off=-n2*U*11.5*(1.-x*.35)*(1.-.80*tz);
 vec4 fl=texture(uFl,vUv);vec2 rp=(fl.zw*.30+fl.xy*.022)*uRes.y*x;off+=rp-(p-uBox.xy)*.035*x*step(abs(p.y-uBox.y),uBox.w);
 vec3 c;for(int i=0;i<3;i++){float ds=1.+(float(i)-1.)*mix(.14,.045,x);c[i]=texture(uS,(p+off*ds)/uRes)[i];}
 float inside=smoothstep(0.,.9,x),deep=smoothstep(0.,U*46.,-d);c=c/(1.+max(c.r,max(c.g,c.b))*2.0*inside)*mix(1.06,mix(.62,.36,deep),inside)+vec3(.0022,.0019,.0021)*inside;c+=th*.8;                                  // smoked glass keeps the words readable
 vec3 N=normalize(vec3(g*bendA,1.15));vec3 L1=normalize(vec3(-.5,.8,.55)),L2=normalize(vec3(.55,-.75,.5));float edge=1.-smoothstep(0.,.34,x);
 float s1=pow(max(dot(N,L1),0.),9.),s2=pow(max(dot(N,L2),0.),7.);c+=vec3(1.,.97,.94)*s1*edge*.34+vec3(1.,.62,.32)*s2*edge*.40*(.35+uK.w);
 float line=smoothstep(U*1.15,U*.1,abs(d+U*.7));float an=dot(g,normalize(vec2(-.5,.85)));c+=vec3(1.,.96,.92)*line*(.10+.62*pow(max(an,0.),2.)+.34*pow(max(-an,0.),2.5));
 c+=vec3(1.,.95,.9)*exp(-pow((p.y-uBox.y-uBox.w*.98)/(U*20.),2.))*.012*inside;
 float in1=smoothstep(U*1.,-U*3.,cp(p-uB1.xy,uB1.zw)),in2=smoothstep(U*1.,-U*3.,cp(p-uB2.xy,uB2.zw));c*=1.-(.50*in1+.30*in2)*(1.-smoothstep(0.,.35,uK.y))*(1.-edge*.6);c+=vec3(1.,.80,.56)*in1*(.050+.05*(.5+.5*sin(uTime*1.1)))*uPr.x*(1.-smoothstep(0.,.35,uK.y));c+=vec3(1.,.86,.70)*(uPr.y*in1+uPr.z*in2)*.45+vec3(1.,.84,.64)*(uHov.x*in1+uHov.y*in2)*(.085+.10*edge);
 {vec2 hv=p-uPtr.xy;float hd=dot(hv,hv)/(U*U),hg=uPtr.z*(exp(-hd/1500.)+.35*exp(-hd/9000.));c+=vec3(1.,.74,.44)*hg*(line*1.25+edge*edge*.30+(in1+in2)*.035);}
 float al=smoothstep(U*.8,-U*.8,d)*uK.x;o=vec4(mix(outc,c,al),1.);}`;

/* ---------- lens and film ---------- */
S.down=V+`in vec2 vUv;out vec4 o;uniform sampler2D uT;uniform vec2 uTx;uniform float uThr;
void main(){vec4 s=(min(texture(uT,vUv+uTx*vec2(-1.,-1.)),vec4(40.))+min(texture(uT,vUv+uTx*vec2(1.,-1.)),vec4(40.))+min(texture(uT,vUv+uTx*vec2(-1.,1.)),vec4(40.))+min(texture(uT,vUv+uTx*vec2(1.,1.)),vec4(40.)))*.25;float l=max(s.r,max(s.g,s.b));o=uThr>0.?vec4(s.rgb*(max(l-uThr,0.)/max(l,1e-4)),1.):s;}`;
S.blur=V+`in vec2 vUv;out vec4 o;uniform sampler2D uT;uniform vec2 uD;void main(){vec4 c=texture(uT,vUv)*.2270270;c+=(texture(uT,vUv+uD*1.3846)+texture(uT,vUv-uD*1.3846))*.3162162;c+=(texture(uT,vUv+uD*3.2308)+texture(uT,vUv-uD*3.2308))*.0702703;o=c;}`;
S.add=V+`in vec2 vUv;out vec4 o;uniform sampler2D uA,uB,uC,uR;uniform vec3 uRk;void main(){o=vec4(texture(uA,vUv).rgb*vec3(.150,.135,.125)+texture(uB,vUv).rgb*vec3(.155,.115,.090)+texture(uC,vUv).rgb*vec3(.290,.150,.100)+texture(uR,vUv).rgb*uRk,1.);}`;
/* temporal antialiasing: the picture is sampled at a slightly different place every frame and folded into the previous ones, followed through depth */
S.taa=V+`in vec2 vUv;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;uniform sampler2D uS,uHi,uFl,uAo;uniform float uDt,uAok;uniform highp sampler2D uDp;uniform vec2 uTx,uJ;uniform vec3 uR,uU,uF,uCam;uniform float uTan,uAsp,uRst,uW[5];uniform mat4 uPV;
vec3 tm(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 un(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),.004);}float lz(float z){return(2.*.08*90.)/(90.08-(z*2.-1.)*(90.-.08));}
void main(){vec3 m1=vec3(0.),m2=vec3(0.),cur=vec3(0.),lo=vec3(9.),hi=vec3(0.);float ao=mix(1.,texture(uAo,vUv).r,uAok);vec3 aoc=vec3(pow(ao,1.0),pow(ao,1.16),pow(ao,1.30));for(int k=0;k<5;k++){vec2 e=k==0?vec2(0.):k==1?vec2(-1.,0.):k==2?vec2(1.,0.):k==3?vec2(0.,-1.):vec2(0.,1.);vec3 s=tm(max(texture(uS,vUv+e*uTx).rgb,0.)*aoc);m1+=s;m2+=s*s;cur+=s*uW[k];lo=min(lo,s);hi=max(hi,s);}
 float z=texture(uDp,vUv).r;vec2 zo=vec2(0.);for(int i=0;i<4;i++){vec2 e=vec2(i<2?-1.:1.,(i&1)==0?-1.:1.)*uTx;float q=texture(uDp,vUv+e).r;if(q<z){z=q;zo=e;}}
 vec2 nd=(vUv+zo)*2.-1.-uJ;vec3 P=uCam+(uF+nd.x*uR*uTan*uAsp+nd.y*uU*uTan)*lz(z);vec4 q=uPV*vec4(P,1.);vec2 v=(vUv+zo)-uJ*.5-(q.xy/q.w*.5+.5);
 // branches move with the air: follow them too
 float tr=length(P.xz);if(P.y>.12&&tr<2.35*(1.-(P.y-.35)/5.6)+.12){vec4 fl=texture(uFl,vUv);v+=(fl.xy-1.55*fl.zw)*uDt*.15/(1.+length(fl.zw)*5.)*smoothstep(.05,1.9,tr)/vec2(uAsp,1.);}
 vec2 pu=vUv-v;
 // sharp history fetch
 vec2 sz=1./uTx,sp=pu*sz,tc=floor(sp-.5)+.5,f=sp-tc,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2,t0=(tc-1.)*uTx,t3=(tc+2.)*uTx,t12=(tc+w2/w12)*uTx;
 vec4 h=vec4(texture(uHi,vec2(t12.x,t0.y)).rgb,1.)*w12.x*w0.y+vec4(texture(uHi,vec2(t0.x,t12.y)).rgb,1.)*w0.x*w12.y+vec4(texture(uHi,t12).rgb,1.)*w12.x*w12.y+vec4(texture(uHi,vec2(t3.x,t12.y)).rgb,1.)*w3.x*w12.y+vec4(texture(uHi,vec2(t12.x,t3.y)).rgb,1.)*w12.x*w3.y;
 vec3 hs=tm(max(h.rgb/h.a,0.));m1/=5.;vec3 sd=sqrt(max(m2/5.-m1*m1,0.));{vec3 a0=max(lo-.35*sd,m1-1.9*sd),a1=min(hi+.35*sd,m1+1.9*sd);hs=clamp(hs,a0,a1);}
 float lc=dot(cur,vec3(.3,.6,.1)),lh=dot(hs,vec3(.3,.6,.1)),df=1.-abs(lc-lh)/max(max(lc,lh),.12);float a=mix(.030,.085,df*df)+min(length(v*sz)*.012,.10);if(pu.x<0.||pu.x>1.||pu.y<0.||pu.y>1.)a=1.;a=max(a,uRst);vec3 c=un(mix(hs,cur,a));o0=o1=vec4(c,1.);}`;
S.ao=V+`in vec2 vUv;out vec4 o;uniform highp sampler2D uDp;uniform float uTan,uAsp,uJf;uniform vec2 uTx;${HASH}
float lz(float z){return(2.*.08*90.)/(90.08-(z*2.-1.)*(90.-.08));}vec3 P(vec2 u){u=(floor(u/uTx)+.5)*uTx;float z=lz(textureLod(uDp,u,0.).r);vec2 n=u*2.-1.;return vec3(n.x*uTan*uAsp*z,n.y*uTan*z,z);}
void main(){vec3 p=P(vUv);if(p.z>40.){o=vec4(1.,p.z,0.,1.);return;}vec3 a=P(vUv+vec2(uTx.x,0.))-p,b=p-P(vUv-vec2(uTx.x,0.)),c=P(vUv+vec2(0.,uTx.y))-p,d=p-P(vUv-vec2(0.,uTx.y));vec3 X=abs(a.z)<abs(b.z)?a:b,Y=abs(c.z)<abs(d.z)?c:d,N=normalize(cross(Y,X));if(N.z>0.)N=-N;
 ivec2 bi=ivec2(gl_FragCoord.xy)&3;int bx=bi.x^bi.y;float ph=(float(((bx&1)<<3)|((bi.y&1)<<2)|((bx&2))|((bi.y&2)>>1))+.5)*.3927+uJf*.7854*.618,oc=0.;for(int i=0;i<7;i++){float f=(float(i)+.6)/7.,R=mix(.022,.34,f*f),t=ph+float(i)*2.39996;vec2 u=vUv+vec2(cos(t)/uAsp,sin(t))*R/(2.*uTan*p.z);vec3 q=P(u)-p;float l=dot(q,q);oc+=max(dot(q,N)-.0055*p.z,0.)/(l+.0012)*sqrt(l)*smoothstep(R*R*3.4,R*R*.2,l);}
 o=vec4(clamp(1.-oc*.30,.0,1.),p.z,0.,1.);}`;
S.aob=V+`in vec2 vUv;out vec4 o;uniform highp sampler2D uAo;void main(){vec2 s=vec2(textureSize(uAo,0));ivec2 p=ivec2(gl_FragCoord.xy);float zc=texelFetch(uAo,p,0).g,a=0.,w=1e-4;for(int i=0;i<4;i++){vec2 q=texture(uAo,(vec2(p)+vec2(i<2?-1.:1.,(i&1)==0?-1.:1.))/s).rg;float k=1./(.02+abs(q.y-zc)/zc*6.);a+=q.x*k;w+=k;}o=vec4(a/w,zc,0.,1.);}`;
/* shafts of light: what is bright near the sun, or the star, smeared away from it through the branches */
S.ray=V+`in vec2 vUv;out vec4 o;uniform sampler2D uT;uniform vec2 uLp;uniform float uLen,uJf,uThr;${HASH}void main(){vec2 d=(uLp-vUv)*uLen/9.;vec2 u=vUv+d*ign(gl_FragCoord.xy+uJf*vec2(5.6,3.1));vec3 c=vec3(0.);float w=1.,s=0.;for(int i=0;i<9;i++){vec3 q=min(texture(uT,u).rgb,vec3(3.));c+=q*smoothstep(uThr,uThr*2.+.001,max(q.r,q.g))*w;s+=w;w*=.90;u+=d;}o=vec4(c/s,1.);}`;
S.ben=V+`in vec2 vUv;out vec4 o;uniform sampler3D uN3;uniform float uTime;void main(){vec3 p=vec3(vUv*3.,uTime);vec4 c=vec4(0.);for(int i=0;i<8;i++){vec4 t=textureLod(uN3,p,0.);c+=t*.125;p+=t.rgb*.2+.13;}o=pow(c,vec4(1.7))+sin(c*9.)*.01;}`;

/* ---------- the air. A small incompressible flow over the whole screen: fingers, the mouse and the travelling light push it, everything loose in the picture follows ---------- */
S.flA=V+`in vec2 vUv;out vec4 o;uniform sampler2D uV;uniform sampler3D uN3;uniform float uDt,uAsp,uTime,uAmbW;uniform vec2 uCs,uGs;uniform vec4 uSa[4],uSf[4],uTap;
float seg(vec2 p,vec2 a,vec2 b){vec2 e=b-a,v=p-a;v-=e*clamp(dot(v,e)/max(dot(e,e),1e-7),0.,1.);return dot(v,v);}
void main(){vec2 A=vec2(uAsp,1.),p=vUv*A;vec2 v0=texture(uV,vUv).xy;vec4 v=texture(uV,vUv-v0*uDt/A-uCs);v.xy*=exp(-uDt*.62);
 vec2 w=textureLod(uN3,vec3(p*.36-vec2(uTime*.052,uTime*.018),uTime*.031),0.).rg-.5;vec2 w2=textureLod(uN3,vec3(p*1.1-vec2(uTime*.11,0.),uTime*.07+.4),0.).rg-.5;v.xy+=((w*1.25+w2*.55)*uAmbW+uGs)*uDt;
 for(int i=0;i<4;i++){if(uSf[i].w<=0.)continue;float g=exp(-seg(p,uSa[i].xy,uSa[i].zw)/uSf[i].z)*uSf[i].w;v.xy=mix(v.xy,uSf[i].xy,min(g,.92));}
 if(uTap.z>0.){vec2 d=p-uTap.xy;float q=length(d);v.xy+=d/max(q,.01)*uTap.z*min(uDt*60.,1.6)*exp(-pow((q-uTap.w)*11.,2.));}
 v.zw+=v.xy*uDt;v.zw*=exp(-uDt*1.55);vec2 b=smoothstep(vec2(0.),vec2(.02),vUv)*smoothstep(vec2(1.),vec2(.98),vUv);v.xy*=mix(.6,1.,b.x*b.y);o=clamp(v,-4.,4.);}`;
S.flD=V+`in vec2 vUv;out vec4 o;uniform sampler2D uV,uP;uniform vec2 uTx;void main(){vec2 l=texture(uV,vUv-vec2(uTx.x,0.)).xy,r=texture(uV,vUv+vec2(uTx.x,0.)).xy,b=texture(uV,vUv-vec2(0.,uTx.y)).xy,t=texture(uV,vUv+vec2(0.,uTx.y)).xy;o=vec4(texture(uP,vUv).x*.8,(r.x-l.x+t.y-b.y)*.5,(r.y-l.y-t.x+b.x)*.5,1.);}`;
S.flP=V+`in vec2 vUv;out vec4 o;uniform sampler2D uP;uniform vec2 uTx;void main(){vec4 c=texture(uP,vUv);o=vec4((texture(uP,vUv-vec2(uTx.x,0.)).x+texture(uP,vUv+vec2(uTx.x,0.)).x+texture(uP,vUv-vec2(0.,uTx.y)).x+texture(uP,vUv+vec2(0.,uTx.y)).x-c.y)*.25,c.yz,1.);}`;
S.flG=V+`in vec2 vUv;out vec4 o;uniform sampler2D uV,uP;uniform vec2 uTx;uniform float uDt;void main(){vec4 l=texture(uP,vUv-vec2(uTx.x,0.)),r=texture(uP,vUv+vec2(uTx.x,0.)),b=texture(uP,vUv-vec2(0.,uTx.y)),t=texture(uP,vUv+vec2(0.,uTx.y)),c=texture(uP,vUv);vec4 v=texture(uV,vUv);v.xy-=.5*vec2(r.x-l.x,t.x-b.x);vec2 g=vec2(abs(r.z)-abs(l.z),abs(t.z)-abs(b.z));g/=length(g)+1e-4;v.xy+=vec2(g.y,-g.x)*c.z*uDt*2.6;o=v;}`;
/* what the air carries: fine powder and light */
S.flY=V+`in vec2 vUv;out vec4 o;uniform sampler2D uY,uV;uniform sampler3D uN3;uniform float uDt,uAsp,uTime,uMist;uniform vec2 uCs,uHy;uniform vec4 uSa[4],uSf[4],uSc[4];
float seg(vec2 p,vec2 a,vec2 b){vec2 e=b-a,v=p-a;v-=e*clamp(dot(v,e)/max(dot(e,e),1e-7),0.,1.);return dot(v,v);}
void main(){vec2 A=vec2(uAsp,1.),p=vUv*A;vec2 v=texture(uV,vUv).xy;v/=1.+max(length(v)-.30,0.)*3.;vec2 m=vUv-v*uDt*.5/A;v=texture(uV,m).xy;v/=1.+max(length(v)-.30,0.)*3.;vec3 y=texture(uY,vUv-v*uDt/A-uCs).rgb*vec3(exp(-uDt*1.05),exp(-uDt*1.20),exp(-uDt*1.32));
 for(int i=0;i<4;i++){if(uSc[i].w<=0.)continue;float n=.55+.9*textureLod(uN3,vec3(p*5.5,uTime*.7+float(i)),0.).a;y+=uSc[i].rgb*exp(-seg(p,uSa[i].xy,uSa[i].zw)/uSc[i].w)*n*uDt;}
 float n=textureLod(uN3,vec3(p.x*.9-uTime*.05,p.y*1.6,uTime*.03),0.).a;y+=vec3(.42,.58,1.)*uMist*exp(-pow((vUv.y-uHy.x)/uHy.y,2.))*smoothstep(.42,.85,n)*uDt;o=vec4(min(y,vec3(6.)),1.);}`;
S.dyeF=V+`in vec2 vUv;out vec4 o;uniform sampler2D uY;uniform float uK;void main(){vec3 y=texture(uY,vUv).rgb;o=vec4(y*y/(y+.35)*uK/(1.+.55*max(y.r,y.b)),0.);}`;

S.comp=V+`in vec2 vUv;out vec4 o;uniform sampler2D uS,uB1,uLc;uniform float uTime,uFlash,uFade,uGrain,uVHS,uExp,uWm;uniform vec4 uFlP;uniform vec2 uTx;
float ih(uvec2 q){q=q*uvec2(1597334673u,3812015801u);uint n=(q.x^q.y)*1597334673u;n^=n>>16;n*=2246822519u;n^=n>>13;return float(n)*(1./4294967295.);}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
// the response of negative and print film: colours lose saturation as they get bright instead of clipping
vec3 film(vec3 v){const mat3 A=mat3(.842479,.0423282,.0423757,.0784336,.878469,.0784336,.0792237,.0791661,.879143),B=mat3(1.19688,-.0528969,-.0529716,-.0980209,1.15190,-.0980435,-.0990297,-.0989612,1.15107);v=A*max(v,vec3(1e-6));v=clamp((log2(v)+12.47393)/16.5,0.,1.);vec3 a=v*v,b=a*a;v=15.5*b*a-40.14*b*v+31.96*b-6.868*a*v+.4298*a+.1191*v-.00232;
 v=pow(max(v,0.),vec3(1.46,1.49,1.46));float l=dot(v,vec3(.2126,.7152,.0722));v=mix(vec3(l),v,1.36);return clamp(B*v,0.,1.);}
void main(){vec2 uv=vUv;float bd=0.;if(uVHS>.001){float by=1.-fract(uTime*.62);bd=exp(-pow((uv.y-by)*9.,2.));uv.x+=((ih(uvec2(uint(uv.y*300.),uint(uTime*30.)))-.5)*.0030+bd*.010*sin(uv.y*60.+uTime*50.))*uVHS;}
 vec2 c=uv-.5;float r2=dot(c,c);vec3 m=texture(uS,uv).rgb,a=texture(uS,uv+vec2(uTx.x,0.)).rgb,b=texture(uS,uv-vec2(uTx.x,0.)).rgb,e=texture(uS,uv+vec2(0.,uTx.y)).rgb,f=texture(uS,uv-vec2(0.,uTx.y)).rgb;
 vec3 lo=min(m,min(min(a,b),min(e,f))),hi=max(m,max(max(a,b),max(e,f)));vec3 col=clamp(m+(m-(a+b+e+f)*.25)*.36,lo,hi);if(uVHS>.001){vec2 off=c*uVHS*.012;col.r=texture(uS,uv-off).r;col.b=texture(uS,uv+off).b;}
 col+=texture(uB1,uv).rgb;{vec2 fp=(vUv-uFlP.xy)*vec2(uTx.y/uTx.x,1.);col+=mix(vec3(1.,.74,.48),vec3(.58,.76,1.),uFlP.z)*uFlash*mix(1.,mix(.010+2.3*exp(-dot(fp,fp)*17.),.006+1.35*exp(-dot(fp,fp)*30.),uFlP.z),uFlP.w);}
 // the eye adapts by region: deep places open a little, bright ones hold their detail
 float rg=dot(texture(uLc,uv).rgb,vec3(.25,.62,.13))*uExp;col*=clamp(pow(.11/max(rg,.002),.075),.80,1.10);
 col*=uExp*mix(.46,1.,smoothstep(.64,.06,r2));col=film(col);float l=dot(col,vec3(.299,.587,.114));
 // print: cool shadows, warm lights
 col+=(vec3(-.008,.002,.018)*(1.-smoothstep(.0,.42,l))+vec3(.022,.006,-.020)*smoothstep(.35,.95,l))*uWm;
 float g=ih(uvec2(gl_FragCoord.xy)+uint(uTime*24.)*uvec2(1931u,2713u))*2.-1.;g*=.6+.4*abs(g);col+=g*uGrain*(.40+.60*(1.-l));
 if(uVHS>.001){float l2=dot(col,vec3(.299,.587,.114));col=mix(col,vec3(l2)*vec3(1.02,.98,1.08),uVHS*.30);col+=(g*.04+bd*.030)*uVHS;}o=vec4(col*uFade,1.);}`;

S.founV=V+`layout(location=0) in vec4 aS;uniform mat4 uView,uProj;uniform float uTau,uShut,uPx,uTime,uK;uniform vec3 uGP;uniform vec2 uRes;uniform sampler3D uN3;out vec2 vQ;out vec3 vCol;out float vA,vL;
vec3 way(float a,vec3 d,float v){float k=.95,e=(1.-exp(-k*a))/k;return d*v*e-vec3(0.,3.7*(a/k-e/k),0.);}
void main(){vec2 g=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float b=aS.y*aS.y*.62,a=uTau-b;vQ=g;vCol=vec3(0.);vA=0.;vL=0.;gl_Position=vec4(0.,0.,-2.,1.);if(a<=0.)return;
 float q=fract(aS.x*7.137+aS.w*.31),sp=pow(aS.z,1.35),v=mix(2.2,8.6,sp)*(1.-b*.50),an=mix(.40,.085,sp)*pow(q,.62)+.015,az=fract(aS.x*61.7+aS.y*3.3)*6.2832;vec3 d=normalize(vec3(cos(az)*sin(an),cos(an),sin(az)*sin(an)*.82+.06));
 float life=mix(.95,2.1,aS.w),f=a/life;if(f>=1.)return;vec3 o=uGP+vec3((fract(aS.w*37.)-.5)*.20,-.05,(fract(aS.w*91.)-.5)*.20),p1=o+way(a,d,v),p0=o+way(max(a-uShut,0.),d,v);{vec3 h=vec3(cos(az),0.,sin(az)*.8);float a0=max(a-uShut,0.),op=(.16+.62*q)*(.35+sp);p1+=h*a*a*op/(1.+a*.55);p0+=h*a0*a0*op/(1.+a0*.55);}
 vec3 w=(textureLod(uN3,p1*.23+vec3(0.,-uTime*.03,aS.z*.15),0.).rgb-.5)*a*a*vec3(1.15,.55,1.15);p1+=w;p0+=w;if(p1.y<.03)return;
 vec4 A=uProj*(uView*vec4(p0,1.)),B=uProj*(uView*vec4(p1,1.));if(A.w<.15||B.w<.15)return;vec2 sa=A.xy/A.w*uRes*.5,sb=B.xy/B.w*uRes*.5,dr=sb-sa;float len=length(dr);dr=len>.01?dr/len:vec2(0.,1.);vec2 nr=vec2(-dr.y,dr.x);
 float big=pow(fract(aS.w*13.7),5.),r=(.0025+.0085*big)*uPx/B.w,rr=max(r,.9);rr=max(rr*mix(1.,.50,clamp(len/(rr*9.),0.,1.)),.8);vec2 pt=(g.y<0.?sa:sb)+dr*rr*g.y+nr*rr*g.x;gl_Position=vec4(pt/(uRes*.5)*B.w,B.z,B.w);vL=len/rr;
 float tw=.55+.45*sin(uTime*(3.+aS.w*7.)+aS.x*90.),heat=exp(-a*1.55);vCol=mix(vec3(1.,.545,.185)*(.50+2.6*big),vec3(1.,.735,.40)*2.7,heat)*(.35+1.3*fract(aS.w*57.3)*fract(aS.w*57.3))*mix(1.,tw,smoothstep(.3,1.1,a));
 vA=smoothstep(0.,.03,a)*pow(1.-f,1.25)*min(r/rr,1.)*rr/(rr+len*.42)*uK*smoothstep(.15,.7,B.w)*mix(.16,1.,smoothstep(.02,.75,length(p1-o)));}`;
S.founF=V+`in vec2 vQ;in vec3 vCol;in float vA,vL;out vec4 o;void main(){float h=1.+vL*.5,y=max(abs(vQ.y)*h-vL*.5,0.);float r2=vQ.x*vQ.x+y*y;if(r2>1.)discard;float e=1.-r2;o=vec4(vCol*vA*e*e*mix(1.,.30+.70*smoothstep(-1.,.9,vQ.y),clamp(vL*.35,0.,1.)),0.);}`;
S.curV=V+`uniform vec2 uRes;uniform vec4 uP;out vec2 vQ;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vQ=q;gl_Position=vec4((uP.xy+q*uP.z)/uRes*2.-1.,0.,1.);}`;
S.curF=V+`in vec2 vQ;out vec4 o;uniform vec4 uC;uniform vec4 uP;void main(){float r=length(vQ);if(r>1.)discard;float g=uP.w>.5?smoothstep(1.,.35,r):exp(-r*4.6)*(1.-r)*(1.-r)*1.15;o=vec4(uC.rgb*uC.a*g,0.);}`;

/* ---------- the sentence. uQ: centre in pixels, pixels per layout pixel, how far the light has come; uEx: letters returning to the light, letters letting go; uPt: the hand ---------- */
S.txtV=V+`layout(location=0) in vec2 aG;layout(location=1) in vec4 aP;layout(location=2) in vec4 aU;layout(location=3) in vec4 aO;
uniform vec2 uRes,uEx,uHv;uniform vec4 uQ,uA1,uA2;uniform vec3 uPt;uniform float uTime,uHt;out vec2 vU;out vec4 vK;out float vS;
float es(float t){t=clamp(t,0.,1.);return t*t*(3.-2.*t);}
void main(){vec2 c=(aP.xy+aP.zw)*.5,h=(aP.zw-aP.xy)*.5,off=vec2(0.),ctr;float S,grow=1.,heat=0.,al=1.,rot=0.,sc=1.,z=aO.z;
 bool dt=aO.y>2.5;if(aO.y<.5||dt){S=uQ.z;ctr=uQ.xy;float b=uQ.w-aO.x;grow=es(b/.19);heat=dt?.10:exp(-max(b,0.)*7.5);al=step(0.,b);if(dt){z=0.;al*=step(uEx.x,.0001);}heat=max(heat,uHt*(.75+.25*z));float u=1.-grow;off.y=u*u*7.;sc=1.+.12*u;rot=u*(z-.5)*.16;
  if(uEx.x>0.){float t=es(uEx.x*1.5-z*.5),a=t*1.15;vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*c*(1.-t);off+=q-c;sc*=1.-.72*t;rot+=t*(z-.5)*1.2;heat=max(heat,es(uEx.x*2.6-z*.5));al*=1.-es((t-.62)/.38);}
  if(uEx.y>0.){float t=clamp(uEx.y*1.55-z*.55,0.,1.);off+=vec2(sin(t*4.2+z*6.28)*10.*t+(z-.5)*26.*t,t*t*(74.+66.*z));rot+=(z-.5)*2.6*t;al*=1.-es((t-.30)/.70);grow*=1.-.55*es((t-.3)/.7);}
 }else{vec4 A=aO.y<1.5?uA1:uA2;S=A.z;ctr=A.xy;grow=es(A.w*1.25-aO.x*.25);al=A.w;off.y=(1.-grow)*4.;heat=.20*(aO.y<1.5?uHv.x:uHv.y);}
 vec2 g=ctr+vec2(c.x,-c.y)*S-uPt.xy;float w=exp(-dot(g,g)/(S*S*1500.))*uPt.z*(aO.y>.5&&aO.y<2.5?.0:1.);heat=max(heat,w*.50);off.y-=w*1.7;
 vec2 e=(aG*2.-1.)*h*sc;float cr=cos(rot),sr=sin(rot);vec2 p=c+off+vec2(e.x*cr-e.y*sr,e.x*sr+e.y*cr);vU=mix(aU.xy,aU.zw,aG);vK=vec4(grow,aO.w*S*sc,heat,al);vS=S;gl_Position=al<.002?vec4(0.,0.,-2.,1.):vec4((ctr+vec2(p.x,-p.y)*S)/uRes*2.-1.,0.,1.);}`;
S.txtF=V+`in vec2 vU;in vec4 vK;in float vS;out vec4 o;uniform sampler2D uTy;
void main(){float d=texture(uTy,vU).r*vK.y,s=mix(3.2*vS,.68,vK.x),a=smoothstep(-s,s,d+.12*vS-(1.-vK.x)*.7*vS)*vK.w*smoothstep(0.,.35,vK.x);
 // light first, ink second: gold while it is warm, then ivory
 vec3 c=mix(vec3(1.,.952,.875),vec3(1.,.735,.41),vK.z*.92);float g=exp(min(d,0.)/(1.7*vS))*smoothstep(-3.7*vS,-.5*vS,d)*(.10+.62*vK.z)*vK.w*smoothstep(0.,.4,vK.x);
 o=vec4(c*a+vec3(1.,.58,.26)*g*(1.-a),a);}`;

/* ---------- solid objects. uCon: how much of it has condensed out of the light ---------- */
S.objF=V+`in vec3 vW,vN,vL,vLN;in vec4 vC;out vec4 o;uniform float uCon,uObj,uSun;uniform vec2 uBnd;uniform vec3 uSunD;uniform mat4 uModel;${HASH}${LIT}
float heart(vec2 p){float r=length(p),a=atan(p.y,p.x),s=sin(a);float R=s*sqrt(abs(cos(a)))/(s+1.4)-2.*s+2.;return r/max(R,.02);}
void main(){float n=textureLod(uN3,vL*1.05+.31,0.).a*.62+clamp((vL.y-uBnd.x)/uBnd.y,0.,1.)*.38,th=uCon*1.22-.10;if(n>th)discard;float ed=uCon<.995?smoothstep(.050,.0,th-n):0.;
 vec3 N=normalize(vN),V=normalize(uCam-vW);if(dot(N,V)<0.)N=-N;float m=vC.z,ao=vC.y,mx;vec3 c=vec3(0.),K=normalize(vec3(-.545,.622,.562));
 if(m<.5){ // porcelain with a fine gold line
  vec3 R=reflect(-V,N);float nv=max(dot(N,V),0.),F=.040+.80*pow(1.-nv,5.);float r=length(vL.xz);vec3 l=ambL(N)*1.6+treeL(N,vW,.45,mx)+giftL(N,vW,.45)+keyL(N,vW)*.95+uFlashC*.5;
  vec3 alb=vec3(.80,.765,.70);c=alb*l*mix(ao*ao,ao,.4)*mix(vec3(1.,.82,.66),vec3(1.),ao);c+=vec3(.9,.62,.42)*uKey*.035*pow(1.-nv,2.)*ao;c+=((env(R,1.4)*1.1+studio(R,.07))*F*1.6+studio(R,.02)*.035)*ao+hlS(N,V,vW,140.)*.10+hlS(N,V,vW,14.)*.012;
  float gl=max(smoothstep(.2205,.2225,vL.y)*step(r,.52),smoothstep(.786,.788,r));if(gl>0.)c=mix(c,vec3(1.,.66,.29)*(env(R,2.2)*1.3+studio(R,.16)*.9+ambL(N)*2.+l*.10)+hlS(N,V,vW,30.)*.2*vec3(1.,.7,.3),gl);}
 else if(m<1.5){ // coffee: crema, poured milk
  vec2 p=vL.xz/.44;float r=length(p);vec3 w=textureLod(uN3,vec3(p*.21,.2),0.).rgb-.5;vec2 q=p+w.xy*.10;q=vec2(q.x,-q.y)*3.25-vec2(0.,1.22);float s=heart(q)+w.z*.05;
  float aa=max(fwidth(s),.004),milk=smoothstep(.520+aa,.520-aa,s),bd=0.;for(int i=0;i<3;i++){float c0=.605+float(i)*.090;float bw=.019-.003*float(i);bd=max(bd,smoothstep(bw+aa,bw-aa,abs(s-c0))*(.90-.20*float(i)));}milk=max(milk,bd*smoothstep(.97,.80,r));float fo=textureLod(uN3,vec3(q*.16,.7),0.).a*.34+textureLod(uN3,vec3(p.yx*2.6,.4),0.).a*.36+textureLod(uN3,vec3(p*7.1,.2),0.).a*.30;
  vec3 crema=mix(vec3(.079,.0365,.0160),vec3(.045,.0190,.0080),smoothstep(.34,.66,fo));crema*=.88+.24*textureLod(uN3,vec3(p*19.,.6),0.).a;crema=mix(crema,vec3(.165,.075,.028),smoothstep(.86,.985,r)*.8);vec3 alb=mix(crema,vec3(.78,.62,.43)*(.92+.16*fo),milk);vec3 rip=textureLod(uN3,vec3(p*.8,uTime*.03),0.).rgb-.5;N=normalize(N+rip.xzy*vec3(.05,0.,.05));vec3 R=reflect(-V,N);
  vec3 l=ambL(N)*1.4+treeL(N,vW,.3,mx)+giftL(N,vW,.4)+keyL(N,vW)*.95+hl(N,vW,.3)*.5;c=alb*l*ao;c+=(env(R,1.0)+studio(R,.03)*.8)*(.028+.7*pow(1.-max(dot(N,V),0.),5.))+hlS(N,V,vW,420.)*.75+hlS(N,V,vW,40.)*.05;}
 else if(m<2.5){ // rock and snow under a low sun
  if(vC.w<.985&&vC.w*1.25-.10<h21(gl_FragCoord.xy*.731+fract(uTime*3.7)*91.)*.70+textureLod(uN3,vL*2.1,0.).a*.35)discard;
  vec3 g=textureLod(uN3,vL*2.6,0.).rgb-.5,g2=textureLod(uN3,vL*7.3,0.).rgb-.5,g3=textureLod(uN3,vL*19.,0.).rgb-.5;vec3 nl=normalize(vLN+g*.20+g2*.16+g3*.06);vec3 nr=normalize(vLN+g*.6+g2*.75+g3*.5);
  float sn=smoothstep(.40,.60,vLN.y+(textureLod(uN3,vL*3.3,0.).a-.5)*.26+(textureLod(uN3,vL*9.7,0.).a-.5)*.20+g2.y*.12);vec3 rk=mix(vec3(.034,.034,.040),vec3(.076,.070,.070),textureLod(uN3,vec3(vL.xz*2.2,vL.y*9.),0.).a);vec3 alb=mix(rk,vec3(.80,.85,.93),sn);vec3 nn=mix(nr,nl,sn);
  float d=max((dot(nn,uSunD)+.06*sn)/(1.+.06*sn),0.)*vC.x;vec3 wn=normalize(mat3(uModel)*nn);vec3 sunc=mix(vec3(.42,.54,.86)*.42,vec3(1.,.50,.235)*1.55,uSun);vec3 l=sunc*d+mix(vec3(.030,.044,.082),vec3(.060,.066,.110),uSun)*(.55+.45*nn.y)*ao+vec3(.030,.040,.070)*max(wn.x,0.)*ao;
  for(int i=0;i<3;i++){vec3 lv=uHL[i].xyz-vW;float q=dot(lv,lv);l+=vec3(1.,.60,.28)*uHL[i].w*(max(dot(wn,lv)*inversesqrt(q),0.)*.8+.2)/(q*70.+.10)*.75;}l+=uFlashC*.4;
  c=alb*l;float sp=pow(max(dot(reflect(-V,wn),K),0.),40.)*sn;c+=sunc*sp*vC.x*.25;c=mix(c,mix(vec3(.0045,.0065,.0125),vec3(.012,.0105,.0125),uSun),1.-smoothstep(.12,.92,vC.w));}
 else if(m<4.5){ // leather
  vec3 g=textureLod(uN3,vL*13.,0.).rgb-.5,g2=textureLod(uN3,vL*31.,0.).rgb-.5;float cel=textureLod(uN3,vL*17.,0.).a;vec3 M=normalize(N+(g*.55+g2*.55));float fr=smoothstep(.19,.36,length(vL.xy))*.75+.25;if(vLN.z<.5)fr=1.;vec3 l=ambL(M)*1.6+treeL(M,vW,.2,mx)+giftL(M,vW,.2)+keyL(M,vW)+uFlashC*.8;c=vec3(.021,.0175,.0155)*l*fr*(.6+.8*cel);vec3 H=normalize(V+K);c+=vec3(1.,.93,.85)*uKey*pow(max(dot(M,H),0.),26.)*.075*fr;c+=(env(reflect(-V,M),4.2)*.05+hlS(M,V,vW,18.)*.05)*fr;}
 else if(m<5.9){ // satin chrome, the dials knurled
  if(m>5.1&&abs(vLN.y)<.5){vec3 T=normalize(cross(N,normalize(uModel[1].xyz)));N=normalize(N+T*sin(vC.x*6.28318*46.)*.55);}vec3 g=textureLod(uN3,vL*vec3(9.,40.,9.),0.).rgb-.5;N=normalize(N+g*.030);vec3 R=reflect(-V,N);float fr=vLN.z>.5&&vL.z<.10?smoothstep(.20,.33,length(vL.xy))*.7+.3:1.;fr*=vLN.y<-.5?.4:1.;float tk=1.;if(vL.z>.204&&vL.z<.230){float u=vC.x*48.;tk=1.-.85*smoothstep(.09,.05,abs(fract(u)-.5))*step(.35,h21(vec2(floor(u),3.)));}
  c=(vec3(.80,.785,.755)*(env(R,2.0)*.80+studio(R,.11)*.95+ambL(R)*2.6+hl(R,vW,.0)*.03)+vec3(.30,.30,.31)*(keyL(N,vW)*.30+ambL(N)*1.5+giftL(N,vW,.3)*.5+uFlashC*.35))*fr*tk+hlS(N,V,vW,60.)*.22*fr;}
 else if(m<6.9){ // black anodised metal
  if(m>6.1&&m<6.4){vec3 T=normalize(cross(N,normalize(uModel[2].xyz)));N=normalize(N+T*sin(vC.x*6.28318*64.)*.65);}vec3 R=reflect(-V,N);float F=.05+.7*pow(1.-max(dot(N,V),0.),5.);vec3 l=ambL(N)*1.5+keyL(N,vW)+giftL(N,vW,.2)+uFlashC*.6;c=vec3(.0135,.0135,.0145)*l+(env(R,3.0)+studio(R,.20)*.75)*F+vec3(1.,.95,.9)*uKey*pow(max(dot(N,normalize(V+K)),0.),20.)*.05+hlS(N,V,vW,24.)*.05;if(m>6.4){float u=vC.x*70.;c+=vec3(.5,.48,.45)*uKey*.20*smoothstep(.30,.22,abs(fract(u)-.5))*step(.42,h21(vec2(floor(u),7.)))*step(abs(vC.w-.55),.2);}}
 else if(m<7.5){ // coated glass
  vec3 A=normalize(uModel[2].xyz),R=reflect(-V,N),N2=normalize(A*1.7-N),R2=reflect(-V,N2),R3=reflect(-V,normalize(mix(N,A,.72)));float r=length(vL.xy),F=.05+.9*pow(1.-max(dot(N,V),0.),4.);c=vec3(.0015,.0018,.0035);c+=(env(R,.6)*.8+studio(R,.02)*1.1)*F*1.8+studio(R,.015)*.05;c+=vec3(.28,.20,1.)*(studio(R2,.05)*.26+env(R2,1.6)*.16);c+=vec3(.10,.85,.55)*(studio(R3,.06)*.12+env(R3,2.2)*.12);c+=vec3(1.,.5,.18)*env(refract(-V,N,.6),2.6)*.10;float ir=smoothstep(.066,.062,r);c*=mix(1.,.55,ir);c+=hlS(N,V,vW,500.)*.6+uFlashC*vec3(.25,.3,.5);}
 else{vec3 R=reflect(-V,N);float rb=.75+.25*sin(vL.x*420.);c=vec3(.30,.31,.33)*(ambL(N)*2.+keyL(N,vW)*.8)*rb+studio(R,.1)*.10+uFlashC*vec3(1.,1.02,1.08)*9.;}
 c+=vec3(1.,.60,.27)*ed*2.4;o=vec4(m>1.6&&m<2.5?c:fogged(c,vW),1.);}`;
/* wine: what is behind it, bent and coloured */
S.wineF=V+`in vec3 vW,vN,vL;in vec4 vC;out vec4 o;uniform sampler2D uBg;uniform vec2 uRes;uniform mat4 uView;uniform float uCon;${HASH}${LIT}
void main(){vec3 N=normalize(vN),V=normalize(uCam-vW);if(dot(N,V)<0.)N=-N;vec2 uv=gl_FragCoord.xy/uRes;vec3 nv=mat3(uView)*N;float cs=max(dot(N,V),0.);vec3 bg=min(texture(uBg,clamp(uv-nv.xy*vec2(.21,.12),.002,.998)).rgb,vec3(6.));vec3 gold=vec3(1.,.70,.33),K=normalize(vec3(-.545,.622,.562)),R=reflect(-V,N);vec3 c;float mx,F=.030+.90*pow(1.-cs,4.6);
 if(vC.z<.5){float len=(.10+.90*cs)*.54*smoothstep(-.10,.62,vC.y+.10);vec3 T=exp(-vec3(.045,.185,.80)*len*2.1),rf=refract(-V,N,.752);
  float low=1.-vC.y,cr=pow(max(dot(N,normalize(vec3(.46,-.52,.56))),0.),2.6),cl=pow(max(dot(N,normalize(vec3(-.50,-.30,.62))),0.),5.);
  c=bg*T*.95+vec3(.0045,.0036,.0017)+min(bulbs(rf,1.0)*1.6+bulbs(rf,3.4)*.9,vec3(4.))*T*.80+gold*T*(uKey*(.009+.185*cr+.075*cl)+uWarm*.030*cr);
  c+=gold*hl(-N,vW,.05)*.030+gold*hlS(-N,V,vW,5.)*.060+hlS(N,V,vW,120.)*.30;c*=mix(1.,.50,pow(1.-cs,1.6));c+=(env(R,.9)*1.1+studio(R,.035)*1.15)*F+studio(R,.02)*.045+gold*uKey*.050*pow(1.-cs,3.);
  c*=mix(.62,1.22,smoothstep(.05,.95,vC.y+.18*(cs-.5)));c+=vec3(1.,.86,.60)*uKey*.014*smoothstep(.965,.995,vC.y)+uFlashC*.05;}
 else{float e=vC.w;vec3 T=vec3(.93,.76,.42);c=bg*T*.55+bulbs(refract(-V,N,.752),1.4)*T*.60+gold*uKey*.030;c+=(env(R,.8)*1.1+studio(R,.05))*(F+.02);float bb=smoothstep(.40,.72,textureLod(uN3,vL*31.,0.).a),fo=smoothstep(.93,.99,e)*(.10+.90*bb*bb);c+=vec3(1.,.88,.66)*fo*uKey*.075+hlS(N,V,vW,300.)*.5;}
 o=vec4(mix(min(texture(uBg,uv).rgb,vec3(6.)),c,uCon),1.);}`;
/* thin crystal: mostly reflections and dark edges, transparency in alpha */
S.coupeF=V+`in vec3 vW,vN,vL,vLN;in vec4 vC;out vec4 o;uniform float uCon,uBack;uniform vec2 uBnd;${HASH}${LIT}
void main(){float n=textureLod(uN3,vL*1.05+.31,0.).a*.62+clamp((vL.y-uBnd.x)/uBnd.y,0.,1.)*.38,th=uCon*1.22-.10;if(n>th)discard;float ed=uCon<.995?smoothstep(.05,0.,th-n):0.;
 vec3 N=normalize(vN),V=normalize(uCam-vW);if(dot(N,V)<0.)N=-N;float cs=max(dot(N,V),0.),F=.035+.965*pow(1.-cs,4.2);vec3 R=reflect(-V,N);bool stem=vL.y<.02&&vL.y>-.655;vec3 c=(env(R,.8)*1.25+studio(R,.030)*1.2)*F+studio(R,.012)*.055+hlS(N,V,vW,260.)*.35;c+=vec3(.90,.88,.86)*pow(1.-cs,3.)*uKey*.060;
 float t=1.-F*.85-pow(1.-cs,2.2)*(vL.y<-.655?.16:.42);if(stem){vec3 rf=refract(-V,N,.66);c+=env(rf,1.2)*.45+studio(rf,.16)*.26+vec3(1.,.95,.88)*uKey*.10*pow(1.-cs,1.5);t=mix(.30,.78,cs*cs);}float rim=smoothstep(.418,.424,vL.y);c+=(vec3(1.,.96,.9)*uKey*.24+env(R,2.)*.5+hlS(N,V,vW,18.)*.12)*rim;float ft=smoothstep(.235,.262,length(vL.xz))*step(vL.y,-.66);c+=vec3(1.,.95,.88)*uKey*.10*ft;c*=mix(1.,.45,uBack);t=mix(t,mix(1.,t,.6),uBack);
 {float y=dot(c,vec3(.30,.55,.15));c=mix(c,y*vec3(1.05,1.,.93),.60);}c+=vec3(1.,.62,.3)*ed*1.6+uFlashC*.05;o=vec4(c,clamp(t,0.,1.));}`;
S.ribV=V+`layout(location=0) in vec4 aA;layout(location=1) in vec4 aB;uniform mat4 uView,uProj;out vec3 vQ;void main(){vQ=vec3(aA.w,aB.x,aB.y);gl_Position=uProj*uView*vec4(aA.xyz,1.);}`;
S.ribF=V+`in vec3 vQ;out vec4 o;void main(){float e=1.-abs(vQ.x);float c=e*e*(3.-2.*e);o=vec4(mix(vec3(1.,.42,.14),vec3(1.,.86,.62),vQ.y*vQ.y)*c*c*pow(vQ.y,2.2)*vQ.z*1.9,0.);}`;
S.sparkV=V+`layout(location=0) in vec4 aA;layout(location=1) in vec4 aB;${PTS}void main(){put(aA.xyz,aB.rgb,aB.a,aA.w,vec2(0.));}`;
window.SH=S;
})();
