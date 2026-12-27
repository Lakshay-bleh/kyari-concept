import {SPOTS,PLANTS} from './data.js'
import * as snd from './sound.js'
const root=document.documentElement,$=q=>document.querySelector(q),house=$('.room'),talk=$('#talk'),hit=$('#hit'),cv=$('#gl'),pic=$('#pic'),side=$('.side'),marks=$('#spots')
const PIC=import.meta.glob('./pics/*.webp',{eager:true,query:'?url',import:'default'}),img=k=>PIC[`./pics/${k}.webp`]||''
const find=id=>PLANTS.find(p=>p.id==id),dot=s=>/[.!]$/.test(s)?s:s+'.'
let live=null,at=2,rare=null,now=null
/* first plant that suits the spot, and the way you water if you have said */
const fit=(i,r=rare)=>PLANTS.find(p=>p.spot==i&&(r===null||!!p.rare==r))||PLANTS.find(p=>p.spot==i)
marks.innerHTML=SPOTS.map((s,i)=>`<button type="button" data-spot="${i}" aria-pressed="false"><span class="l">${s.name}</span><span class="s" aria-hidden="true">${s.tag}</span></button>`).join('')
$('#all').innerHTML=SPOTS.map((s,i)=>`<div class="lot"><h3>${s.name}</h3><ul>${PLANTS.filter(p=>p.spot==i).map(p=>`<li><a href="${p.href}" target="_blank" rel="noopener"><img src="${img('p-'+p.id)}" alt="" width="300" height="340" loading="lazy"><b>${p.name}</b></a><button type="button" data-id="${p.id}">Try it in the room</button></li>`).join('')}</ul></div>`).join('')

function say(){$('.hint').textContent=live?'Drag it, or tap a place.':'Tap a place.';const p=now,mates=PLANTS.filter(x=>x.spot==at&&x!=p)
  for(const b of marks.children)b.setAttribute('aria-pressed',b.dataset.spot==at)
  for(const b of document.querySelectorAll('[data-rare]'))b.setAttribute('aria-pressed',rare!==null&&+b.dataset.rare==rare)
  if(!live){pic.hidden=false;pic.src=img('r-'+p.id);pic.style.setProperty('--px',[12,45,75,100][at]+'%')}
  talk.innerHTML=`<p class="at">${SPOTS[at].at}</p><h2>${p.name}</h2>
  <a class="shop" href="${p.href}" target="_blank" rel="noopener">See it on kyari.co</a>
  <dl><div><dt>Light</dt><dd>${dot(p.light)}</dd></div><div><dt>Water</dt><dd>${dot(p.water)}</dd></div></dl>
  <p class="mates"><span>Also for this spot:</span> ${mates.map(m=>`<button type="button" data-id="${m.id}">${m.short}</button>`).join(' ')}</p>`}
function put(p,{quick,url=true}={}){const moved=p.spot!=at;at=p.spot;now=p;say();if(url)history.replaceState(null,'','#'+p.id);live?.go(at,p.id,quick);if(!quick){moved||snd.leaf();if(moved&&!live)snd.land()}}

document.addEventListener('click',e=>{const b=e.target.closest('[data-spot],[data-id],[data-rare],#snd');if(!b)return;snd.wake()
  if(b.id=='snd'){const on=b.getAttribute('aria-pressed')!='true';b.setAttribute('aria-pressed',on);b.textContent=on?'Sound on':'Sound off';snd.mute(!on);return}
  if(b.dataset.spot){const i=+b.dataset.spot;if(i!=at)put(fit(i));return}
  if(b.dataset.rare){const r=+b.dataset.rare;rare=rare===r?null:r;const p=rare===null||!!now.rare==rare?now:fit(at);p==now?say():(put(p),snd.pour());return}
  const p=find(b.dataset.id);if(rare!==null&&!!p.rare!=rare)rare=null;put(p)
  if(b.closest('.all')){house.scrollIntoView({behavior:live?'smooth':'auto'});b.blur()}
  if(e.detail===0)$('.shop').focus({preventScroll:true})})
/* arrows walk the pot from the sill to the shelf */
marks.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const i=Math.max(0,Math.min(3,at+d));marks.children[i].focus();if(i!=at){snd.wake();put(fit(i))}})

/* pick the pot up and put it down */
let g=null
const move=e=>{const i=live.drag(e.clientX-g.dx,e.clientY-g.dy);if(i!=at){at=i;now=fit(i);say();live.want(now.id);snd.leaf()}}
hit.addEventListener('pointerdown',e=>{if(e.button||!live)return;const o=live.on(e.clientX,e.clientY);if(!o)return;snd.wake();hit.setPointerCapture(e.pointerId);g={...o,x:e.clientX,y:e.clientY,far:0};hit.classList.add('held')})
hit.addEventListener('pointermove',e=>{if(!live)return;if(!g){if(e.pointerType=='mouse')hit.classList.toggle('over',!!live.on(e.clientX,e.clientY));return}g.far=Math.max(g.far,Math.hypot(e.clientX-g.x,e.clientY-g.y));if(g.far>4){if(!g.up){g.up=true;live.hold(true);house.classList.add('moved')}move(e)}})
const drop=()=>{if(!g)return;const q=g;g=null;hit.classList.remove('held');if(q.up){live.hold(false,at);history.replaceState(null,'','#'+now.id)}}
hit.addEventListener('pointerup',drop);hit.addEventListener('pointercancel',drop)
/* a finger on the pot moves the pot; anywhere else it scrolls the page */
hit.addEventListener('touchstart',e=>{const t=e.touches[0];if(live&&e.touches.length==1&&live.on(t.clientX,t.clientY))e.preventDefault()},{passive:false})
document.addEventListener('visibilitychange',()=>snd.rest(document.hidden))

const tall=()=>getComputedStyle(house).getPropertyValue('--tall').trim()=='1'
function label(){if(!live)return;live.spots().forEach(([x,y],i)=>{const b=marks.children[i];const q=b.offsetWidth/2+4;x=Math.max(q,Math.min(house.clientWidth-q,x));b.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,0)`})}
function inset(){if(!live)return;const w=house.clientWidth,h=house.clientHeight;if(tall())live.inset(2,36,w-4,side.offsetTop-50);else live.inset(w*.015,h*.02,side.offsetLeft-w*.03,h*.96);label()}

const linked=()=>find(decodeURIComponent(location.hash.slice(1))),first=linked(),dead=()=>{live=null;root.classList.remove('live','go');for(const b of marks.children)b.style.transform='';say()}
addEventListener('hashchange',()=>{const p=linked();if(p&&p!=now)put(p,{url:false})})
if(root.classList.contains('live'))live={go(){},want(){},hold(){},inset(){},on:()=>null,spots:()=>[]}
put(first||find('money'),{quick:true,url:false})
if(live)(async()=>{try{const m=await import('./scene.js'),L=await m.start(cv,{land:i=>snd.land(i),dead,moved:label,still:!!first});live=L;inset();L.go(at,now.id,true);new ResizeObserver(inset).observe(house);new ResizeObserver(inset).observe(side);root.classList.add('go')
  /* ?dev lets tools/ look inside */
  if(import.meta.env.DEV||/[?&]dev/.test(location.search))window.__n={live:L,get now(){return now.id},get at(){return at}}
}catch(e){console.info('Showing the plain version:',e.message);dead()}})()
