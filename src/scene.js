/* one room: a thick blue wall, a barred window with green shutters, a cane mooda, a tin trunk and a shelf. The sun is real light with real shadows, so moving the pot changes what falls on it. */
import * as T from 'three'
import {plant,leafMaterial,leafDepth} from './plants.js'
const PI=Math.PI,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},V=(x,y,z)=>new T.Vector3(x,y,z)
const WIN={x0:-1.2,x1:-.24,y0:.92,y1:2.08},SUN=V(-.17,-.9,.6).normalize(),FOV=26,SC=1.24
/* where the pot stands: sill, mooda, trunk, shelf */
export const AT=[V(-.72,.935,.0),V(.04,.5,.62),V(.72,.4,.72),V(1.2,1.2,.19)]
const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n2(p)*.5+n2(p*2.1+3.)*.25+n2(p*4.3+7.)*.13+n2(p*9.1)*.07;}\n`
/* paint by world position; code may change col, rough */
const paint=(o,code)=>{const m=new T.MeshPhysicalMaterial(o);m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader='varying vec3 vW;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\nfloat rough=roughness;{vec3 col=diffuseColor.rgb;${code}diffuseColor.rgb=col;}`).replace('#include <roughnessmap_fragment>','float roughnessFactor=rough;')};m.customProgramCacheKey=()=>code;return m}
const merge=G=>{const P=[],N=[],I=[];let n=0;for(const g0 of G){const g=g0.index?g0:g0;const p=g.attributes.position,q=g.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(q.getX(i),q.getY(i),q.getZ(i))}if(g.index)for(const i of g.index.array)I.push(i+n);else for(let i=0;i<p.count;i++)I.push(i+n);n+=p.count}const o=new T.BufferGeometry;o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setIndex(I);return o}
const box=(w,h,d,x=0,y=0,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y,z)
const rod=(a,b,r,n=7)=>{const d=b.clone().sub(a),g=new T.CylinderGeometry(r,r,d.length(),n,1);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));const m=a.clone().lerp(b,.5);return g.translate(m.x,m.y,m.z)}
const lathe=(P,n=64)=>new T.LatheGeometry(P.map(a=>new T.Vector2(...a)),n)
const tex=(w,h,f,rep)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t}

function room(S,phone){const add=(g,m,c=1,r=1)=>{const o=new T.Mesh(g,m);o.castShadow=!!c;o.receiveShadow=!!r;S.add(o);return o}
  /* limewashed wall with the window cut through it */
  const wall=paint({color:'#4d8ed0',roughness:.95},`float a=fb(vW.xy*1.7),b=fb(vW.xy*vec2(9.,5.)+4.);col*=.82+.3*a+.12*b;col=mix(col,col*vec3(1.25,1.2,1.1),smoothstep(.52,.75,a)*.35);
   if(vW.y<.13){col=vec3(.2,.022,.014)*(.85+.3*b);rough=.5;}col*=1.-.42*exp(-vW.y/.1)*step(.0,vW.y);`)
  const sh=new T.Shape([[-2.05,-.1],[9,-.1],[9,6],[-2.05,6]].map(a=>new T.Vector2(...a))),h=new T.Path([[WIN.x0,WIN.y0],[WIN.x0,WIN.y1],[WIN.x1,WIN.y1],[WIN.x1,WIN.y0]].map(a=>new T.Vector2(...a)));sh.holes.push(h)
  add(new T.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:false}).translate(0,0,-.3),wall)
  add(box(.2,6,7,-2.13,2.9,3.2),wall)
  /* red oxide floor, rubbed smooth, with a black border */
  const floor=paint({color:'#8f2113',roughness:.5,specularIntensity:.25,clearcoat:.12,clearcoatRoughness:.3},`float a=fb(vW.xz*1.6+2.),b=n2(vW.xz*vec2(26.,24.));col*=.78+.42*a+.07*b;rough=.5+.3*a;
   float e=smoothstep(.012,.0,abs(vW.z-.3)-.035);col=mix(col,vec3(.018,.015,.016),e*.92);
   float cr=smoothstep(.012,.0,abs(vW.x-.42-.03*sin(vW.z*5.)-.05*(fb(vW.xz*4.)-.5)));col*=1.-.35*cr*smoothstep(.4,.9,vW.z);col*=1.-.45*exp(-max(vW.z,0.)/.09);`)
  add(new T.PlaneGeometry(14,9).rotateX(-PI/2).translate(4,0,4.2),floor,0)
  /* stone sill, frame, bars */
  const stone=paint({color:'#d9d6cc',roughness:.55},`float a=fb(vW.xz*14.);col*=.86+.25*a;`)
  add(box(1.12,.035,.46,-.72,.9175,-.07),stone)
  const green=paint({color:'#0f5a41',roughness:.42,clearcoat:.4,clearcoatRoughness:.35},`float a=fb(vec2(vW.x*7.+vW.z*7.,vW.y*30.));col*=.8+.4*a;`)
  const iron=new T.MeshStandardMaterial({color:'#1d2b2b',roughness:.5,metalness:.4}),w=WIN.x1-WIN.x0,hh=WIN.y1-WIN.y0,cx=(WIN.x0+WIN.x1)/2,cy=(WIN.y0+WIN.y1)/2,zf=-.235
  add(merge([box(w,.06,.06,cx,WIN.y1-.03,zf),box(.06,hh,.06,WIN.x0+.03,cy,zf),box(.06,hh,.06,WIN.x1-.03,cy,zf),box(w,.05,.06,cx,WIN.y0+.035,zf)]),green)
  const B=[];for(let i=1;i<6;i++){const x=WIN.x0+.06+(w-.12)*i/6;B.push(rod(V(x,WIN.y0,zf),V(x,WIN.y1,zf),.0085))}for(const y of[1.2,1.8])B.push(box(w-.1,.02,.02,cx,y,zf))
  for(let i=0;i<6;i++){const x=WIN.x0+.06+(w-.12)*(i+.5)/6;for(const y of[1.5]){const t=new T.TorusGeometry(.056,.0065,6,28);t.translate(x,y,zf);B.push(t);B.push(rod(V(x,1.2,zf),V(x,1.444,zf),.005),rod(V(x,1.556,zf),V(x,1.8,zf),.005))}}
  add(merge(B),iron)
  /* shutters: the hinge is at x=0 */
  const wing=()=>{const G=[],W=w/2-.012,H=hh-.02;G.push(box(.055,H,.03,.0275,0,0),box(.055,H,.03,W-.0275,0,0),box(W,.07,.03,W/2,H/2-.035,0),box(W,.07,.03,W/2,-H/2+.035,0),box(W,.05,.03,W/2,0,0));for(let i=0;i<22;i++){const y=-H/2+.1+(H-.2)*i/21;if(Math.abs(y)<.035)continue;G.push(box(W-.1,.046,.007).rotateX(.75).translate(W/2,y,0))}return merge(G)}
  const sg=wing(),L=add(sg,green),R=add(sg.clone(),green);L.position.set(WIN.x0,cy,.018);R.position.set(WIN.x1,cy,.018)
  /* mooda: two sets of canes crossing round a waist */
  const cane=paint({color:'#c08a45',roughness:.6},`float a=n2(vec2(vW.y*60.,vW.x*30.));col*=.72+.5*a;`),M=[],r0=.2,H=.47;for(let i=0;i<30;i++)for(const d of[-1,1]){const a=i/30*2*PI,b=a+d*1.35;M.push(rod(V(Math.cos(a)*r0,.015,Math.sin(a)*r0),V(Math.cos(b)*r0,H,Math.sin(b)*r0),.0058,5))}
  for(const[y,r,t]of[[.018,r0+.004,.014],[H/2,.158,.008],[H-.004,r0+.004,.014]])M.push(new T.TorusGeometry(r,t,8,48).rotateX(PI/2).translate(0,y,0));const mo=add(merge(M),cane);mo.position.set(AT[1].x,0,AT[1].z)
  const seat=add(lathe([[0,.02],[.15,.02],[.198,.014],[.206,0],[.198,-.014],[0,-.014]]),new T.MeshStandardMaterial({color:'#d5a03a',roughness:.85,map:tex(256,256,(x,n)=>{x.fillStyle='#fff';x.fillRect(0,0,n,n);x.fillStyle='rgba(120,60,20,.28)';for(let i=0;i<64;i++)for(let j=i%2;j<64;j+=2)x.fillRect(i*4,j*4,4,4)},1)}));seat.position.set(AT[1].x,H+.012,AT[1].z)
  /* painted tin trunk */
  const t0=AT[2],tin=paint({color:'#e0a019',roughness:.38,clearcoat:.5,clearcoatRoughness:.3},`float a=fb(vW.xy*8.+vW.z*5.);col*=.84+.28*a;col=mix(col,vec3(.12,.07,.04),smoothstep(.66,.74,a)*.5);`)
  add(box(.66,.345,.42,t0.x,.205,t0.z),tin);add(box(.69,.075,.45,t0.x,.362,t0.z),tin)
  const blk=new T.MeshStandardMaterial({color:'#20303a',roughness:.45,metalness:.3}),bz=t0.z+.21;add(merge([box(.7,.014,.012,t0.x,.326,bz+.018),...[-.32,.32].flatMap(x=>[box(.05,.05,.016,t0.x+x,.06,bz),box(.05,.05,.016,t0.x+x,.3,bz),box(.05,.06,.02,t0.x+x,.02,t0.z+.18)]),box(.09,.07,.014,t0.x,.3,bz+.016),box(.03,.05,.03,t0.x,.262,bz+.024)]),blk)
  const flower=add(new T.PlaneGeometry(.24,.17),new T.MeshStandardMaterial({transparent:true,roughness:.5,map:tex(384,272,(x)=>{x.translate(192,140);const p=(r,n,l,w,c)=>{x.fillStyle=c;for(let i=0;i<n;i++){x.save();x.rotate(i/n*2*PI);x.beginPath();x.ellipse(0,-r,w,l,0,0,7);x.fill();x.restore()}};for(const s of[-1,1]){x.save();x.translate(s*112,14);x.rotate(s*.5);x.fillStyle='#0f5a41';for(const k of[-1,1]){x.beginPath();x.ellipse(k*10,k*18,14,42,k*.7+PI/2,0,7);x.fill()}x.restore()}p(52,8,34,20,'#b3221b');p(30,8,20,11,'#f6e7c8');x.fillStyle='#20303a';x.beginPath();x.arc(0,0,16,0,7);x.fill()})}),0);flower.position.set(t0.x-.165,.17,bz+.002);const f2=flower.clone();f2.position.x=t0.x+.165;S.add(f2)
  /* shelf with steel tins */
  const wood=paint({color:'#6d4326',roughness:.6},`float a=fb(vec2(vW.x*2.,vW.z*26.+vW.y*26.));col*=.7+.7*a;`),s0=AT[3];add(merge([box(.86,.034,.36,s0.x+.08,s0.y-.017,s0.z-.005),box(.03,.16,.2,s0.x-.25,s0.y-.11,.1),box(.03,.16,.2,s0.x+.42,s0.y-.11,.1)]),wood)
  const steel=new T.MeshStandardMaterial({color:'#c9ced2',roughness:.24,metalness:.95});for(const[x,z,r,h]of[[.34,-.06,.075,.17],[.34,-.06,.062,.31],[.46,.05,.05,.12]]){const g=lathe([[0,0],[r,0],[r+.002,.006],[r,.012],[r,h*.72],[r+.004,h*.74],[r+.004,h-.012],[r-.004,h],[0,h+.004]],40);const o=add(g,steel);o.position.set(s0.x+x,s0.y,s0.z+z)}
  /* clock that tells the visitor's own time, and a switchboard */
  const face=tex(256,256,(x,n)=>{x.fillStyle='#f7f7f2';x.fillRect(0,0,n,n);x.translate(n/2,n/2);x.fillStyle='#17223b';for(let i=0;i<60;i++){x.save();x.rotate(i/60*2*PI);x.fillRect(i%5?-1:-3,-112,i%5?2:6,i%5?6:18);x.restore()}x.font='600 34px Mukta';x.textAlign='center';x.textBaseline='middle';for(const[t,a,b]of[['12',0,-76],['3',78,2],['6',0,80],['9',-78,2]])x.fillText(t,a,b)})
  const ck=new T.Group;ck.position.set(.5,1.78,.02);S.add(ck);const rim=new T.Mesh(new T.TorusGeometry(.13,.013,10,48),new T.MeshStandardMaterial({color:'#b3221b',roughness:.35}));rim.castShadow=true;const fc=new T.Mesh(new T.CircleGeometry(.13,48),new T.MeshStandardMaterial({map:face,roughness:.5}));ck.add(rim,fc);const hand=(l,w)=>{const o=new T.Mesh(box(w,l,.004,0,l/2-.012,0),blk);ck.add(o);o.position.z=.008;return o},hr=hand(.066,.009),mn=hand(.096,.006)
  const tell=()=>{const d=new Date,m=d.getMinutes()+d.getSeconds()/60;mn.rotation.z=-m/30*PI;hr.rotation.z=-(d.getHours()%12+m/60)/6*PI};tell()
  add(box(.13,.085,.014,.27,1.32,.007),new T.MeshStandardMaterial({color:'#ece9df',roughness:.4}));add(merge([-.036,0,.036].map(x=>box(.018,.036,.012,.27+x,1.32,.018))),blk)
  /* bright day behind the bars */
  const sky=new T.Mesh(new T.PlaneGeometry(4.4,3.4),new T.ShaderMaterial({uniforms:{t:{value:0},o:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NOISE+`varying vec2 u;uniform float t,o;void main(){vec2 p=u*vec2(4.4,3.4);vec3 c=mix(vec3(1.,.95,.8),vec3(.62,.83,1.),smoothstep(.5,2.7,p.y));
   for(int i=0;i<3;i++){float f=float(i);vec2 q=p*(3.2-f*.7)+vec2(f*7.+sin(t*.5+f+p.y)*.06,f*3.);float m=n2(q)*.6+n2(q*2.3)*.4;float top=1.95-f*.42+.35*sin(p.x*1.7+f*2.);m*=smoothstep(top+.35,top-.5,p.y+.5*(n2(p*2.+f)-.5));vec3 g=mix(vec3(.42,.62,.12),vec3(.06,.26,.09),n2(q*1.4+5.)*.6+f*.16);c=mix(c,g*(1.15-f*.2),smoothstep(.3,.5,m)*.9);}
   gl_FragColor=vec4(c*mix(.5,1.25,o),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));sky.position.set(-.8,1.55,-1.5);S.add(sky)
  /* soft dark patches where things stand */
  const blob=tex(128,128,(x,n)=>{const g=x.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);for(let i=0;i<=10;i++){const q=i/10;g.addColorStop(q,`rgba(8,6,14,${Math.pow(1-q,1.7)*.85})`)}x.fillStyle=g;x.fillRect(0,0,n,n)}),bm=new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false,toneMapped:false})
  const dab=(x,y,z,a,b)=>{const o=new T.Mesh(new T.PlaneGeometry(a,b).rotateX(-PI/2),bm);o.position.set(x,y,z);o.renderOrder=1;S.add(o);return o};dab(AT[1].x+.02,.003,AT[1].z+.02,.66,.62);dab(t0.x,.003,t0.z+.02,1.02,.78);dab(s0.x+.36,s0.y+.002,s0.z,.34,.3)
  const sd=new T.Mesh(new T.PlaneGeometry(1.25,.5),bm.clone());sd.material.opacity=.7;sd.position.set(s0.x+.12,s0.y-.17,.004);S.add(sd)
  return{L,R,sky,tell,dab}}

/* the pot: white glaze painted in indigo, soil on top */
function potMesh(){const g=new T.Group,P=[[.0,0],[.098,0],[.106,.006],[.112,.03],[.132,.13],[.142,.2],[.146,.206],[.157,.208],[.161,.216],[.161,.244],[.156,.252],[.147,.252],[.143,.244],[.14,.21]]
  const map=tex(2048,640,(x,w,h)=>{x.fillStyle='#fbfaf5';x.fillRect(0,0,w,h);const I='#1d3f96',Y=v=>h*(1-v),bar=(v,t)=>{x.fillStyle=I;x.fillRect(0,Y(v),w,t)};bar(.13,8);bar(.155,4);bar(.76,8);bar(.735,4);bar(.88,30)
   const n=9;for(let i=0;i<n;i++){x.save();x.translate(w*(i+.5)/n,Y(.44));x.lineWidth=5;x.strokeStyle=I;for(let k=0;k<9;k++){x.save();x.rotate(k/9*2*PI);x.beginPath();x.moveTo(0,-14);x.bezierCurveTo(-30,-42,-24,-74,0,-92);x.bezierCurveTo(24,-74,30,-42,0,-14);x.fillStyle=k%3?'#2f7fb0':'#1d3f96';x.fill();x.restore()}x.beginPath();x.arc(0,0,20,0,7);x.fillStyle='#e0a019';x.fill();x.stroke();x.restore();x.save();x.translate(w*i/n,Y(.44));x.fillStyle=I;for(const s of[-1,1]){x.beginPath();x.ellipse(0,s*52,11,34,0,0,7);x.fill();x.beginPath();x.ellipse(s*18,s*14,8,22,s*.9,0,7);x.fill()}x.restore()}})
  map.wrapS=T.RepeatWrapping
  const lg=lathe(P,72),p=lg.attributes.position,u=lg.attributes.uv;for(let i=0;i<p.count;i++)u.setY(i,cl(p.getY(i)/.252));const pot=new T.Mesh(lg,new T.MeshPhysicalMaterial({map,roughness:.35,clearcoat:.9,clearcoatRoughness:.12,side:T.DoubleSide}));pot.castShadow=pot.receiveShadow=true
  const sg=new T.CircleGeometry(.143,48,0,2*PI).rotateX(-PI/2),soil=new T.Mesh(sg,paint({color:'#4a2f1e',roughness:1},`float a=n2(vW.xz*90.+vW.y),b=n2(vW.xz*210.);col*=.45+.8*a+.4*b;`));soil.position.y=.226;soil.receiveShadow=true;g.add(pot,soil);return g}

function env(R){const s=new T.Scene,m=(c,i)=>new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.BackSide});s.add(new T.Mesh(new T.BoxGeometry(6,4,6),[m('#3a6cab',.35),m('#3a6cab',.6),m('#c9d8ea',.45),m('#7d2417',.4),m('#3a6cab',.4),m('#3a6cab',.5)]));const w=new T.Mesh(new T.PlaneGeometry(1.5,1.7),new T.MeshBasicMaterial({color:new T.Color('#fff3d8').multiplyScalar(9),side:T.DoubleSide}));w.position.set(-1.1,.4,-2.9);s.add(w);const g=new T.PMREMGenerator(R),t=g.fromScene(s,.03).texture;g.dispose();return t}

export async function start(cv,H){const phone=matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,innerHeight)<600
  const R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});let off=false;cv.addEventListener('webglcontextlost',e=>{e.preventDefault();off=true;H.dead()})
  R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap
  await Promise.race([document.fonts.load('600 34px Mukta'),new Promise(r=>setTimeout(r,900))])
  const S=new T.Scene;S.background=new T.Color('#16305a');S.environment=env(R);S.environmentIntensity=.42;const C=new T.PerspectiveCamera(FOV,1,.5,40),rm=room(S,phone)
  const sun=new T.SpotLight('#ffcf74',10,0,.092,.02,0);sun.position.copy(SUN).multiplyScalar(-11).add(V(-.72,1.5,-.1));sun.target.position.set(-.72,1.5,-.1);sun.castShadow=true;sun.shadow.mapSize.setScalar(phone?1536:2048);sun.shadow.camera.near=8;sun.shadow.camera.far=16;sun.shadow.bias=-.0006;sun.shadow.normalBias=.008;S.add(sun,sun.target)
  /* daylight spreading in from the window, light thrown back up off the red floor, and a little everywhere */
  const day=new T.PointLight('#fff6e6',15,0,1.6);day.position.set(-.72,1.95,-1.4);const near=new T.PointLight('#fff8ec',1.5,0,1.9);near.position.set(-.55,1.75,.75);const bounce=new T.PointLight('#ff9a63',1.5,0,1.9);bounce.position.set(-.85,-.25,1.0) /* under the floor, so only the room above it is lit */;const hemi=new T.HemisphereLight('#f4f3ee','#8a6a5c',1.5);S.add(day,near,bounce,hemi)
  /* the beam: thin sheets of lit air, and dust drifting through it */
  const BU={a:{value:0},t:{value:0}},bm=new T.ShaderMaterial({uniforms:BU,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NOISE+`varying vec2 u;varying vec3 w;uniform float a,t;void main(){float s=smoothstep(0.,.12,u.y)*smoothstep(1.,.86,u.y)*pow(1.-u.x,.8);s*=.65+.6*n2(w.zy*2.2+vec2(t*.08,-t*.05)+w.x*3.);gl_FragColor=vec4(vec3(1.,.86,.6)*s*a,1.);}`})
  {const P=[],U=[],I=[],n=phone?12:18,l=2.35;for(let i=0;i<n;i++){const x=WIN.x0+.07+(WIN.x1-WIN.x0-.14)*(i+.5)/n,o=i*4;for(const[y,k]of[[WIN.y0+.05,0],[WIN.y1-.05,0],[WIN.y0+.05,1],[WIN.y1-.05,1]]){const t=k?Math.min(l,y/-SUN.y):0;P.push(x+SUN.x*t,y+SUN.y*t,-.2+SUN.z*t);U.push(k,y>1.5?1:0)}I.push(o,o+1,o+2,o+2,o+1,o+3)}const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);const b=new T.Mesh(g,bm);b.renderOrder=4;b.frustumCulled=false;S.add(b)}
  const dn=phone?70:130,DP=new Float32Array(dn*3);for(let i=0;i<dn;i++){DP[i*3]=Math.random();DP[i*3+1]=Math.random();DP[i*3+2]=Math.random()}const dg=new T.BufferGeometry;dg.setAttribute('position',new T.BufferAttribute(DP,3));const dust=new T.Points(dg,new T.ShaderMaterial({uniforms:{...BU,px:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`uniform float t,px;varying float b;void main(){vec3 q=position;float k=fract(q.z+t*.012);float x=mix(${(WIN.x0+.08).toFixed(2)},${(WIN.x1-.08).toFixed(2)},fract(q.x+.02*sin(t*.3+q.y*20.))),y=mix(${(WIN.y0+.08).toFixed(2)},${(WIN.y1-.08).toFixed(2)},fract(q.y+.015*sin(t*.4+q.x*30.)));vec3 p=vec3(x,y,-.1)+vec3(${SUN.x.toFixed(3)},${SUN.y.toFixed(3)},${SUN.z.toFixed(3)})*k*1.9;b=(.4+.6*sin(t*1.1+q.x*60.)*sin(t*.7+q.y*40.))*smoothstep(0.,.1,k)*smoothstep(1.,.85,k)*step(.02,p.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=px*(1.2+1.8*q.x);}`,fragmentShader:'uniform float a;varying float b;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.9,.7)*smoothstep(.5,.1,d)*max(b,0.)*a*9.,1.);}'}));dust.material.uniforms.a=BU.a;dust.material.uniforms.t=BU.t;dust.frustumCulled=false;dust.renderOrder=5;S.add(dust)

  /* pot and plant */
  const pot=new T.Group,pm=potMesh();pot.add(pm);pot.scale.setScalar(SC);S.add(pot);const U={uG:{value:0},uT:{value:0},uWind:{value:1},uLean:{value:new T.Vector2}},lm=leafMaterial(U),ld=leafDepth(U),pl=new T.Mesh(plant('money'),lm);pl.customDepthMaterial=ld;pl.castShadow=pl.receiveShadow=true;pl.frustumCulled=false;pl.position.y=.226;pl.visible=false;pot.add(pl)
  const shade=rm.dab(0,0,0,.56,.56);shade.material=shade.material.clone()
  let w=1,h=1,rect=null,frames=0,last=0,spot=2,id=null,want=null,down=false,open=0,openT=0,auto=false,zoom=0
  const pos=AT[2].clone(),goal=AT[2].clone(),vel=V(0,0,0),lean=new T.Vector2,lv=new T.Vector2;let hop=null,growV=.6
  const K=V(phone?.2:.1,.93,.2),look=K.clone(),v=V(0,0,0),nd=new T.Vector2,ray=new T.Raycaster
  function size(){const W=cv.clientWidth,Hh=cv.clientHeight;if(!W)return;const d=Math.min(devicePixelRatio||1,phone?2:1.5,Math.sqrt(3.4e6/(W*Hh)));if(W!=w||Hh!=h||R.getPixelRatio()!=d){w=W;h=Hh;R.setPixelRatio(d);R.setSize(w,h,false);dust.material.uniforms.px.value=d*(phone?1.1:1.3)}cam()}
  function cam(){const r=rect||{x:0,y:0,w,h},half=Math.tan(FOV/2*PI/180),bw=r.w<520?2.74:3.18,bh=2.5,need=Math.max(bw*h/r.w,bh*h/r.h),dist=need/(2*half)+.35;C.aspect=w/h;C.position.set(look.x+.03,look.y+dist*.2,look.z+dist*.98);C.lookAt(look);C.setViewOffset(w,h,w/2-(r.x+r.w/2),h/2-(r.y+r.h/2),w,h);C.updateMatrixWorld()}
  const scr=q=>{v.copy(q).project(C);return[(v.x+1)/2*w,(1-v.y)/2*h]}
  /* finger to room: the pot slides on a surface that runs from the window to the shelf */
  const zAt=x=>{for(let i=0;i<3;i++)if(x<AT[i+1].x)return T.MathUtils.lerp(AT[i].z,AT[i+1].z,ss(AT[i].x,AT[i+1].x,x));return AT[3].z}
  function point(cx,cy){const b=cv.getBoundingClientRect();nd.set((cx-b.left)/w*2-1,1-(cy-b.top)/h*2);ray.setFromCamera(nd,C);let z=.5;const o=ray.ray.origin,d=ray.ray.direction;for(let i=0;i<8;i++){v.copy(d).multiplyScalar((z-o.z)/d.z).add(o);z=z*.4+.6*zAt(v.x)}return v}
  const show=()=>{if(want&&id!=want){id=want;pl.geometry=plant(id);pl.visible=true;U.uG.value=0;R.shadowMap.needsUpdate=true}}
  function step(dt,now){U.uT.value=now/1000;BU.t.value=now/1000;rm.sky.material.uniforms.t.value=now/1000
    if(auto){openT+=dt;open=ss(.25,1.7,openT);if(openT>1.9)auto=false}
    rm.L.rotation.y=-(.0+open*2.35);rm.R.rotation.y=PI+(.0+open*2.35);const lit=ss(.12,.9,open);day.intensity=15*lit;near.intensity=2.4*lit;bounce.intensity=1.5*lit;hemi.intensity=.35+.95*lit;S.environmentIntensity=.12+.3*lit;BU.a.value=(phone?.05:.036)*lit
    /* the old plant shrinks back before the next one comes up */
    const g=U.uG;if(id&&id!=want){g.value-=dt*4.5;if(g.value<=0)show()}else if(id&&g.value<1&&(!auto||openT>1.05))g.value=Math.min(1,g.value+dt*growV*(1.25-.75*g.value))
    if(hop){hop.t+=dt/hop.d;const k=cl(hop.t),e=k*k*(3-2*k),px=pos.x,pz=pos.z;pos.lerpVectors(hop.a,hop.b,e);pos.y+=Math.sin(PI*k)*hop.h;vel.set((pos.x-px)/dt,0,(pos.z-pz)/dt);if(k>=1){hop=null;pos.copy(goal);vel.set(0,0,0);H.land?.(spot)}}
    else if(down){const k=1-Math.exp(-dt*18);vel.copy(goal).sub(pos).multiplyScalar(k/dt);pos.addScaledVector(vel,dt)}
    const ax=cl(-vel.x*.13,-.5,.5),az=cl(-vel.z*.13,-.4,.4);lv.x+=((ax-lean.x)*90-lv.x*7)*dt;lv.y+=((az-lean.y)*90-lv.y*7)*dt;lean.x+=lv.x*dt;lean.y+=lv.y*dt;U.uLean.value.copy(lean);pot.position.copy(pos);pot.rotation.z=-lean.x*.16;const n=AT.reduce((a,q,i)=>pos.distanceToSquared(q)<pos.distanceToSquared(AT[a])?i:a,0),lift=Math.max(0,pos.y-AT[n].y),far=Math.hypot(pos.x-AT[n].x,pos.z-AT[n].z);shade.position.set(pos.x,AT[n].y+.004+(n==1?.022:0),pos.z);shade.material.opacity=cl(1-lift*5)*cl(1-far*4)
    const tx=phone?K.x+(AT[spot].x-K.x)*.1:K.x+(AT[spot].x-K.x)*.03,k2=1-Math.exp(-dt*2.2);if(Math.abs(tx-look.x)>.0005&&!down){look.x+=(tx-look.x)*k2;cam();H.moved?.()}}
  const gl=R.getContext(),mark=new T.Mesh(new T.PlaneGeometry(.001,.001),new T.MeshBasicMaterial());mark.position.y=-1;mark.renderOrder=-9;mark.frustumCulled=false;mark.onBeforeRender=()=>gl.flush();S.add(mark)
  const draw=()=>{gl.flush();R.render(S,C)}
  let seen=true;new IntersectionObserver(e=>{seen=e[0].isIntersecting}).observe(cv);setInterval(rm.tell,5000)
  /* everything runs on the clock: a slow machine draws fewer frames of the same few seconds */
  let slow=0,capped=false;function loop(t){if(off)return;requestAnimationFrame(loop);if(document.hidden||!seen){last=0;return}const dt=last?Math.min((t-last)/1000,.6):.016;last=t;for(let r=dt;r>1e-5;r-=.02)step(Math.min(r,.02),t);frames++;draw()
    if(!capped&&frames>40){slow=slow*.95+dt*.05;if(slow>.034){capped=true;R.setPixelRatio(Math.max(.75,R.getPixelRatio()*.7));R.setSize(w,h,false);dust.material.uniforms.px.value*=.7}}}
  size();new ResizeObserver(size).observe(cv)
  if(H.still)open=1;else auto=true
  requestAnimationFrame(loop)
  const L={go(i,q,quick){spot=i;want=q;if(!id)show();goal.copy(AT[i]);if(quick){pos.copy(goal);hop=null;U.uG.value=H.still?1:0;look.x=phone?K.x+(AT[i].x-K.x)*.1:K.x;cam();return}if(!down&&pos.distanceTo(goal)>.004)hop={a:pos.clone(),b:goal.clone(),t:0,d:.62,h:.16+.1*pos.distanceTo(goal)}},
    want(q){want=q;if(!id)show()},hold(b,i){down=b;if(b)hop=null;else L.go(i,want)},drag(cx,cy){point(cx,cy);goal.set(cl(v.x,-1.15,1.5),cl(v.y,.02,1.9),zAt(v.x));if(goal.x<-.4&&goal.y>.7)goal.y=Math.max(goal.y,.94);let b=0,m=1e9;AT.forEach((q,i)=>{const d=Math.hypot(q.x-goal.x,(q.y+.05-goal.y)*.75);if(d<m){m=d;b=i}});return b},
    /* grab point under the finger, and is the finger on the pot or plant? */
    on(cx,cy){const b=cv.getBoundingClientRect(),[x,y]=scr(pos),s=scr(pos.clone().add(V(0,1,0))),u=y-s[1],X=cx-b.left-x,Y=y-(cy-b.top);return Math.abs(X)<u*.3+10&&Y>-u*.12-10&&Y<u*1.02?{dx:X,dy:cy-b.top-y}:null},
    inset(x,y,W,Hh){rect={x,y,w:Math.max(60,W),h:Math.max(60,Hh)};size()},spots:()=>[[-.72,.9,.16],[AT[1].x,.0,.86],[AT[2].x,.0,.98],[AT[3].x+.12,1.17,.36]].map(a=>scr(v.set(...a).clone())),
    get info(){const g=R.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');return{gpu:x&&g.getParameter(x.UNMASKED_RENDERER_WEBGL),dpr:R.getPixelRatio(),frames,opening:auto,g:U.uG.value,id,spot,tri:R.info.render.triangles,calls:R.info.render.calls}},/* for tools/pics.py: one plant close up where it stands */portrait(i,q){auto=false;open=1;spot=i;want=id=q;pl.geometry=plant(q);pl.visible=true;U.uG.value=1;pos.copy(AT[i]);goal.copy(AT[i]);hop=null;lean.set(0,0);step(.0001,9000);off=true;pl.geometry.computeBoundingBox();const t=(pl.geometry.boundingBox.max.y+.226)*SC,H0=Math.max(t+.1,.62);C.clearViewOffset();C.aspect=300/340;C.position.set(pos.x+.25,pos.y+H0*.62,pos.z+H0*2.35);C.lookAt(pos.x,pos.y+H0*.47,pos.z);C.updateProjectionMatrix();R.setPixelRatio(1);R.setSize(600,680,false);draw();return cv.toDataURL('image/png')},
    get raw(){return{R,S,C,U,sun,day,near,bounce,hemi,T,pot,draw,size}}}
  return L}
