/* Iskafe SFX v1 - tiny synthesized sound effects (Web Audio, no audio files).
   Hover = soft tick, click = tap, stickers/props = pop, ribbon cut = snip + chime, presenter card = ding,
   logo spotlight = whoosh, dialogue = blip, jeepney = honk.  Press M (or the little speaker button) to mute.
   SFX.play('name') is available to any script. */
(()=>{
'use strict';
const KEY='iskafe:sfx',framed=window.self!==window.top;
let on=true;try{on=localStorage.getItem(KEY)!=='off'}catch(e){}
let ctx=null,master=null,noiseBuf=null;
function ac(){
 if(ctx)return ctx;
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
 ctx=new C();master=ctx.createGain();master.gain.value=.5;master.connect(ctx.destination);
 noiseBuf=ctx.createBuffer(1,ctx.sampleRate*.6,ctx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 return ctx}
/* one oscillator note with a quick envelope */
function tone(f,dur,{type='sine',vol=.2,to=0,at=0}={}){
 const c=ac();if(!c)return;const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();
 o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
 g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.02)}
/* filtered noise burst (whoosh / snip / page) */
function noise(dur,{type='bandpass',f=1000,to=0,q=1,vol=.2,at=0}={}){
 const c=ac();if(!c)return;const t=c.currentTime+at,s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();
 s.buffer=noiseBuf;fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f,t);if(to)fl.frequency.exponentialRampToValueAtTime(to,t+dur);
 g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+dur*.25);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 s.connect(fl);fl.connect(g);g.connect(master);s.start(t);s.stop(t+dur+.02)}
const S={
 hover:()=>tone(1350,.03,{vol:.05}),
 click:()=>{tone(540,.06,{type:'square',vol:.07,to:380});tone(1100,.03,{vol:.04})},
 pop:()=>tone(320,.11,{vol:.2,to:760}),
 back:()=>tone(520,.1,{vol:.15,to:300}),
 chime:()=>{tone(880,.5,{vol:.14});tone(1320,.6,{vol:.1,at:.07});tone(1760,.5,{vol:.06,at:.14})},
 ding:()=>{tone(988,.35,{vol:.13});tone(1480,.45,{vol:.08,at:.06})},
 whoosh:()=>noise(.4,{f:350,to:2400,q:.8,vol:.22}),
 whooshOut:()=>noise(.35,{f:2200,to:300,q:.8,vol:.18}),
 snip:()=>{noise(.07,{type:'highpass',f:3500,vol:.25});noise(.07,{type:'highpass',f:4200,vol:.22,at:.11})},
 page:()=>noise(.22,{type:'lowpass',f:2600,to:700,vol:.2}),
 blip:()=>tone(520+Math.random()*180,.05,{type:'triangle',vol:.07}),
 honk:()=>{[0,.2].forEach(a=>{tone(330,.16,{type:'square',vol:.09,at:a});tone(415,.16,{type:'square',vol:.07,at:a})})},
 rev:()=>{tone(90,1.1,{type:'sawtooth',vol:.12,to:340});noise(1.1,{f:300,to:1800,q:.6,vol:.12})},
 success:()=>{[523,659,784].forEach((f,i)=>tone(f,.28,{vol:.12,at:i*.09}))}
};
let lastHover=0;
function play(n){if(!on||!S[n])return;const c=ac();if(!c)return;if(c.state==='suspended')c.resume();
 if(n==='hover'){const now=performance.now();if(now-lastHover<70)return;lastHover=now}
 try{S[n]()}catch(e){}}
window.SFX={play,get on(){return on},toggle(){on=!on;try{localStorage.setItem(KEY,on?'on':'off')}catch(e){}paint();if(on)play('pop')}};

/* ---- automatic wiring by event delegation ---- */
const HOVER='a,button,[role=button],.btn,.chip,.mem,.card,.it,.pk,.stk,.dot,.art,.emo,.logo,.basket,.lf,.mstar,.topic-card,.bean,[data-product]';
const PROPS='.art,.l,.emo,.stk,.pk,.bean,.mstar';
let overEl=null,down=false;
document.addEventListener('pointerdown',e=>{down=true;if(on){ac();if(ctx&&ctx.state==='suspended')ctx.resume()}
 if(e.target.closest&&e.target.closest('.bean'))play('pop')},true);
addEventListener('pointerup',()=>{down=false},true);
document.addEventListener('pointerover',e=>{
 if(down||e.pointerType==='touch')return;
 const t=e.target.closest&&e.target.closest(HOVER);if(!t||t===overEl)return;overEl=t;
 if(t.closest('#sfxBtn'))return;play('hover')},true);
document.addEventListener('pointerout',e=>{if(!e.relatedTarget||!overEl||!overEl.contains(e.relatedTarget))overEl=null},true);
document.addEventListener('click',e=>{
 const el=e.target.closest&&e.target.closest('*');if(!el)return;
 if(el.closest('#sfxBtn')||el.closest('.logo')||el.closest('#lgSpot'))return;   /* those have their own sounds */
 if(el.closest('.bean'))return;
 if(el.closest('.ls-x,.eom-x,[aria-label=Close],.dlg-x'))return play('back');
 if(el.closest('#driveBtn,#topicAccelerate'))return play('rev');
 if(el.closest('#nextTopic,#prevTopic'))return play('whoosh');
 if(el.closest('#pv,#nx,.dot,[data-go]'))return play('page');
 if(el.closest('.mstar'))return play('success');
 if(el.closest(PROPS))return play('pop');
 if(el.closest('button,a,[role=button],.btn,.chip,.card,.it,[data-product],.topic-card,.mem'))return play('click')},true);
/* jeepney */
document.addEventListener('dblclick',e=>{if(e.target.closest&&e.target.closest('#jp'))play('honk')},true);
/* ribbon cut / scene phases (homepage hero) */
function watchHero(){
 const hs=document.querySelector('.hs');if(!hs)return false;
 new MutationObserver(()=>{const p=hs.dataset.ph;if(p==='open'){play('snip');setTimeout(()=>play('chime'),260)}else if(p==='shut'){}}).observe(hs,{attributes:true,attributeFilter:['data-ph']});return true}
if(!watchHero())addEventListener('DOMContentLoaded',watchHero);
/* the cashier's minimized dialogue box and café lines */
new MutationObserver(m=>{for(const r of m)for(const n of r.addedNodes){if(n.nodeType===1&&(n.matches('.dlg,.fp-dlg,.crewmsg')||n.querySelector&&n.querySelector('.dlg')))play('blip')}}).observe(document.documentElement,{childList:true,subtree:true});
/* M toggles */
addEventListener('keydown',e=>{if((e.key==='m'||e.key==='M')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||''))window.SFX.toggle()});

/* ---- tiny mute button (not inside the cashier frame) ---- */
let btn=null;
function paint(){if(!btn)return;btn.textContent=on?'\u{1F50A}':'\u{1F507}';btn.setAttribute('aria-pressed',String(!on));btn.title=on?'Sound on (M to mute)':'Sound off (M to unmute)'}
if(!framed){
 const mk=()=>{btn=document.createElement('button');btn.id='sfxBtn';btn.type='button';btn.setAttribute('aria-label','Toggle sound effects');
  btn.style.cssText='position:fixed;left:10px;bottom:104px;z-index:2147483100;width:38px;height:38px;border-radius:50%;border:2px solid #ffe3a0;background:#561012d9;color:#fff4dc;font-size:1.05rem;line-height:1;cursor:pointer;opacity:.75;transition:opacity .2s,transform .2s;padding:0;display:grid;place-items:center';
  btn.onmouseenter=()=>{btn.style.opacity=1;btn.style.transform='scale(1.1)'};btn.onmouseleave=()=>{btn.style.opacity=.75;btn.style.transform=''};
  btn.onclick=()=>window.SFX.toggle();document.body.appendChild(btn);paint()};
 document.body?mk():addEventListener('DOMContentLoaded',mk)}
})();
