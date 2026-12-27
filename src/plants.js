/* fourteen plants, each built leaf by leaf. Everything grows from the soil at y=0: every point knows where it is attached (aBase) and when it is born (aK.x). */
import * as T from 'three'
const PI=Math.PI,V=(x,y,z)=>new T.Vector3(x,y,z),UP=V(0,1,0),mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const GA=2.39996,col=h=>new T.Color(h)
/* outline: half-width at s (0 stalk, 1 tip) */
const W={lance:s=>Math.pow(Math.sin(PI*Math.pow(s,.8)),.85),ovate:s=>Math.pow(Math.sin(PI*Math.pow(cl(s),.62)),.8),heart:s=>Math.pow(cl(1-s),.62)*(.62+1.05*s-.2*s*s),strap:s=>cl(.55+s*1.6)*Math.pow(cl(1-s),.45),
 fiddle:s=>s>.985?.1:(.42+.62*Math.exp(-Math.pow((s-.72)/.24,2))+.2*Math.exp(-Math.pow((s-.16)/.13,2)))*Math.pow(cl((1-s)*7),.5)*Math.pow(cl(s*14+.15),.5),spoon:s=>Math.pow(Math.sin(PI*Math.pow(cl(s),1.35)),.62),sword:s=>cl(.62+s*1.3)*Math.pow(cl(1-s),.62)}
class Build{
 constructor(seed){this.r=rng(seed);this.p=[];this.u=[];this.b=[];this.k=[];this.c=[];this.i=[];this.n=0}
 v(p,u,v,b,born,kind,rnd,c){this.p.push(p.x,p.y,p.z);this.u.push(u,v);this.b.push(b.x,b.y,b.z);this.k.push(born,kind,rnd);this.c.push(c.r,c.g,c.b);return this.n++}
 j(a){return(this.r()-.5)*2*a}
 /* tube along points; its rings swell as the shoot passes them */
 stem(pts,r0,r1,t0,t1,c0,c1=c0,kind=0){const cv=new T.CatmullRomCurve3(pts),n=Math.max(6,pts.length*5),A=[],a=col(c0),b=col(c1);let nx=V(1,0,0);
  for(let i=0;i<=n;i++){const s=i/n,q=cv.getPoint(s),t=cv.getTangent(s);nx.addScaledVector(t,-nx.dot(t)).normalize();const bi=t.clone().cross(nx),r=mix(r0,r1,s)*(i==n?.35:1),c=a.clone().lerp(b,s);for(let j=0;j<=6;j++){const g=j/6*2*PI;A.push(this.v(q.clone().addScaledVector(nx,Math.cos(g)*r).addScaledVector(bi,Math.sin(g)*r),s,0,q,mix(t0,t1,s),kind,.5,c))}}
  for(let i=0;i<n;i++)for(let j=0;j<6;j++){const o=A[0]+i*7+j;this.i.push(o,o+7,o+1,o+1,o+7,o+8)}return cv}
 /* one leaf. dir: the way it points, up: the way its face looks. bend: how far it droops, in radians */
 leaf(at,dir,up,len,wid,w,o){const{bend=.5,fold=.2,wave=0,lobe=0,fat=0,nu=10,nv=4,born=.5,kind=1,c='#3f7a35',twist=0,bump=0}=o,t=dir.clone().normalize(),sd=t.clone().cross(up).normalize();if(!sd.lengthSq())sd.set(1,0,0);const nn=sd.clone().cross(t),rnd=this.r(),cc=c.isColor?c:col(c),q=at.clone(),d=V(),f=V(),st=1/nu
  const C=[];for(let i=0;i<=nu;i++){const s=i*st,a=-bend*s*s*.9;d.copy(t).multiplyScalar(Math.cos(a)).addScaledVector(nn,Math.sin(a));C.push([q.clone(),d.clone(),d.clone().cross(sd).negate()]);q.addScaledVector(d,len*st)}
  for(const side of fat?[1,-1]:[1]){const o0=this.n;for(let i=0;i<=nu;i++){const s=i*st,[p,dd,no]=C[i],ww=wid*w(s),tw=twist*s;for(let j=0;j<=nv;j++){const x=j/nv*2-1,ax=Math.abs(x);f.copy(p).addScaledVector(sd,x*ww*Math.cos(tw)).addScaledVector(no,x*ww*Math.sin(tw)+ax*ww*fold+Math.sin(s*wave+x*1.3+rnd*6)*ax*ww*.28*(wave?1:0)+bump*wid*Math.cos(s*34)*(ax*(1-ax))*ww/wid);if(lobe)f.addScaledVector(dd,-lobe*len*x*x*Math.pow(1-s,3));if(fat)f.addScaledVector(no,side*fat*wid*Math.sqrt(Math.max(0,1-x*x))*Math.pow(Math.sin(PI*cl(s,.02,.98)),.6));this.v(f,s,x,at,born,kind,rnd,cc)}}
   for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=o0+i*(nv+1)+j,b=a+nv+1;side>0?this.i.push(a,a+1,b,b,a+1,b+1):this.i.push(a,b,a+1,b,b+1,a+1)}}}
 geo(){const g=new T.BufferGeometry,F=(a,n)=>new T.Float32BufferAttribute(a,n);g.setAttribute('position',F(this.p,3));g.setAttribute('uv',F(this.u,2));g.setAttribute('aBase',F(this.b,3));g.setAttribute('aK',F(this.k,3));g.setAttribute('color',F(this.c,3));g.setIndex(this.i);g.computeVertexNormals();return g}}
const out=(a,e)=>V(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)),dark=(c,k)=>col(c).multiplyScalar(k)
/* petiole from the soil that carries one leaf */
function stalk(b,a,r0,h,lean,rad,c,t0,t1){const o=V(Math.cos(a)*r0,-.01,Math.sin(a)*r0),e=V(Math.cos(a)*(r0+lean),h,Math.sin(a)*(r0+lean)),m=o.clone().lerp(e,.55);m.y+=h*.16;m.x-=Math.cos(a)*lean*.22;m.z-=Math.sin(a)*lean*.22;b.stem([o,m,e],rad,rad*.6,t0,t1,c);return e}
/* a palm frond or ZZ stem: leaflets in pairs along a bent rib */
function frond(b,o,a,len,rise,droop,pairs,ll,lw,c,cs,t0,t1,{from=.3,rad=.004,shape=W.lance,vee=.35,kind=1,sweep=.6,fold=.25,bend=.6,nu=5,nv=2,fat=0,end=1}={}){const P=[];for(let i=0;i<=5;i++){const s=i/5,g=rise-droop*s*s;P.push(i?P[i-1].clone().add(out(a,g).multiplyScalar(len/5)):o.clone())}const cv=b.stem(P,rad,rad*.35,t0,t1,cs,c)
 for(let i=0;i<pairs;i++){const s=from+(1-from)*(i+.3)/pairs*end,q=cv.getPoint(s),t=cv.getTangent(s),sd=t.clone().cross(UP).normalize(),n=sd.clone().cross(t),k=Math.sin(PI*(.16+.74*(i/pairs)));for(const x of[-1,1]){const d=sd.clone().multiplyScalar(x).addScaledVector(t,sweep+.5*i/pairs).addScaledVector(n,vee+b.j(.08));b.leaf(q,d,n,ll*(.55+.45*k)*(1+b.j(.06)),lw,shape,{bend:bend+b.j(.15),fold,nu,nv,fat,born:mix(t0,t1,s)+.06,kind,c:dark(c,1+b.j(.12))})}}
 const q=cv.getPoint(1),t=cv.getTangent(1);b.leaf(q,t,UP,ll*.7,lw,shape,{bend,fold,nu,nv,fat,born:t1+.05,kind,c})}
const MAKE={
 jade(b){const tip=(o,d,l,n,t)=>{const e=o.clone().addScaledVector(d,l),cv=b.stem([o,o.clone().lerp(e,.5).add(V(b.j(.008),-.004,b.j(.008))),e],.01,.0048,t,t+.25,'#7d6a4b','#8ba05a');for(let i=0;i<=n;i++){const s=(i+.9)/(n+.9),q=cv.getPoint(s),a=i*PI/2+b.r(),m=i==n?.9:0;for(const x of[0,PI])b.leaf(q,out(a+x,.3+m),UP,.076-.018*s,.025-.004*s,W.spoon,{bend:-.4,fold:.05,fat:.3,nu:8,nv:4,born:t+.25*s+.08,kind:9,c:dark('#3f7d33',1+b.j(.16))})}}
  const tr=b.stem([V(0,-.02,0),V(.014,.06,.004),V(-.008,.13,0)],.022,.015,0,.2,'#75614a','#7d6a4b');for(let i=0;i<9;i++){const s=.4+.6*i/8,a=i*GA;tip(tr.getPoint(s),out(a,.35+.5*s+b.j(.12)),.15+.03*(i%3),3+(i%2),.15+.25*s)}for(let i=0;i<3;i++)tip(tr.getPoint(1),out(i*2.1+.5,1.12),.17+.02*i,4,.4)},
 fiddle(b){const cv=b.stem([V(0,-.02,0),V(.014,.16,.01),V(-.012,.34,0),V(.006,.47,0)],.013,.007,0,.7,'#6d5640','#6f8a3f');for(let i=0;i<12;i++){const s=.2+.8*i/11,a=i*GA+.6,q=cv.getPoint(s),e=mix(.25,1.05,s),d=out(a,e),pe=q.clone().addScaledVector(d,.035);b.stem([q,q.clone().lerp(pe,.5),pe],.004,.003,s*.6,s*.6+.1,'#8aa04a');b.leaf(pe,d,UP,mix(.2,.17,s)*(1+b.j(.1)),.078*mix(1,.8,s),W.fiddle,{bend:.75+b.j(.2),fold:.16,wave:9,nu:16,nv:6,bump:.16,born:s*.62+.1,kind:1,c:dark('#3d7a2c',1+b.j(.12))})}},
 areca(b){for(let i=0;i<11;i++){const a=i*GA+.3,k=i/10,r=.028*Math.sqrt(k);frond(b,V(Math.cos(a)*r,-.01,Math.sin(a)*r),a,mix(.66,.52,k),mix(1.5,1.2,k),mix(.9,1.75,k),15,.15,.0085,'#5f9a34','#b9a94a',k*.22,.55+k*.2,{from:.36,rad:.006,vee:.5,sweep:.75,bend:.85})}},
 chamaedorea(b){for(let i=0;i<5;i++){const a=i*GA,r=.035,h=mix(.3,.12,i/4),o=V(Math.cos(a)*r,-.01,Math.sin(a)*r),e=V(Math.cos(a)*(r+.02),h,Math.sin(a)*(r+.02));b.stem([o,o.clone().lerp(e,.5),e],.006,.005,0,.3,'#4d7a35','#5d8f3c');for(let j=0;j<4;j++)frond(b,e.clone().lerp(o,j*.13),a+j*1.9+b.j(.3),.27,1.35-.16*j,1.5,8,.115,.0125,'#2f6e33','#4f8a3a',.2+j*.06,.6+j*.05,{from:.28,rad:.0035,vee:.2,sweep:.7,bend:.75,fold:.2})}},
 croton(b){const cv=b.stem([V(0,-.02,0),V(.008,.14,0),V(0,.32,.004)],.011,.006,0,.65,'#6b5a45','#8d7a3c');for(let i=0;i<24;i++){const s=.14+.86*i/23,a=i*GA,q=cv.getPoint(s),d=out(a,mix(.1,1.2,s*s));b.leaf(q,d,UP,mix(.215,.16,s)*(1+b.j(.12)),.036*(1+b.j(.12)),W.lance,{bend:.8+b.j(.25),fold:.22,wave:5,nu:12,nv:4,born:s*.62+.06,kind:6,c:s<.55?'#24502a':'#3a7a2b'})}},
 syngonium(b){for(let i=0;i<19;i++){const k=i/18,a=i*GA,h=mix(.32,.08,k)*(1+b.j(.1)),e=stalk(b,a,.012+.04*k,h,mix(.03,.15,k),.0032,'#a9c287',k*.25,.4+k*.2);b.leaf(e,out(a,mix(.05,-.75,k)),UP,.14*(1+b.j(.12)),.064,W.heart,{bend:.6,fold:.14,lobe:.42,nu:12,nv:6,born:.42+k*.25,kind:7,c:'#5f9a55'})}},
 anthurium(b){for(let i=0;i<13;i++){const k=i/12,a=i*GA,e=stalk(b,a,.015+.03*k,mix(.24,.09,k),mix(.05,.15,k),.0036,'#5a8a3c',k*.2,.35+k*.2);b.leaf(e,out(a,mix(-.05,-.7,k)),UP,.165*(1+b.j(.1)),.062,W.heart,{bend:.55,fold:.1,lobe:.3,nu:12,nv:6,born:.35+k*.2,kind:1,c:dark('#2c6b30',1+b.j(.1))})}
  for(let i=0;i<7;i++){const a=.5+i*1.32,h=.42-.03*(i%3)-.018*i,e=stalk(b,a,.012,h,.07+.03*(i%2),.0034,'#7a9a48',.4,.72);const d=out(a,-.35);b.leaf(e.clone().addScaledVector(d,-.012),d,UP,.115,.052,W.heart,{bend:.3,fold:-.12,lobe:.34,nu:12,nv:6,born:.74+i*.02,kind:10,c:'#d3142a',bump:.1});const t=e.clone().addScaledVector(out(a,.95),.055);b.stem([e,e.clone().lerp(t,.5),t],.0058,.0036,.8,.9,'#f3c640','#f6e08a')}},
 money(b){const lf=(q,d,l,t)=>b.leaf(q,d,UP,l,l*.4,W.heart,{bend:.55+b.j(.2),fold:.2,lobe:.26,nu:10,nv:4,born:t,kind:2,c:dark('#5b9a35',1+b.j(.14))});
  for(let i=0;i<13;i++){const k=i/12,a=i*GA,e=stalk(b,a,.02+.04*k,mix(.2,.07,k),mix(.02,.09,k),.0032,'#93b04b',k*.2,.3+k*.1);lf(e,out(a,mix(.2,-.5,k)),.115*(1+b.j(.12)),.3+k*.15)}
  for(let i=0;i<8;i++){const a=.35+i*PI*2/8+b.j(.2),L=[.13,.19,.15,.2,.12,.19,.14,.2][i],R=.155,o=V(Math.cos(a)*.05,0,Math.sin(a)*.05),cv=b.stem([o,V(Math.cos(a)*.105,.06,Math.sin(a)*.105),V(Math.cos(a)*R,.035,Math.sin(a)*R),V(Math.cos(a)*(R+.018),-L*.45,Math.sin(a)*(R+.018)),V(Math.cos(a+.15)*(R+.012),-L,Math.sin(a+.15)*(R+.012))],.0034,.0022,.2,.85,'#8fae48');const n=Math.round(L*22);for(let j=0;j<=n;j++){const s=.22+.78*j/n,q=cv.getPoint(s),d=out(a+(j%2?.9:-.9),s<.5?.35:-.35);lf(q,d,.085*mix(1.05,.72,s),.24+s*.66)}}},
 peace(b){for(let i=0;i<30;i++){const k=i/29,a=i*GA,e=stalk(b,a,.01+.045*k,mix(.17,.07,k)*(1+b.j(.15)),mix(.02,.11,k),.0032,'#4d8238',k*.2,.3+k*.15);b.leaf(e,out(a,mix(1.1,.35,k)),UP,.2*(1+b.j(.12)),.036*(1+b.j(.1)),W.lance,{bend:mix(.9,1.35,k),fold:.2,wave:5,nu:12,nv:4,born:.28+k*.25,kind:1,c:dark('#2d6a2d',1+b.j(.14))})}
  for(let i=0;i<5;i++){const a=.5+i*1.35,h=.47-.03*i,e=stalk(b,a,.012,h,.035+.02*(i%2),.003,'#7aa058',.4,.75);const d=out(a,.95);b.leaf(e,d,out(a+PI,.4),.115,.034,W.ovate,{bend:-.5,fold:.45,nu:12,nv:6,born:.76+i*.02,kind:11,c:'#f4f6ea'});const t=e.clone().addScaledVector(UP,.052).add(V(Math.cos(a+PI)*.012,0,Math.sin(a+PI)*.012));b.stem([e,e.clone().lerp(t,.5),t],.0055,.0045,.82,.9,'#efe6b0')}},
 calathea(b){for(let i=0;i<27;i++){const k=i/26,a=i*GA,e=stalk(b,a,.012+.04*k,mix(.2,.08,k)*(1+b.j(.12)),mix(.015,.09,k),.0034,'#7a3b3f',k*.2,.32+k*.15);b.leaf(e,out(a,mix(1.2,.3,k)),UP,.27*(1+b.j(.1)),.027,W.lance,{bend:mix(.9,1.3,k),fold:.25,wave:22,nu:18,nv:4,born:.3+k*.25,kind:8,c:dark('#2f6f38',1+b.j(.12))})}},
 spider(b){for(let i=0;i<46;i++){const k=i/45,a=i*GA,q=V(Math.cos(a)*.03*k,0,Math.sin(a)*.03*k);b.leaf(q,out(a,mix(1.45,.72,k)),UP,mix(.3,.36,k)*(1+b.j(.15)),.0105,W.strap,{bend:mix(1.3,2.35,k),fold:.5,nu:14,nv:4,born:.05+k*.4,kind:3,c:'#4f9236'})}
  for(const[a,l]of[[.7,.3],[2.6,.24]]){const P=[V(0,.02,0),V(Math.cos(a)*.09,.2,Math.sin(a)*.09),V(Math.cos(a)*.2,.13,Math.sin(a)*.2),V(Math.cos(a)*.235,.13-l*.7,Math.sin(a)*.235)];b.stem(P,.002,.0016,.5,.85,'#c3cf86');const e=P[3];for(let i=0;i<12;i++)b.leaf(e,out(i*GA,mix(.9,.1,i/12)),UP,.085,.0055,W.strap,{bend:1.6,fold:.5,nu:8,nv:4,born:.86+i*.006,kind:3,c:'#4f9236'})}},
 zz(b){for(let i=0;i<11;i++){const k=i/10,a=i*GA+.4,r=.012+.045*k;frond(b,V(Math.cos(a)*r,-.01,Math.sin(a)*r),a,mix(.5,.34,k)*(1+b.j(.06)),mix(1.5,1.12,k),mix(.35,.8,k),10,.082,.0185,'#2f7430','#6b9a45',k*.22,.6+k*.15,{from:.2,rad:.0085,shape:W.ovate,vee:.42,sweep:.75,bend:.35,fold:.22,nu:7,nv:4,kind:12})}},
 snake(b){for(let i=0;i<19;i++){const k=i/18,a=i*GA,q=V(Math.cos(a)*(.008+.045*k),-.005,Math.sin(a)*(.008+.045*k));b.leaf(q,out(a,mix(1.5,.72,k)),UP,mix(.24,.16,k)*(1+b.j(.08)),.036,W.sword,{bend:mix(-.1,.55,k),fold:.42,twist:b.j(.35),nu:14,nv:6,born:.05+(1-k)*.35,kind:4,c:'#3a6b3a'})}},
 aglaonema(b){for(let i=0;i<24;i++){const k=i/23,a=i*GA,e=stalk(b,a,.01+.04*k,mix(.19,.06,k)*(1+b.j(.1)),mix(.012,.09,k),.004,'#c98f8a',k*.2,.32+k*.15);b.leaf(e,out(a,mix(1.1,.12,k)),UP,.18*(1+b.j(.1)),.046*(1+b.j(.1)),W.ovate,{bend:mix(.7,1,k),fold:.16,wave:4,nu:14,nv:6,born:.3+k*.28,kind:5,c:dark('#2f6a35',1+b.j(.12))})}}}
const done={}
export const plant=id=>done[id]||(done[id]=(b=>{MAKE[id](b);return b.geo()})(new Build(id.length*97+id.charCodeAt(1)*7)))

const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}\n`
const GROW=`float gs=clamp((uG*1.28-aK.x)/.28,0.,1.);gs=gs*gs*(3.-2.*gs);gs*=1.+.12*sin(gs*3.14159);vec3 gp=mix(aBase,position,gs);
float sw=max(gp.y+.2,0.)*uWind;gp.x+=sin(uT*1.3+gp.y*4.+aK.z*5.)*.012*sw+uLean.x*gp.y*gp.y;gp.z+=cos(uT*1.1+gp.x*6.+aK.z*4.)*.01*sw+uLean.y*gp.y*gp.y;`
/* one material for every plant: the third number of aK picks the leaf's markings. Sun shows through leaves lit from behind */
export function leafMaterial(U){const m=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.5,clearcoat:.35,clearcoatRoughness:.35,envMapIntensity:.7})
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='attribute vec3 aBase,aK;uniform float uG,uT,uWind;uniform vec2 uLean;varying vec3 vK;varying vec2 vL;\n'+s.vertexShader.replace('#include <begin_vertex>',GROW+'vec3 transformed=gp;vK=aK;vL=uv;')
  s.fragmentShader=NOISE+`varying vec3 vK;varying vec2 vL;\n`+s.fragmentShader.replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
void RE_Leaf(const in IncidentLight L,const in vec3 P,const in vec3 N,const in vec3 E,const in vec3 CN,const in PhysicalMaterial M,inout ReflectedLight R){RE_Direct_Physical(L,P,N,E,CN,M,R);R.directDiffuse+=max(0.,dot(-N,L.direction))*L.color*M.diffuseColor*vec3(1.15,1.25,.45)*.2;}
#undef RE_Direct
#define RE_Direct RE_Leaf`).replace('#include <color_fragment>',`#include <color_fragment>
{vec3 c=diffuseColor.rgb;float u=vL.x,v=vL.y,a=abs(v),k=floor(vK.y+.5),r=vK.z;
if(k>.5){float mid=smoothstep(.11,.02,a*(1.-.5*u)),ve=abs(fract(u*9.-a*2.2)-.5)*2.,vein=smoothstep(.8,.98,ve)*(1.-a*.5);
 if(k<1.5){c*=1.+.45*vein*.5+.5*mid;c*=.9+.2*n2(vec2(u*14.,v*6.+r*9.));}
 else if(k<2.5){float n=n2(vec2(u*7.+r*30.,v*3.+a*4.+r*11.))+.45*n2(vec2(u*24.,v*9.+r*7.));c=mix(c,vec3(.7,.72,.1),smoothstep(.82,1.02,n)*.75);c=mix(c,vec3(.42,.6,.14),mid*.45);}
 else if(k<3.5){c=mix(vec3(.78,.84,.55),c*.95,smoothstep(.34,.46,a));}
 else if(k<4.5){float n=n2(vec2(v*3.+r*8.,u*26.))*.6+n2(vec2(v*9.,u*60.))*.3;vec3 g=mix(vec3(.035,.1,.05),vec3(.17,.3,.14),smoothstep(.3,.62,n));float e=.52+.13*sin(u*9.+r*20.)*sign(v)+.1*(n-.4);c=mix(g,vec3(.78,.7,.2),smoothstep(e-.03,e+.05,a));}
 else if(k<5.5){float n=n2(vec2(u*20.+r*9.,v*7.));vec3 p=vec3(.8,.06,.13);c=mix(c,vec3(.4,.55,.28),smoothstep(.62,.8,n)*.4*(1.-a));c=mix(c,p,smoothstep(.74+.1*(n-.5),.93,a));c=mix(c,p*1.05,mid*.95);c=mix(c,p,vein*.22);}
 else if(k<6.5){vec3 y=mix(vec3(.86,.62,.05),vec3(.8,.12,.05),smoothstep(.45,.95,r));c=mix(c,y,clamp(mid*1.2+smoothstep(.45,.9,ve)*(1.-a*.45)*.95+smoothstep(.86,1.,a)*.6,0.,1.));c=mix(c,vec3(.35,.05,.06),smoothstep(.75,1.,r)*.45);}
 else if(k<7.5){float n=n2(vec2(u*8.+r*9.,v*4.));c=mix(vec3(.74,.82,.62),c,smoothstep(.3,.95,a+.25*(n-.5)+.12*u));c=mix(c,vec3(.8,.86,.7),vein*.35);}
 else if(k<8.5){c*=1.+.6*mid+.22*vein;if(!gl_FrontFacing)c=vec3(.13,.03,.05);}
 else if(k<9.5){c=mix(c,vec3(.5,.08,.05),smoothstep(.8,1.,max(a,u*.98))*.5);c*=.92+.16*n2(vec2(u*9.,v*5.+r*5.));}
 else if(k<11.5){c*=1.-.16*vein-.1*mid;}
 else c*=1.+.5*mid;}
diffuseColor.rgb=c;}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness;if(vK.y>9.5)roughnessFactor=.3;if(vK.y>2.5&&vK.y<4.5)roughnessFactor=.6;')}
 return m}
export function leafDepth(U){const m=new T.MeshDepthMaterial({side:T.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='attribute vec3 aBase,aK;uniform float uG,uT,uWind;uniform vec2 uLean;\n'+s.vertexShader.replace('#include <begin_vertex>',GROW+'vec3 transformed=gp;')};return m}
