/* all made on the spot. Nothing plays until the visitor has touched the page */
let ax,out,on=true,nb
export const wake=()=>{if(!ax){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ax=new A;out=ax.createGain();out.gain.value=on?.7:0;const c=ax.createDynamicsCompressor();out.connect(c).connect(ax.destination);nb=ax.createBuffer(1,ax.sampleRate,ax.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(ax.state=='suspended')ax.resume().catch(()=>{})}
export const mute=v=>{on=!v;if(out)out.gain.setTargetAtTime(on?.7:0,ax.currentTime,.02)}
export const rest=v=>{if(ax)v?ax.suspend():ax.resume().catch(()=>{})}
const ok=()=>on&&ax&&ax.state=='running'
const hit=(f,g,d,q=1.2,at=0,f2=f)=>{const t=ax.currentTime+at,s=ax.createBufferSource(),b=ax.createBiquadFilter(),a=ax.createGain();s.buffer=nb;b.type='bandpass';b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f2,t+d);b.Q.value=q;a.gain.setValueAtTime(1e-4,t);a.gain.exponentialRampToValueAtTime(g,t+Math.min(.02,d*.2));a.gain.exponentialRampToValueAtTime(1e-4,t+d);s.connect(b).connect(a).connect(out);s.start(t,Math.random()*.6,d+.05)}
const tone=(f,g,d,at=0,f2=f)=>{const t=ax.currentTime+at,o=ax.createOscillator(),a=ax.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(1e-4,t+d);o.connect(a).connect(out);o.start(t);o.stop(t+d)}
/* the pot set down on stone, cane, tin or wood */
export const land=(i=2)=>{if(!ok())return;[()=>{hit(900,.5,.05,1);tone(1420,.08,.16);tone(210,.25,.07)},()=>{hit(420,.5,.09,1);for(let k=0;k<4;k++)hit(1700+k*300,.12,.03,3,.02+k*.03)},()=>{tone(176,.35,.4,0,160);tone(431,.16,.28);tone(733,.08,.2);hit(1200,.3,.05)},()=>{tone(150,.4,.1,0,110);hit(600,.4,.06)}][i]()}
/* leaves opening */
export const leaf=()=>{if(!ok())return;for(let k=0;k<7;k++)hit(2600+Math.random()*2600,.05+.04*Math.random(),.1,.8,.06+k*.08+Math.random()*.05)}
/* a little water */
export const pour=()=>{if(!ok())return;hit(1500,.12,.7,.7,0,2600);for(let k=0;k<9;k++){const f=500+Math.random()*700;tone(f,.05,.07,k*.07+Math.random()*.04,f*1.7)}}
