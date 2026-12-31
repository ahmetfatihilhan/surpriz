/* What a yes turns into, as solid objects: a cup of coffee, a mountain, two coupes, two cameras.
   Every one is modelled here in code. The clouds of light that carry one into the next are sampled from the same surfaces. */
(function(){
'use strict';
const M=window.BUILD,PI=Math.PI,TAU=PI*2,hyp=Math.hypot,rnd=M.rnd;
const clamp=(x,a,b)=>Math.min(Math.max(x,a),b),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const nrm=a=>{const l=hyp(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},crs=(a,c)=>[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]];
const T=window.THINGS={};
/* vertex: position 3, normal 3, then u, occlusion, material, v */
const geo=()=>({P:[],N:[],C:[],I:[]});
const done=g=>{const n=g.P.length/3,v=new Float32Array(n*10);for(let i=0;i<n;i++)v.set([g.P[i*3],g.P[i*3+1],g.P[i*3+2],g.N[i*3],g.N[i*3+1],g.N[i*3+2],g.C[i*4],g.C[i*4+1],g.C[i*4+2],g.C[i*4+3]],i*10);return{v,i:new Uint16Array(g.I),n}};
/* surface of revolution round y (or z). Corners sharper than about 40 degrees stay sharp. */
function rev(g,pr,A,mat,o={}){const n=pr.length,sn=[];for(let i=0;i<n-1;i++){const a=pr[i],b=pr[i+1],l=hyp(b[0]-a[0],b[1]-a[1])||1;sn.push([(b[1]-a[1])/l,-(b[0]-a[0])/l])}
  const rows=[];for(let i=0;i<n;i++){const p=sn[i-1],q=sn[i];if(p&&q&&p[0]*q[0]+p[1]*q[1]>.76){const l=hyp(p[0]+q[0],p[1]+q[1]);rows.push([pr[i],[(p[0]+q[0])/l,(p[1]+q[1])/l],1,i])}else{if(p)rows.push([pr[i],p,1,i]);if(p&&q)rows[rows.length-1][2]=0;if(q)rows.push([pr[i],q,1,i])}}
  const b0=g.P.length/3,ao=o.ao||(()=>1),z=o.z,off=o.at||[0,0,0];rows.forEach(([p,m,,i])=>{for(let j=0;j<=A;j++){const a=j/A*TAU,c=Math.cos(a),s=Math.sin(a);if(z){g.P.push(c*p[0]+off[0],s*p[0]+off[1],p[1]+off[2]);g.N.push(c*m[0],s*m[0],m[1])}else{g.P.push(c*p[0]+off[0],p[1]+off[1],s*p[0]+off[2]);g.N.push(c*m[0],m[1],s*m[0])}g.C.push(j/A,ao(p[0],p[1],i,a),mat,i/(n-1))}});
  for(let i=0;i<rows.length-1;i++){if(!rows[i][2])continue;for(let j=0;j<A;j++){const a=b0+i*(A+1)+j,c=a+A+1;z?g.I.push(a,a+1,c,a+1,c+1,c):g.I.push(a,c,a+1,a+1,c,c+1)}}return g}
const spline=(K,n)=>{const o=[],m=K.length;for(let i=0;i<=n;i++){const f=i/n*(m-1),k=Math.min(Math.floor(f),m-2),u=f-k,p=j=>K[clamp(j,0,m-1)],a=p(k-1),b=p(k),c=p(k+1),d=p(k+2);o.push(b.map((_,q)=>.5*(2*b[q]+(c[q]-a[q])*u+(2*a[q]-5*b[q]+4*c[q]-d[q])*u*u+(3*b[q]-a[q]-3*c[q]+d[q])*u*u*u)))}return o};
/* a tube along a path in the xy plane, elliptical in section */
function tube(g,pts,ra,rb,A,mat,ao){const b0=g.P.length/3,n=pts.length;pts.forEach((p,i)=>{const q=pts[Math.min(i+1,n-1)],r=pts[Math.max(i-1,0)],t=nrm([q[0]-r[0],q[1]-r[1],0]),u=[-t[1],t[0],0],f=i/(n-1);const a1=ra(f),b1=rb(f);for(let j=0;j<=A;j++){const a=j/A*TAU,c=Math.cos(a),s=Math.sin(a);g.P.push(p[0]+u[0]*c*a1,p[1]+u[1]*c*a1,(p[2]||0)+s*b1);g.N.push(...nrm([u[0]*c/a1,u[1]*c/a1,s/b1]));g.C.push(j/A,ao(f),mat,f)}});for(let i=0;i<n-1;i++)for(let j=0;j<A;j++){const a=b0+i*(A+1)+j,c=a+A+1;g.I.push(a,a+1,c,a+1,c+1,c)}return g}
function add(g,m,mat,f){const b0=g.P.length/3,n=m.n;for(let i=0;i<n;i++){const o=i*10,p=f(m.v[o],m.v[o+1],m.v[o+2]),q=f(m.v[o+3],m.v[o+4],m.v[o+5],1);g.P.push(...p);g.N.push(...nrm(q));g.C.push(0,1,mat,0)}m.i.forEach(k=>g.I.push(k+b0));return g}
const curve=(f,n)=>[...Array(n+1)].map((_,i)=>f(i/n));
/* n points spread evenly over a mesh; keep(p,mat) weights where they fall */
T.scatter=(g,n,out,br,put)=>{const v=g.v,I=g.i,S=[];let sum=0;for(let i=0;i<I.length;i+=3){const a=I[i]*10,b=I[i+1]*10,c=I[i+2]*10,x=crs([v[b]-v[a],v[b+1]-v[a+1],v[b+2]-v[a+2]],[v[c]-v[a],v[c+1]-v[a+1],v[c+2]-v[a+2]]);sum+=hyp(x[0],x[1],x[2])*(br?br(v[a+8],v[a],v[a+1],v[a+2]):1);S.push(sum)}
  for(let k=0;k<n;k++){const u=rnd()*sum;let lo=0,hi=S.length-1;while(lo<hi){const m=lo+hi>>1;S[m]<u?lo=m+1:hi=m}let a=rnd(),b=rnd();if(a+b>1){a=1-a;b=1-b}const e=1-a-b,i=I[lo*3]*10,j=I[lo*3+1]*10,l=I[lo*3+2]*10,q=[0,1,2,3,4,5].map(t=>v[i+t]*e+v[j+t]*a+v[l+t]*b),N=nrm(q.slice(3));const p=[q[0],q[1],q[2],0,N[0],N[1],N[2],.62];out.push(put?put(p):p)}return out};

/* ---------- 1. coffee. materials: 0 porcelain, 1 coffee ---------- */
T.cup=()=>{const g=geo(),R=t=>.205+.270*Math.pow(Math.sin(t*PI/2),.86),Y=t=>-.425+.655*Math.pow(t,1.10),out=curve(t=>[R(t),Y(t)],26),r1=R(1),y1=Y(1);
  const lip=curve(t=>{const a=t*PI;return[r1-.014+Math.cos(a)*.014,y1+Math.sin(a)*.014]},6).slice(1),inn=curve(t=>[R(1-t*.72)-.028,Y(1-t*.72)],14).slice(1);
  rev(g,[[0,-.440],[.165,-.440],[.170,-.452],[.196,-.452],[.204,-.440],[.203,-.428],...out,...lip,...inn],72,0,{ao:(r,y,i)=>i<=32?mix(.34,1,ss(-.47,-.20,y)):i<38?1:mix(.62,1,ss(.05,.24,y))});
  tube(g,spline([[.405,.105],[.500,.140],[.600,.120],[.655,.030],[.628,-.085],[.530,-.180],[.415,-.222],[.318,-.236]],34),f=>mix(.027,.021,Math.sin(f*PI))+.010*Math.pow(Math.abs(f*2-1),6),f=>mix(.044,.032,Math.sin(f*PI))+.016*Math.pow(Math.abs(f*2-1),6),16,0,f=>.70+.30*Math.sin(f*PI));
  const lipS=curve(t=>{const a=-.5+t*(PI+.4);return[.792+Math.sin(a)*.013,-.330-Math.cos(a)*-.013]},6);
  rev(g,[[.0,-.478],[.262,-.478],[.270,-.500],[.296,-.500],[.306,-.476],[.46,-.452],[.64,-.402],[.782,-.348],[.800,-.334],[.794,-.323],[.780,-.325],[.64,-.374],[.46,-.424],[.325,-.4500],[.250,-.4555],[.238,-.4620],[0,-.4620]],84,0,{ao:(r,y,i)=>i<8?.55:mix(.20,1,ss(.18,.50,r))});
  rev(g,[[.447,.163],[.440,.1535],[.425,.1515],[.30,.151],[.15,.151],[0,.151]],64,1,{ao:r=>mix(1,.72,ss(.36,.44,r))});return done(g)};
T.RIM=.23;

/* ---------- 2. the mountain. u keeps the cast shadow of a low sun ---------- */
T.SUN=nrm([-.80,.46,.34]);
T.mountain=()=>{const N=208,S=1.16,G=[];for(let i=0;i<512;i++)G.push(rnd());const vn=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,a=u*u*u*(u*(u*6-15)+10),b=v*v*v*(v*(v*6-15)+10),h=(i,j)=>G[((X+i)*57+(Y+j)*131)&511];return mix(mix(h(0,0),h(1,0),a),mix(h(0,1),h(1,1),a),b)};
  const pk=[[-.10,-.16,1.20,1.16,.4],[.56,.02,.70,.74,2.1],[-.76,-.02,.56,.66,4.0],[.20,-.70,.74,.70,1.2],[-.50,-.62,.66,.62,3.0]],sm=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.max(a,b)+h*h*k*.25};
  const H=(x,z)=>{const wx=x+(vn(x*2.6+3,z*2.6)-.5)*.20,wz=z+(vn(x*2.6,z*2.6+9)-.5)*.20;let h=0;pk.forEach(([a,b,k,w,o])=>{const dx=wx-a,dz=wz-b,d=hyp(dx,dz)/w,an=Math.atan2(dz,dx),rg=.24*Math.cos(an*3+o)+.13*Math.cos(an*7+o*2.3+d*2)+.05*Math.cos(an*12+o*4+d*5);h=sm(h,k*Math.pow(Math.max(1-d*(1-rg*ss(.02,.35,d)),0),1.18),.06)});let f=0,am=.5,fr=3.3,pv=1;for(let i=0;i<6;i++){let r=1-Math.abs(vn(wx*fr+7.3*i,wz*fr+3.1*i)*2-1);r*=r;f+=r*am*pv;pv=clamp(r*1.6,0,1);am*=.5;fr*=2.07}const r=hyp(x,z);return(h+(f-.42)*.21*Math.min(1,.25+h*1.8))*ss(1.18,.72,r)-.50};
  const h=new Float32Array(N*N),at=(i,j)=>h[clamp(j,0,N-1)*N+clamp(i,0,N-1)],W=i=>(i/(N-1)*2-1)*S,st=2*S/(N-1);for(let j=0;j<N;j++)for(let i=0;i<N;i++)h[j*N+i]=H(W(i),W(j));
  const bil=(x,z)=>{const u=clamp((x/S+1)/2*(N-1),0,N-1.001),v=clamp((z/S+1)/2*(N-1),0,N-1.001),i=u|0,j=v|0;return mix(mix(at(i,j),at(i+1,j),u-i),mix(at(i,j+1),at(i+1,j+1),u-i),v-j)};T.mH=bil;
  const v=new Float32Array(N*N*10),I=[],L=T.SUN,lh=hyp(L[0],L[2]),dx=L[0]/lh,dz=L[2]/lh,sl=L[1]/lh;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=W(i),z=W(j),y=at(i,j),n=nrm([at(i-1,j)-at(i+1,j),2*st,at(i,j-1)-at(i,j+1)]);let sh=1,oc=0;for(let k=1;k<46;k++){const d=k*.020,q=bil(x+dx*d,z+dz*d)-(y+sl*d+.004);if(q>0)sh=Math.min(sh,1-clamp(q/(.012+d*.05),0,1));}
    for(let a=0;a<8;a++){const c=Math.cos(a*.785),s=Math.sin(a*.785);let m=0;for(let k=1;k<6;k++){const d=k*k*.011;m=Math.max(m,(bil(x+c*d,z+s*d)-y)/d)}oc+=m/hyp(1,m)}v.set([x,y,z,...n,sh,clamp(1-oc/8*1.15,.12,1),2,ss(1.13,.62,hyp(x,z))],(j*N+i)*10)}
  for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){if(hyp(W(i),W(j))>S)continue;const a=j*N+i;I.push(a,a+N,a+1,a+1,a+N,a+N+1)}return{v,i:new Uint16Array(I),n:N*N}};
/* the way up, from the foot of the hill to the top */
const WAY=[[-.78,.70],[-.46,.76],[-.22,.60],[.06,.66],[.24,.50],[.04,.36],[.14,.20],[-.02,.10],[.02,-.02],[-.10,-.10]];T.way=t=>{const q=spline(WAY,60),f=clamp(t,0,1)*60,i=Math.min(f|0,59),x=mix(q[i][0],q[i+1][0],f-i),z=mix(q[i][1],q[i+1][1],f-i);return[x,T.mH(x,z)+.022,z]};

/* ---------- 3. champagne coupes ---------- */
const bowl=t=>[.024+.331*Math.pow(t,.52),.045+t*t*.27+t*.11];T.LV=.330;
/* inner radius at a height */
T.rin=y=>{let a=0,b=1;for(let i=0;i<18;i++){const m=(a+b)/2;bowl(m)[1]<y?a=m:b=m}return Math.max(bowl(a)[0]-.009,0)};
T.coupe=()=>{const g=geo(),o=curve(bowl,24).slice(1),top=o[o.length-1];rev(g,[[0,-.700],[.205,-.697],[.266,-.688],[.2695,-.682],[.262,-.677],[.160,-.670],[.060,-.652],[.026,-.615],[.0135,-.520],[.0120,-.330],[.0130,-.140],[.0175,-.030],[.027,.020],[.050,.052],...o.slice(1),[top[0]-.003,top[1]+.0035],[top[0]-.006,top[1]],...o.slice(1).reverse().map(([r,y])=>[r-.006,y+.004]),[.060,.066],[0,.058]],72,3);return done(g)};
/* the wine keeps level while the glass tips: rebuilt every frame */
const LA=36,LR=10,LT=8;T.wine={A:LA,n:(LR+LT)*(LA+1),i:(()=>{const I=[];for(let i=0;i<LR+LT-1;i++){if(i===LR-1)continue;for(let j=0;j<LA;j++){const a=i*(LA+1)+j,c=a+LA+1;I.push(a,c,a+1,a+1,c,c+1)}}return new Uint16Array(I)})(),
  fill(v,tilt,amp,ph){let o=0;const tn=Math.tan(tilt),lev=(x,z)=>clamp(T.LV-tn*x+amp*Math.sin(x*9+ph)*.5+amp*Math.cos(z*8+ph*.8)*.35,.09,.418),edge=[];for(let j=0;j<=LA;j++){const a=j/LA*TAU,c=Math.cos(a),s=Math.sin(a);let r=.30,y=T.LV;for(let k=0;k<4;k++){y=lev(r*c,r*s);r=T.rin(y)}edge.push([r,y,c,s])}
    for(let i=0;i<LR;i++)for(let j=0;j<=LA;j++,o+=10){const[,ye,c,s]=edge[j],f=Math.pow(i/(LR-1),1.4),y=mix(.056,ye,f),r=T.rin(y),dy=.012,dr=T.rin(y+dy)-T.rin(y-dy),l=hyp(2*dy,dr);v.set([r*c,y,r*s,c*2*dy/l,-dr/l,s*2*dy/l,0,f,0,0],o)}
    for(let i=0;i<LT;i++)for(let j=0;j<=LA;j++,o+=10){const[r,,c,s]=edge[j],f=1-i/(LT-1),x=r*c*f,z=r*s*f,e=.02,y=lev(x,z);const n=nrm([lev(x-e,z)-lev(x+e,z),2*e,lev(x,z-e)-lev(x,z+e)]);v.set([x,y+.004*Math.pow(f,14),z,n[0],n[1],n[2],1,1,1,f],o)}}};

/* ---------- 4. two small cameras. materials: 4 leather, 5 chrome, 6 black metal, 7 lens, 8 flash window ---------- */
T.camera=()=>{const g=geo(),id=(x,y,z)=>[x,y,z],bx=(hx,hy,hz,r,x,y,z,m,f)=>add(g,M.rbox(hx,hy,hz,r),m,f||((a,b,c,n)=>n?[a,b,c]:[a+x,b+y,c+z]));
  bx(.400,.024,.094,.012,0,-.212,0,5);bx(.394,.138,.086,.030,0,-.050,0,4);bx(.400,.046,.094,.016,0,.122,0,5);
  // the prism housing narrows towards the top
  bx(.150,.062,.086,.018,0,.222,0,5,(a,b,c,n)=>{const k=1-.42*clamp((b+.062)/.124,0,1);return n?[a,b+Math.abs(a)*.35,c]:[a*k,b+.222,c*mix(1,.86,clamp((b+.062)/.124,0,1))]});
  const cy=(x,z,y,r,h,m,k=40)=>rev(g,[[r,y],[r,y+h-.004],[r-.004,y+h],[r*.62,y+h],[r*.58,y+h-.003],[0,y+h-.003]],k,m,{at:[x,0,z]});cy(-.262,-.004,.168,.058,.040,5.25);cy(-.352,.020,.168,.020,.020,5);cy(.262,-.004,.168,.050,.026,5);cy(.262,-.004,.194,.026,.012,5.25);cy(-.150,.010,.168,.026,.030,5.25);
  // lens, built from the mount outwards
  const L=(pr,m,A=80)=>rev(g,pr,A,m,{z:true});L([[.232,.084],[.232,.098],[.227,.104],[.214,.104]],5);L([[.214,.104],[.214,.112],[.206,.116],[.206,.146]],6);L([[.206,.146],[.217,.150],[.217,.200],[.206,.204]],6.25);L([[.206,.204],[.200,.206],[.200,.228]],5);L([[.200,.228],[.209,.231],[.209,.262],[.200,.265]],6.25);L([[.200,.265],[.192,.270],[.192,.318],[.187,.324],[.176,.324],[.171,.318]],6);L([[.171,.318],[.160,.296],[.152,.292]],6.5);
  L(curve(t=>[.153*(1-t),.284+.030*Math.sin(t*PI/2)],12),7,56);
  // finder windows and the shoe with its flash
  bx(.040,.024,.006,.004,-.20,.124,.092,7);bx(.018,.018,.006,.004,.21,.124,.092,7);bx(.060,.010,.050,.004,0,.292,0,6);bx(.016,.020,.018,.004,0,.312,0,6);bx(.118,.066,.056,.014,0,.392,.004,6);bx(.096,.044,.006,.004,0,.394,.060,8);
  for(const s of[-1,1])tube(g,curve(t=>{const a=t*TAU;return[s*(.408+Math.cos(a)*.020),.108+Math.sin(a)*.020,0]},16),()=>.0045,()=>.0045,8,5,()=>1);return done(g)};
/* how each of the two stands: offset, turn, lean */
T.PAIR=[[-.50,.94,.05],[.50,-.94,-.05]];
T.CAM=.98;
})();
