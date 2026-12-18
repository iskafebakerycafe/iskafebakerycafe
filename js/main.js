const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],peso=n=>'₱'+n.toLocaleString();
const byId=Object.fromEntries(MENU.map(p=>[p.id,p]));
const setLine=s=>s.items.map(i=>byId[i].name+(byId[i].cat=='drink'?' (Munti)':'')).join(' + ');
const setCard=(s,btn)=>`<article class="card set"><span class="tag">Recommended</span><h3>${s.name}</h3><p class="sl">${setLine(s)}</p><p>${s.desc}</p><p class="big">${peso(s.price)}</p>${btn||`<a class="btn" href="order.html?set=${s.id}">Build this set</a>`}</article>`;
const card=p=>`<article class="card">${art(p)}<h3>${p.name}</h3>${p.en?`<em>${p.en}</em>`:''}<p>${p.desc}</p><div class="prices">${p.v.map(v=>`<span><b>${peso(v[1])}</b> ${v[0]}</span>`).join('')}</div><a class="more" href="order.html?add=${p.id}">Add to my Iscombo →</a></article>`;
const page=document.body.dataset.page;
document.body.insertAdjacentHTML('afterbegin',`<header><img class="orn" src="img/orn.png" alt=""><img class="orn r" src="img/orn.png" alt=""><a class="logo" href="index.html" aria-label="Iskafe home"><span class="lg"><span class="lgfl"><span class="lgcoin">${Array.from({length:9},(_,i)=>`<i class="lgsl" style="--z:${(i-4)*1.5}px;--c:${i%2?'#c98f2a':'#f0c15a'}"></i>`).join('')}<span class="lgfc lgff"><img src="img/logo.jpg" alt="Iskafe"><i class="lggl"></i></span><span class="lgfc lgfb"><img src="img/logo.jpg" alt=""><i class="lggl"></i></span></span></span><span class="lgshd"></span></span><span class="bub" aria-hidden="true"></span></a><nav>${[['index','Home'],['about','Sino Ba Kame?'],['menu','Menu'],['order','Order'],['faq','FAQ']].map(([h,t])=>`<a href="${h}.html"${h==page?' class="cur"':''}><span>${t}</span></a>`).join('')}</nav></header>`);
const slides=$$('.slide');let cur=0;
function goSlide(i){cur=Math.max(0,Math.min(slides.length-1,i));slides.forEach((s,k)=>s.classList.toggle('on',k==cur));$$('.dot').forEach((d,k)=>d.classList.toggle('on',k==cur));scrollTo({top:0});history.replaceState(null,'','#'+(cur+1))}
if(slides.length){
 document.body.insertAdjacentHTML('beforeend',`<div class="pager${slides.length<2?' solo':''}"><button id="pv" aria-label="Previous slide">‹</button>${slides.map((s,k)=>`<button class="dot" data-i="${k}"><b>${k+1}</b><span>${s.dataset.title}</span></button>`).join('')}<button id="nx" aria-label="Next slide">›</button></div>`);
 $('#pv').onclick=()=>goSlide(cur-1);$('#nx').onclick=()=>goSlide(cur+1);
 $$('.dot').forEach(d=>d.onclick=()=>goSlide(+d.dataset.i));
 $$('[data-go]').forEach(a=>a.onclick=e=>{e.preventDefault();goSlide(+a.dataset.go)});
 addEventListener('keydown',e=>{if(slides.length<2||/INPUT|SELECT/.test(e.target.tagName))return;if(e.key=='ArrowRight')goSlide(cur+1);if(e.key=='ArrowLeft')goSlide(cur-1)});
 let x0,y0;addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
 addEventListener('touchend',e=>{if(slides.length<2)return
const d=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(Math.abs(d)>80&&Math.abs(d)>Math.abs(dy)*1.5&&!e.target.closest('.basket,.chips,.tw,.eom,.pt,.rt,.bean'))goSlide(cur+(d<0?1:-1))});
 goSlide((parseInt(location.hash.slice(1))||1)-1);
}
if($('#pastries')){
 $('#pastries').innerHTML=MENU.filter(p=>p.cat=='pastry').map(card).join('');
 $('#desserts').innerHTML=MENU.filter(p=>p.cat=='dessert').map(card).join('');
 $('#sets').innerHTML=SETS.map(s=>setCard(s)).join('');
 const dr=MENU.filter(p=>p.cat=='drink'),show=t=>{$('#dt').innerHTML=dr.map(d=>`<tr><th>${art(d,'sm')} ${d.name}<small>${d.desc}</small></th>${[0,1,2].map(k=>`<td>${peso(d.v[t*3+k][1])}</td>`).join('')}</tr>`).join('');$$('[data-t]').forEach(b=>b.classList.toggle('on',+b.dataset.t==t))};
 $$('[data-t]').forEach(b=>b.onclick=()=>show(+b.dataset.t));show(0);
}

$$('[data-carousel]').forEach(c=>{const im=$('img',c),src=c.dataset.carousel.split(',');let i=0;$$('button',c).forEach((b,k)=>b.onclick=()=>{i=(i+(k?1:src.length-1))%src.length;im.src=src[i]})});

{const lg=$('.logo'),bub=$('.bub'),say=['delight in every bite!','embrace in every sip!'];
 let k=0;const talk=()=>{const t=say[k=(k+1)%2];bub.style.setProperty('--n',t.length);bub.innerHTML=[...t].map((c,i)=>`<i style="--i:${i}">${c==' '?'&nbsp;':c}</i>`).join('')};/* always on: the two lines alternate by themselves (hover/focus also flips to the next one) */
 lg.onmouseenter=lg.onfocus=talk;talk();setInterval(()=>{if(!document.hidden)talk()},4200)}
slides.forEach(s=>{for(let i=0;i<4;i++){const b=document.createElement('img');b.src='img/bean'+(1+i%2)+'.png';b.className='bean';b.alt='';const q=()=>((Math.random()<.5?-1:1)*(6+Math.random()*12)).toFixed(1);b.style.cssText=`left:${Math.random()*94}%;top:${Math.random()*90}%;width:${26+Math.random()*26}px;--d:${20+Math.random()*16}s;--r:${Math.random()*360}deg;--x1:${q()}vw;--y1:${q()}vh;--x2:${q()}vw;--y2:${q()}vh;--x3:${q()}vw;--y3:${q()}vh;animation-delay:-${Math.random()*20}s`;s.prepend(b)}});
document.addEventListener('click',e=>{const t=e.target.closest('.art,.l,.emo,.stk,.pk');if(!t)return;if(t.matches('.fr,.cur,.lf,.ttl')){window.toggleWin&&toggleWin();return}t.classList.remove('pop');void t.offsetWidth;t.classList.add('pop');setTimeout(()=>t.classList.remove('pop'),520)});

{let dr=null;document.addEventListener('pointerdown',e=>{const b=e.target.closest('.bean');if(!b)return;e.preventDefault();b.style.animation='none';b.classList.add('grab');const r=b.getBoundingClientRect();dr={b,s:b.parentElement,dx:e.clientX-r.left,dy:e.clientY-r.top}});
 document.addEventListener('pointermove',e=>{if(!dr)return;const r=dr.s.getBoundingClientRect();dr.b.style.left=(e.clientX-r.left-dr.dx)+'px';dr.b.style.top=(e.clientY-r.top-dr.dy)+'px'});
 const end=()=>{if(dr){dr.b.style.animation='';dr.b.classList.remove('grab');dr=null}};addEventListener('pointerup',end);addEventListener('pointercancel',end)}


document.addEventListener('click',e=>{const p=e.target.closest('.pk');if(!p)return;const r=p.getBoundingClientRect();for(let i=0;i<8;i++){const s=document.createElement('span'),a=i/8*6.283;s.className='spk';s.textContent='✦';s.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;--dx:${Math.cos(a)*64}px;--dy:${Math.sin(a)*64}px`;document.body.append(s);setTimeout(()=>s.remove(),720)}});
$$('.bunt').forEach(b=>{const cols=['#a22227','#e8a317','#5f9d3a','#e8742b','#f3d36b'];let x='<svg viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M0 8Q50 68 100 8" fill="none" stroke="#6b4217" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>';for(let i=0;i<7;i++){const t=(i+.5)/7,y=8+120*t*(1-t);x+=`<i class="fg" style="left:${t*100}%;top:${y}px;--c:${cols[i%5]};animation-delay:${-i*.45}s"></i>`}b.innerHTML=x});
{const bm=$('.beam');if(bm)for(let i=0;i<40;i++){const l=document.createElement('i');l.style.cssText=`left:${(i+.5)*2.5}%;animation-delay:${(i%7)*-.35}s`;bm.append(l)}}

/* ===== Home window: wind-up -> knock x3 -> "Tao po!" -> open ===== */
{const hs=$('.hs');if(hs){
 const tao=$('.tao',hs),R=Math.random,wait=ms=>new Promise(r=>setTimeout(r,ms)),ph=p=>hs.dataset.ph=p;
 tao.innerHTML=[...'Tao po!'].map((c,i)=>`<i style="--i:${i}">${c==' '?'&nbsp;':c}</i>`).join('');
 const fit=()=>{hs.style.perspective=Math.max(600,hs.offsetWidth*1.15)+'px'};fit();addEventListener('resize',fit);
 const fx=(cls,x,y,txt='',css='')=>{const e=document.createElement('i');e.className='fx '+cls;e.style.cssText=`left:${x}%;top:${y}%;${css}`;e.textContent=txt;hs.append(e);setTimeout(()=>e.remove(),1600)};
 const kick=()=>{hs.classList.remove('kick');void hs.offsetWidth;hs.classList.add('kick')};
 const burst=()=>{const cols=['#ffd54f','#fff1c9','#ff9a3c','#ffb7a0'];for(let i=0;i<22;i++){const a=R()*6.283,d=14+R()*26;fx('kn-spark',50,44,i%3?'✦':'✿',`--dx:${Math.cos(a)*d}cqw;--dy:${Math.sin(a)*d*.75-4}cqw;--rr:${(R()-.5)*240}deg;--c:${cols[i%4]};animation-delay:${R()*.15}s`)}};
 let busy=false;
 async function knockOpen(){
  busy=true;fit();ph('shut');await wait(450);
  ph('windup');for(let i=0;i<12;i++){const a=i/12*6.283,r=15+R()*7;fx('kn-conv',50,45,'✦',`--sx:${Math.cos(a)*r}cqw;--sy:${Math.sin(a)*r*.7}cqw;animation-delay:${R()*.2}s`)}
  await wait(800);
  ph('knock');[[110,50,45,44,31,'TOK!'],[420,52,50,58,55,'TOK!'],[730,48,42,49,22,'TOK!!']].forEach(([t,rx,ry,tx,ty,s])=>setTimeout(()=>{kick();fx('kn-ring',rx,ry);fx('kn-tok',tx,ty,s)},t));
  await wait(1100);
  ph('say');await wait(1500);
  ph('open');setTimeout(burst,650);await wait(2350);
  ph('done');busy=false}
 async function shut(){busy=true;fit();ph('closing');setTimeout(kick,780);await wait(1330);ph('shut');busy=false}
 window.toggleWin=()=>{if(window.__rb&&!window.__rb.cut&&hs.dataset.ph!='done'){window.__rb.nudge();return}if(!busy)hs.dataset.ph=='done'?shut():knockOpen()};
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const start=()=>{if(reduce||!hs.offsetParent)ph('done');else if(window.__rb&&!window.__rb.cut)ph('shut');else knockOpen()};
 document.readyState=='complete'?start():Promise.race([new Promise(r=>addEventListener('load',r)),wait(2500)]).then(start);
}}

/* ===== Nav: fluid, cursor-aware hover ===== */
{const nv=$('header nav');if(nv){const fine=matchMedia('(hover:hover)').matches;
 $$('a',nv).forEach(a=>{
  a.addEventListener('pointermove',e=>{const r=a.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
   a.style.setProperty('--mx',(x*100).toFixed(1)+'%');a.style.setProperty('--my',(y*100).toFixed(1)+'%');
   a.style.setProperty('--tx',((x-.5)*10).toFixed(1)+'px');a.style.setProperty('--ty',((y-.5)*6).toFixed(1)+'px')});
  a.addEventListener('pointerleave',()=>{a.style.setProperty('--tx','0px');a.style.setProperty('--ty','0px')});
 })}}

/* ===== Come by: crew cards ===== */
$$('.mem').forEach(m=>{
 m.addEventListener('pointermove',e=>{const r=m.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  m.style.setProperty('--mx',(x*100)+'%');m.style.setProperty('--my',(y*100)+'%');
  m.style.setProperty('--rx',((.5-y)*9).toFixed(2)+'deg');m.style.setProperty('--ry',((x-.5)*11).toFixed(2)+'deg')});
 m.addEventListener('pointerleave',()=>{m.style.setProperty('--rx','0deg');m.style.setProperty('--ry','0deg')});
 m.addEventListener('click',e=>{if(e.pointerType=='touch'||!matchMedia('(hover:hover)').matches){const was=m.classList.contains('open');$$('.mem.open').forEach(o=>o.classList.remove('open'));m.classList.toggle('open',!was)}});
});

/* ===== 3D logo coin: tilt on hover, flip on click ===== */
{const lg=$('.logo'),coin=$('.lgcoin');if(lg&&coin){
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 lg.addEventListener('pointermove',e=>{const r=lg.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  coin.style.setProperty('--rx',((.5-y)*46).toFixed(1)+'deg');coin.style.setProperty('--ry',((x-.5)*56).toFixed(1)+'deg');
  coin.style.setProperty('--gx',(x*100).toFixed(0)+'%');coin.style.setProperty('--gy',(y*100).toFixed(0)+'%')});
 lg.addEventListener('pointerenter',()=>lg.classList.add('hov'));
 lg.addEventListener('pointerleave',()=>{lg.classList.remove('hov');coin.style.setProperty('--rx','0deg');coin.style.setProperty('--ry','0deg')});
 let spinning=false;
 lg.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return;e.preventDefault();
  if(spinning)return;spinning=true;window.SFX&&SFX.play('chime');
  coin.classList.remove('spin');void coin.offsetWidth;coin.classList.add('spin');
  if(!reduce){const r=lg.getBoundingClientRect();setTimeout(()=>{for(let i=0;i<14;i++){const s=document.createElement('span'),a=i/14*6.283+Math.random()*.3,d=54+Math.random()*34;s.className='spk';s.textContent=i%3?'✦':'✿';s.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d}px`;document.body.append(s);setTimeout(()=>s.remove(),720)}},620)}
  /* V24: the logo no longer goes to the homepage. It flies to the centre of the screen for Lulon to explain. */
  setTimeout(()=>{coin.classList.remove('spin');spinning=false;openLogoSpot(e.clientX,e.clientY)},reduce?50:520)});
}}

/* ===== Logo spotlight (V24): centred, interactive, surroundings blurred from where the logo was clicked ===== */
function openLogoSpot(cx,cy){
 if(document.getElementById('lgSpot'))return;
 const lg=$('.logo'),src=$('.lgfc img',lg)?.src||'img/logo.jpg',reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const r=lg.getBoundingClientRect(),ox=r.left+r.width/2,oy=r.top+r.height/2;
 const PARTS=[
  ['The star','Made for Iskolars','50% 38%',1.0],
  ['Drink','Comforting cups','33% 52%',2.1],
  ['Pastries','Warm, familiar bakes','66% 56%',2.1],
  ['Baybayin','Our Filipino roots','50% 87%',2.3]];
 const el=document.createElement('div');el.id='lgSpot';el.dataset.whoSec='logo';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','About the Iskafe logo');
 el.style.setProperty('--ox',cx+'px');el.style.setProperty('--oy',cy+'px');
 el.innerHTML=`<div class="ls-bg"></div><div class="ls-in"><div class="ls-stage"><div class="ls-coin" tabindex="0" aria-label="Logo. Move to tilt, click to spin."><div class="ls-face"><img src="${src}" alt="Iskafe logo"><i class="ls-gl"></i></div></div></div>
 <div class="ls-card"><span class="ls-who">Presenter · Lulon</span><h2>The Iskafe logo</h2><p class="ls-txt">A warm brown star holding an iced drink and a plate of pastries, with Iskafe written in Baybayin underneath. Tap a part to look closer.</p><div class="ls-chips">${PARTS.map((p,i)=>`<button type="button" data-i="${i}">${p[0]}</button>`).join('')}</div><p class="ls-sub" aria-live="polite"></p></div>
 <button class="ls-x" type="button" aria-label="Close">&times;</button></div>`;
 window.SFX&&SFX.play('whoosh'); document.body.append(el);document.body.classList.add('lg-spot-on');lg.style.visibility='hidden';
 const coin=$('.ls-coin',el),face=$('.ls-face',el),img=$('img',el),sub=$('.ls-sub',el),stage=$('.ls-stage',el);
 /* fly in: FLIP from the header logo to the centre */
 requestAnimationFrame(()=>{const b=coin.getBoundingClientRect(),k=r.width/b.width,dx=ox-(b.left+b.width/2),dy=oy-(b.top+b.height/2);
  coin.style.transition='none';coin.style.transform=`translate(${dx}px,${dy}px) scale(${k})`;void coin.offsetWidth;
  coin.style.transition=reduce?'none':'transform .75s cubic-bezier(.2,1.25,.35,1)';coin.style.transform='';el.classList.add('on')});
 /* tilt + glint follow the pointer */
 let ry=0,rx=0,tx=0,ty=0,raf=0,zoom=null;
 const apply=()=>{raf=0;rx+=(tx-rx)*.2;ry+=(ty-ry)*.2;face.style.transform=`rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;if(Math.abs(tx-rx)>.1||Math.abs(ty-ry)>.1)raf=requestAnimationFrame(apply)};
 stage.addEventListener('pointermove',e=>{const b=coin.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
  tx=(.5-y)*26;ty=(x-.5)*34;face.style.setProperty('--gx',(x*100)+'%');face.style.setProperty('--gy',(y*100)+'%');if(!raf)raf=requestAnimationFrame(apply)});
 stage.addEventListener('pointerleave',()=>{tx=ty=0;if(!raf)raf=requestAnimationFrame(apply)});
 /* click the coin: spin */
 coin.addEventListener('click',()=>{window.SFX&&SFX.play('chime');face.classList.remove('spin');void face.offsetWidth;face.classList.add('spin')});
 /* chips: zoom into that part of the logo */
 const look=i=>{const p=PARTS[i];$$('.ls-chips button',el).forEach((b,k)=>b.classList.toggle('on',k==i&&zoom!==i));
  if(zoom===i){zoom=null;img.style.transformOrigin='50% 50%';img.style.transform='';sub.textContent='';return}
  zoom=i;img.style.transformOrigin=p[2];img.style.transform=`scale(${p[3]})`;sub.textContent=p[1]};
 $$('.ls-chips button',el).forEach(b=>b.onclick=()=>look(+b.dataset.i));
 /* close: click the blur, the X or Esc; the coin flies back */
 let closing=false;
 const close=()=>{if(closing)return;closing=true;window.SFX&&SFX.play('whooshOut');document.removeEventListener('keydown',key,true);
  const lr=lg.getBoundingClientRect(),b=coin.getBoundingClientRect(),k=lr.width/b.width,dx=lr.left+lr.width/2-(b.left+b.width/2),dy=lr.top+lr.height/2-(b.top+b.height/2);
  el.classList.remove('on');el.classList.add('out');coin.style.transition=reduce?'none':'transform .5s cubic-bezier(.5,0,.8,.4)';coin.style.transform=`translate(${dx}px,${dy}px) scale(${k})`;
  setTimeout(()=>{lg.style.visibility='';el.remove();document.body.classList.remove('lg-spot-on')},reduce?30:520)};
 const key=e=>{if(e.key=='Escape'){e.stopPropagation();close()}};document.addEventListener('keydown',key,true);
 $('.ls-bg',el).onclick=close;$('.ls-x',el).onclick=close;$('.ls-in',el).addEventListener('click',e=>{if(e.target===e.currentTarget)close()});
 $('.ls-x',el).focus({preventScroll:true});
}

/* ===== Baybayin heading: fit to its box ===== */
{const b=$('.bay');if(b){const fit=()=>{const w=$('.bwrap',b);if(!w)return;b.style.setProperty('--fit',1);const max=b.clientWidth*.94,cur=w.offsetWidth;if(cur>max)b.style.setProperty('--fit',(max/cur).toFixed(3))};
 fit();(document.fonts?document.fonts.ready:Promise.resolve()).then(fit);addEventListener('resize',fit);addEventListener('load',fit)}}

/* ===== Employee of the Month reveal ===== */
{const eom=$('#eom'),star=$('.mstar');if(eom&&star){
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,conf=$('.eom-conf',eom);let last=null,t1;
 const open=()=>{last=document.activeElement;clearTimeout(t1);eom.classList.remove('out');eom.hidden=false;conf.innerHTML='';void eom.offsetWidth;eom.classList.add('show');
  if(!reduce)t1=setTimeout(()=>{const cols=['#e8a317','#a22227','#5f9d3a','#ffd54f','#e8742b','#fff1c9'];
   for(let i=0;i<70;i++){const c=document.createElement('i');c.style.cssText=`left:${Math.random()*100}%;--c:${cols[i%6]};--d:${2.6+Math.random()*2.4}s;--w:${(Math.random()-.5)*120}px;--r:${Math.random()*720}deg;animation-delay:${Math.random()*.9}s;width:${6+Math.random()*7}px;height:${9+Math.random()*9}px;border-radius:${i%3?'2px':'50%'}`;conf.append(c)}},1450);
  setTimeout(()=>$('.eom-x',eom).focus(),60)};
 const close=()=>{if(eom.hidden)return;eom.classList.add('out');setTimeout(()=>{eom.hidden=true;eom.classList.remove('show','out');conf.innerHTML='';last&&last.focus&&last.focus()},380)};
 star.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();open()});
 star.addEventListener('keydown',e=>e.stopPropagation());
 $('.eom-x',eom).onclick=close;$('.eom-bg',eom).onclick=close;
 addEventListener('keydown',e=>{if(e.key=='Escape')close()},true);
}}


/* ===== Grand-opening ribbon: drag the scissors across it (once per tab session) =====
   Layers (back → front):  scene (.hs) · ribbon world (.rbw: poles, satin ribbon, bows) · Welcome text + buttons (.hcta)
                           · bunting · scissors / sparks / hint (.rb)
   The ribbon is a flat satin band: a variable-width strip that gently twists, shaded by how each
   piece of it faces the light. No gloss, no glint. It breathes: sag, ripple, bows and tails move together. */
{const hero=$('.slide.hero'),rb=hero&&$('.rb',hero),hs=hero&&$('.hs',hero);
if(rb&&hs){
 const KEY='iskafe:ribbon',reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(hover:hover)').matches;
 const SC={w:560,h:944,px:280,py:408,tip:387},CL=8.4,WO=12,SLICES=3,ZT=1.1,R=Math.random,PI=Math.PI,TAU=PI*2;
 const ls={get(){try{return sessionStorage.getItem(KEY)==='cut'}catch(e){return false}},set(){try{sessionStorage.setItem(KEY,'cut')}catch(e){}}};
 let cut=ls.get()||reduce,G=null,busy=false,raf=0,last=0,drag=null,sc=null,tilt=null,shd=null,mode='idle',hover=false,nextSnip=3,snipUntil=0,anim=null,halves=[],bows=[],cutT=.5,ac=null,hintT=0,curT=0,fc=0,lastPaint=0;
 const S={x:0,y:0,rot:0,sc:1,rx:-10,ry:0,lift:6,bt:-.2,bv:0,op:1},T={x:0,y:0,rot:0,sc:1,rx:-10,ry:0,lift:6,bt:-.2},tw={};
 /* K = living state of the ribbon: breathing, intro settle, bend away from the scissors */
 const K={t0:0,sag:1,b:0,dA:0,dX:0,dW:60};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,lp=(a,b,t)=>({x:lerp(a.x,b.x,t),y:lerp(a.y,b.y,t)}),sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
 const ez={out:x=>1-Math.pow(1-x,3),in:x=>x*x*x,io:x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,back:x=>1+2.70158*Math.pow(x-1,3)+1.70158*Math.pow(x-1,2)};
 const wait=ms=>new Promise(r=>setTimeout(r,ms)),mk=(c,p,tag='div')=>{const e=document.createElement(tag);e.className=c;p&&p.append(e);return e};
 const el0=(tag,c,p)=>{const e=document.createElement(tag);e.className=c;p&&p.append(e);return e};


 /* The ribbon world lives INSIDE the scene (.hs), in the same stacking context as the props:
    window / shutters (z 1-4)  <  ribbon + poles (z 5)  <  baskets, croissant, lanterns, pastries (z 6)
    so the bows and tails tuck BEHIND the front props instead of floating over them. It is a single <canvas>
    (one cheap 2D redraw per frame) instead of hundreds of animated SVG paths. */
 const rbw=mk('rbw'),far=mk('rbd');rbw.setAttribute('aria-hidden','true');far.setAttribute('aria-hidden','true');
 const cta=$('.hcta',hero);hero.insertBefore(far,cta);
 const sill=$('.sill',hs);hs.insertBefore(rbw,sill||null);
 const cv=el0('canvas','rb-cv',rbw),ctx=cv.getContext('2d',{alpha:true}),poleLayer=document.createElement('canvas');let DPR=1;
 rb.innerHTML='<div class="rb-fx" aria-hidden="true"></div><div class="rb-hint" role="status"></div>';
 const fxl=$('.rb-fx',rb),hint=$('.rb-hint',rb);

 /* ---------- ambient dust floating in the light (pure CSS motion) ---------- */
 if(!reduce){
  const motes=(parent,n,o)=>{for(let i=0;i<n;i++){const m=mk('rbm',parent,'i'),s=o.s0+R()*(o.s1-o.s0);
   m.style.cssText=`left:${(R()*100).toFixed(1)}%;top:${(8+R()*78).toFixed(1)}%;width:${s.toFixed(1)}px;height:${s.toFixed(1)}px;--o:${(o.o0+R()*(o.o1-o.o0)).toFixed(2)};--dx:${((R()-.35)*70).toFixed(0)}px;--dy:${(-30-R()*90).toFixed(0)}px;--t:${(14+R()*16).toFixed(1)}s;--tw:${(2.4+R()*3).toFixed(1)}s;animation-delay:${(-R()*28).toFixed(1)}s,${(-R()*5).toFixed(1)}s${o.blur?';filter:blur('+o.blur+'px)':''}`}};
  motes(far,7,{s0:2,s1:4.6,o0:.35,o1:.85});
  const near=mk('rbd n',rb);near.setAttribute('aria-hidden','true');motes(near,2,{s0:14,s1:30,o0:.12,o1:.24});
 }

 const ribbonY=(x,withDent=true)=>yAt(x,curT,withDent);
 function yAt(x,t,withDent=true){const u=(x-G.xL)/(G.xR-G.xL),b=4*u*(1-u);
  const fl=reduce?0:(1.1+.5*Math.sin(t*.45))*Math.sin(PI*u)*Math.sin(TAU*(1.5*u-t/3.8));
  return G.y0+b*G.sag*K.sag+fl+(withDent?K.dA*Math.exp(-Math.pow((x-K.dX)/K.dW,2)):0)}

 /* ---------- sound (tiny, synthesized, only after a user gesture) ---------- */
 const audio=()=>{if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(ac&&ac.state=='suspended')ac.resume();return ac};
 const tone=(a,f,t,d,g,type='sine')=>{const o=a.createOscillator(),v=a.createGain();o.type=type;o.frequency.value=f;v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v).connect(a.destination);o.start(t);o.stop(t+d+.02)};
 function sfx(k){const a=audio();if(!a||reduce)return;const t=a.currentTime;
  if(k=='snip'){const n=a.sampleRate*.09|0,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(R()*2-1)*Math.pow(1-i/n,2);
   const s=a.createBufferSource(),f=a.createBiquadFilter(),v=a.createGain();s.buffer=b;f.type='highpass';f.frequency.value=3200;v.gain.value=.22;s.connect(f).connect(v).connect(a.destination);s.start(t);
   tone(a,2350,t,.28,.05);tone(a,3480,t,.2,.035)}
  if(k=='tada')[523,659,784,1047,1319].forEach((f,i)=>tone(a,f,t+.07*i,.5,.05,'triangle'))}

 /* ---------- geometry ---------- */
 function layout(){
  const r=hero.getBoundingClientRect();if(r.width<80||r.height<120)return false;
  const h=hs.getBoundingClientRect(),fl=$('.fl',hero).getBoundingClientRect(),fr=$('.fr',hs).getBoundingClientRect();
  const W=r.width,H=r.height,w=clamp(h.height*.085,30,58),sw=clamp(h.height*.024,8,13),sb=sw/24,band=clamp(sw*1.3,11,17),lace=parseFloat(getComputedStyle(document.body,'::before').width)||0;
  const bk=W<640?.56:1,reach=6.9*band*bk+10,xL=lace+reach+6,xR=W-xL;
  const y0=h.top-r.top+h.height*.505,sag=Math.min(46,W*.034);
  let blade=clamp(w*2.2,72,150),s=blade/SC.tip;
  G={W,H,w,sw,sb,band,bk,xL,xR,y0,sag,s,blade,R:w*.8,cutM:60*sb+14,base:Math.min(H-12,fl.top-r.top+fl.height*.42),top:y0-150*sb,
     winL:fr.left-r.left,winR:fr.right-r.left,winT:fr.top-r.top,winB:fr.bottom-r.top};
  const half=250*s+10,rx=W<640?W/2:clamp(G.xL+(G.winL-G.xL)*.4,Math.max(half,G.xL),W*.5),gap=Math.max(46,w*1.25);
  /* keep the resting scissors clear of the welcome text + buttons (they used to sit on top of them) */
  const cb=$$('.tag2,.btn',cta).map(e=>e.getBoundingClientRect()).filter(b=>b.width);
  let ctaTop=1e9,cl=1e9,cr=-1e9;cb.forEach(b=>{ctaTop=Math.min(ctaTop,b.top-r.top);cl=Math.min(cl,b.left-r.left);cr=Math.max(cr,b.right-r.left)});
  const clash=cb.length&&rx+half>cl-6&&rx-half<cr+6;
  if(clash){const top=ribbonY(rx,false)+band/2+16,avail=ctaTop-8-top,need=blade*(1+(SC.h-SC.py)/SC.tip);
   if(avail<need){blade=clamp(avail/(1+(SC.h-SC.py)/SC.tip),54,blade);s=blade/SC.tip;G.blade=blade;G.s=s;G.R=Math.min(G.R,blade*.55)}}
  const onCta=cb.length&&(G.xL-30<cr&&G.xL+30>cl||G.xR-30<cr&&G.xR+30>cl);
  if(onCta)G.base=Math.min(G.base,Math.max(G.y0+60,ctaTop-12));
  G.top=Math.min(G.top,G.base-60);
  const gp=clash?Math.min(gap,22):gap;
  G.rest={x:rx,y:Math.min(ribbonY(rx,false)+band/2+gp+blade,H-(SC.h-SC.py)*s-10)};
  if(clash)G.rest.y=Math.min(G.rest.y,ctaTop-8-(SC.h-SC.py)*s);
  return true}

 /* ---------- satin material: flat, matte, no highlights (drawn on a 2D canvas) ---------- */
 const NT=16,EDGE='#56030f',TONES=(()=>{const st=[[0,[124,8,24]],[.5,[182,14,36]],[1,[216,34,48]]],a=[];
  for(let i=0;i<NT;i++){const v=i/(NT-1),j=v<.5?0:1,u=(v-st[j][0])/.5,c=st[j][1].map((x,k)=>Math.round(x+(st[j+1][1][k]-x)*u));a.push(`rgb(${c})`)}
  return a.concat(['#80091b','#940e21'])})();
 /* P = centre-line points, W = band width, ph[i] = how far the band is turned at point i (radians), tap[i] = width multiplier.
    Segments are painted strictly in order along the ribbon (runs of the same tone are batched into one path), so where a
    curl crosses the straight part the later piece is always on top. */
 const Lx=new Float32Array(96),Ly=new Float32Array(96),Rx=new Float32Array(96),Ry=new Float32Array(96);
 function strip(P,W,ph,tap,shadow){
  const n=P.length;if(n<2)return;
  for(let i=0;i<n;i++){const a=P[i>0?i-1:0],b=P[i<n-1?i+1:n-1];let tx=b.x-a.x,ty=b.y-a.y;const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;
   const w=W*(.36+.64*Math.abs(Math.cos(ph[i])))*(tap?tap[i]:1)/2;Lx[i]=P[i].x-ty*w;Ly[i]=P[i].y+tx*w;Rx[i]=P[i].x+ty*w;Ry[i]=P[i].y-tx*w}
  if(shadow){ctx.save();ctx.translate(0,W*.8+2);ctx.globalAlpha=.11;ctx.strokeStyle='#000';ctx.lineWidth=W*.7;ctx.lineCap='round';ctx.lineJoin='round';
   ctx.beginPath();ctx.moveTo(P[0].x,P[0].y);for(let i=1;i<n;i++)ctx.lineTo(P[i].x,P[i].y);ctx.stroke();ctx.restore()}
  let cur=-1;ctx.lineWidth=.8;ctx.lineJoin='round';
  const flush=()=>{if(cur<0)return;ctx.fillStyle=ctx.strokeStyle=TONES[cur];ctx.fill();ctx.stroke()};
  ctx.beginPath();
  for(let i=0;i<n-1;i++){const m=(ph[i]+ph[i+1])/2,c=Math.cos(m),sn=Math.sin(m+.55),k=c<0?(sn>0?NT+1:NT):Math.min(NT-1,Math.max(0,Math.floor((.5+.5*sn)*NT)));
   if(k!==cur){flush();ctx.beginPath();cur=k}
   ctx.moveTo(Lx[i],Ly[i]);ctx.lineTo(Lx[i+1],Ly[i+1]);ctx.lineTo(Rx[i+1],Ry[i+1]);ctx.lineTo(Rx[i],Ry[i]);ctx.closePath()}
  flush();
  ctx.save();ctx.globalAlpha=.34;ctx.strokeStyle=EDGE;ctx.lineWidth=.8;ctx.beginPath();
  ctx.moveTo(Lx[0],Ly[0]);for(let i=1;i<n;i++)ctx.lineTo(Lx[i],Ly[i]);ctx.moveTo(Rx[0],Ry[0]);for(let i=1;i<n;i++)ctx.lineTo(Rx[i],Ry[i]);ctx.stroke();ctx.restore()}

 /* ---------- poles: static, drawn once into an offscreen layer and blitted each frame ---------- */
 function drawPoles(){
  const w=Math.ceil(G.W*DPR),h=Math.ceil(G.H*DPR);poleLayer.width=w;poleLayer.height=h;
  const c=poleLayer.getContext('2d');c.setTransform(DPR,0,0,DPR,0,0);
  const lg=(x0,x1)=>{const g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,'#6e4a10');g.addColorStop(.35,'#ffe49a');g.addColorStop(.62,'#c8921e');g.addColorStop(1,'#5e3d0b');return g};
  [G.xL,G.xR].forEach(x=>{
   c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(x,G.base+3,30,8,0,0,TAU);c.fill();
   c.fillStyle=lg(x-23,x+23);c.beginPath();c.ellipse(x,G.base,23,7,0,0,TAU);c.fill();
   c.fillStyle=lg(x-4.5,x+4.5);c.beginPath();c.roundRect?c.roundRect(x-4.5,G.top,9,G.base-G.top,2):c.rect(x-4.5,G.top,9,G.base-G.top);c.fill();
   const by=G.top-3,bg=c.createRadialGradient(x-9.5+.35*19,by-9.5+.3*19,0,x-9.5+.35*19,by-9.5+.3*19,14.25);bg.addColorStop(0,'#fff6cf');bg.addColorStop(.45,'#e8b43c');bg.addColorStop(1,'#7a5212');
   c.fillStyle=bg;c.beginPath();c.arc(x,by,9.5,0,TAU);c.fill()})}

 /* ---------- main ribbon: hangs between the poles, breathes ---------- */
 function drawMain(t){
  const N=40,P=[],ph=[];
  for(let i=0;i<=N;i++){const u=i/N,x=lerp(G.xL,G.xR,u);P.push({x,y:yAt(x,t)});
   ph.push(.46*Math.sin(TAU*1.25*u+t*.35)+.26*Math.sin(TAU*3.1*u-t*.6+1.3))}
  strip(P,G.band,ph,null,true)}

 /* ---------- tails + cut halves ---------- */
 const tailG=side=>{const A={x:side<0?G.xL:G.xR,y:G.y0},ell=clamp(G.sw*5.6,46,78),E={x:A.x-side*10,y:G.y0+ell},L=Math.hypot(E.x-A.x,E.y-A.y);
  return{A,E,C:{x:(A.x+E.x)/2,y:(A.y+E.y)/2+L*.04}}};
 function halfPts(A,C,E,c,side,k){
  const P=[],n0=16;for(let i=0;i<=n0;i++){const u=i/n0,v=1-u;P.push({x:v*v*A.x+2*v*u*C.x+u*u*E.x,y:v*v*A.y+2*v*u*C.y+u*u*E.y})}
  const n=Math.round(19*c);if(n>=1){let ang=Math.atan2(E.y-C.y,E.x-C.x),x=E.x,y=E.y;
   for(let j=0;j<n;j++){ang+=side*.4*k;const st=G.sw*.8*(1-j/36);x+=Math.cos(ang)*st;y+=Math.sin(ang)*st;P.push({x,y})}}
  return{P,n0}}
 function drawHalf(h,res,t){const P=res.P,n=P.length,ph=new Array(n),tap=new Array(n);
  for(let i=0;i<n;i++){const j=Math.max(0,i-res.n0);ph[i]=.32*Math.sin(i*.42+t*.55+h.side)+j*.3*h.side;tap[i]=j?1-.28*Math.min(1,j/19):1}
  strip(P,G.band,ph,tap,false)}
 function idleHalf(h,t){const tl=tailG(h.side),b=K.b,a=reduce?0:2.4*Math.sin(TAU*t/5.1+h.side*1.3)*PI/180,A=tl.A,
   E={x:tl.E.x,y:tl.E.y+1.6*b},C={x:(A.x+E.x)/2,y:(A.y+E.y)/2+Math.hypot(E.x-A.x,E.y-A.y)*.04},
   res=halfPts(A,C,E,1,h.side,1+.04*b),co=Math.cos(a),si=Math.sin(a);
  res.P.forEach(p=>{const dx=p.x-A.x,dy=p.y-A.y;p.x=A.x+dx*co-dy*si;p.y=A.y+dx*si+dy*co});drawHalf(h,res,t)}
 function halfFrame(h,tau,t){
  const tl=tailG(h.side),kx=ez.out(Math.min(1,tau/.55)),u=1-Math.exp(-4*tau)*(Math.cos(9.17*tau)+.436*Math.sin(9.17*tau));
  const swing=16*Math.sin(10*tau)*Math.exp(-2.4*tau)*sm(tau/.3)*h.side;
  const E={x:lerp(h.E0.x,tl.E.x,kx)+swing,y:lerp(h.E0.y,tl.E.y,u)},L=Math.hypot(E.x-h.A.x,E.y-h.A.y);
  const Cf={x:(h.A.x+E.x)/2,y:(h.A.y+E.y)/2+L*.16*(1-sm(tau/1.1))+L*.04},C=lp(h.C0,Cf,sm(tau/.35));
  drawHalf(h,halfPts(h.A,C,E,sm((tau-.3)/1.1),h.side,1),t)}

 /* ---------- bows: satin loops + tails tied to each pole, all in the same material ---------- */
 const mkBow=side=>({side,x:side<0?G.xL:G.xR,a:Math.atan(4*G.sag/(G.xR-G.xL))*180/PI*(side<0?1:-1)});
 /* a teardrop loop leaving and returning to the knot */
 function loopPts(L,Wd,th,t,ph,B){const M=24,P=[],c=Math.cos(th),s=Math.sin(th),Ls=L*(1+.035*B),Ws=Wd*(1+.05*B);
  for(let i=0;i<=M;i++){const u=i/M,a=Ls*Math.sin(PI*u),b=(Ws/2)*Math.sin(TAU*u)*(1+.12*Math.cos(PI*u))+(reduce?0:.05*Wd*Math.sin(TAU*2*u+t*.8+ph)*Math.sin(PI*u));
   P.push({x:a*c-b*s,y:a*s+b*c})}return P}
 function loopRib(P,W,t,ph){const n=P.length,pp=new Array(n),tp=new Array(n);
  for(let i=0;i<n;i++){const u=i/(n-1),sg=u<.5?1:-1,sn=Math.pow(Math.sin(PI*u),1.2);pp[i]=sg*1.1*(1-sn)+.22*Math.sin(u*9+t*.5+ph);tp[i]=.52+.48*Math.pow(Math.sin(PI*u),.55)}
  strip(P,W,pp,tp,false)}
 let knotG=null;
 function drawBow(b,t,pop){
  const W=G.band,K1=W*G.bk,B=K.b,Bq=reduce?0:Math.sin(TAU*(t/6)-.7),sw=reduce?0:1;
  ctx.save();
  ctx.translate(b.x,G.y0);ctx.rotate(b.a*PI/180);ctx.scale(b.side<0?1:-1,1);
  const ps=pop*(1+.016*B);ctx.scale(ps,ps);
  ctx.globalAlpha=pop<1?clamp(pop*1.4,0,1):1;
  const def=(L,Wd,deg,ph)=>{const th=(deg+sw*1.3*Math.sin(TAU*t/5.4+ph))*PI/180;loopRib(loopPts(L*K1,Wd*K1,th,t,ph,B),W,t,ph)};
  /* lower loops, tails, upper loops, knot */
  def(5.4,2.5,17,.4);def(5.4,2.5,163,2.1);
  /* tails swing like pendulums, a beat behind the loops */
  [[-1,8.2,.5],[1,10.6,1.6]].forEach(([sd,len,ph],i)=>{const sa=sw*3.2*Math.sin(TAU*t/4.7+ph)*PI/180,ca=Math.cos(sa),sn=Math.sin(sa),
    E={x:sd*(i?3.6:3.1)*K1,y:(len+.35*Bq)*K1},res=halfPts({x:0,y:0},{x:sd*.2*K1,y:E.y*.62},E,i?.3:.75,sd,.8+.04*B);
   res.P.forEach(p=>{const x=p.x,y=p.y;p.x=x*ca-y*sn;p.y=x*sn+y*ca});
   const n=res.P.length,pp=new Array(n),tp=new Array(n);for(let k=0;k<n;k++){const j=Math.max(0,k-res.n0);pp[k]=.28*Math.sin(k*.4+t*.5+ph)+j*.3*sd;tp[k]=.62+.38*Math.min(1,k/6)-(j?.2*Math.min(1,j/16):0)}
   strip(res.P,W,pp,tp,false)});
  def(6.9,3.3,-32,0);def(6.9,3.3,-148,1.3);
  const kk=1+.04*B;ctx.save();ctx.scale(W*.62*kk,W*.76*kk);ctx.rotate(-8*PI/180);
  if(!knotG){knotG=ctx.createRadialGradient(-.16,-.2,0,-.16,-.2,1.5);knotG.addColorStop(0,'#b4122a');knotG.addColorStop(.65,'#8d0b1d');knotG.addColorStop(1,'#5f0612')}
  ctx.fillStyle=knotG;ctx.beginPath();ctx.ellipse(0,0,1,1,0,0,TAU);ctx.fill();
  ctx.globalAlpha*=.55;ctx.strokeStyle=EDGE;ctx.lineWidth=.07;ctx.stroke();ctx.globalAlpha=1;
  ctx.strokeStyle=EDGE;ctx.globalAlpha=.5;ctx.lineCap='round';ctx.lineWidth=.07;ctx.beginPath();ctx.moveTo(-.55,-.15);ctx.quadraticCurveTo(0,.1,.55,-.2);ctx.moveTo(-.5,.3);ctx.quadraticCurveTo(0,.05,.5,.35);ctx.stroke();
  ctx.restore();ctx.restore()}

 /* one full redraw, strictly back-to-front: poles -> ribbon (or the two cut halves) -> bows */
 function paintAll(t,now){
  if(!G)return;
  const it=K.t0?(now-K.t0)/1000:9;
  K.b=reduce?0:Math.sin(TAU*t/6);
  K.sag=reduce?1:(1+.085*K.b)*(it<3?1-.85*Math.exp(-2.8*it)*Math.cos(5.4*it):1);
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,G.W,G.H);
  if(poleLayer.width){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(poleLayer,0,0);ctx.restore()}
  if(!cut)drawMain(t);
  else if(anim){const tau=(now-anim.t0)/1000;halves.forEach(h=>halfFrame(h,tau,t))}
  else halves.forEach(h=>idleHalf(h,t));
  const pop=it<1.25?ez.back(clamp(it/1.25,0,1)):1;bows.forEach(b=>drawBow(b,t,Math.max(pop,.001)))}

 function render(){
  const {W,H}=G;if(!K.t0&&!reduce)K.t0=performance.now();
  DPR=Math.min(1.5,window.devicePixelRatio||1);
  cv.width=Math.ceil(W*DPR);cv.height=Math.ceil(H*DPR);cv.style.width=W+'px';cv.style.height=H+'px';
  /* the canvas sits in the scene's coordinate space: offset it so it still lines up with the hero */
  rbw.style.cssText=`left:${((hs.offsetWidth-W)/2).toFixed(2)}px;top:${((hs.offsetHeight-H)/2).toFixed(2)}px;width:${W}px;height:${H}px`;
  drawPoles();
  halves=[-1,1].map(side=>({side,A:null,C0:null,E0:null}));
  bows=[mkBow(-1),mkBow(1)];
  paintAll(performance.now()/1000,performance.now())}

 /* ---------- scissors DOM ---------- */
 function buildScissors(){
  const url=n=>new URL(`img/scissor-${n}.webp`,document.baseURI).href;
  sc=mk('rb-sc',rb);sc.tabIndex=0;sc.setAttribute('role','button');sc.setAttribute('aria-label','Scissors. Drag them across the ribbon to cut it, or press Enter.');
  const piece=(cls,n,z0)=>{const p=mk('rb-pc '+cls);for(let k=SLICES-1;k>=0;k--){const i=new Image();i.src=url(n);i.alt='';i.draggable=false;i.decoding='async';i.style.transform=`translateZ(${(z0-k*ZT).toFixed(2)}px)`;if(k)i.style.filter=`brightness(${(.7-k*.06).toFixed(2)})`;p.append(i)}
   const g=mk('rb-gl',p);g.style.setProperty('--m',`url("${url(n)}")`);g.style.transform=`translateZ(${(z0+.4).toFixed(2)}px)`;return p};
  const glow=mk('rb-glow',sc);
  shd=mk('rb-shd',sc);[['rb-pb','back'],['rb-pf','front']].forEach(([c,n])=>{const p=mk('rb-pc '+c,shd),i=new Image();i.src=url(n);i.alt='';p.append(i)});
  tilt=mk('rb-tilt',sc);tilt.append(piece('rb-pb','back',-2.5),piece('rb-pf','front',3));
  const hit=mk('rb-hit',sc);hit.addEventListener('pointerdown',down);hit.addEventListener('pointermove',move);hit.addEventListener('pointerup',up);hit.addEventListener('pointercancel',up);
  sc.addEventListener('keydown',e=>{if((e.key=='Enter'||e.key==' ')&&!busy){e.preventDefault();autoCut()}});
  if(fine){hit.addEventListener('pointerenter',()=>{hover=true});hit.addEventListener('pointerleave',()=>{hover=false})}}
 function sizeScissors(){const st=sc.style;st.width=SC.w*G.s+'px';st.height=SC.h*G.s+'px';
  st.setProperty('--o',`${SC.px*G.s}px ${SC.py*G.s}px`);st.setProperty('--gr',G.blade*.95+'px');st.setProperty('--ox',SC.px*G.s+'px');st.setProperty('--oy',SC.py*G.s+'px')}
 function snapRest(){Object.assign(T,{x:G.rest.x,y:G.rest.y,rot:0,sc:1,rx:-10,ry:0,lift:6,bt:-.2});Object.assign(S,T,{bv:0,op:1})}
 function paint(){
  const X=S.x-SC.px*G.s,Y=S.y-SC.py*G.s,aB=S.bt>=0?-CL*S.bt:-WO*S.bt;
  sc.style.transform=`translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) rotate(${S.rot.toFixed(2)}deg) scale(${S.sc.toFixed(3)})`;
  tilt.style.transform=`rotateX(${S.rx.toFixed(2)}deg) rotateY(${S.ry.toFixed(2)}deg) translateZ(${(S.lift*.35).toFixed(1)}px)`;
  sc.style.setProperty('--aB',aB.toFixed(2));sc.style.setProperty('--aF',(-aB).toFixed(2));
  shd.style.transform=`rotate(${(-S.rot).toFixed(2)}deg) translate(${(S.lift*.55).toFixed(1)}px,${(S.lift*.95).toFixed(1)}px) rotate(${S.rot.toFixed(2)}deg)`;
  const bl=Math.round(2+S.lift*.18);if(bl!==shd._b){shd._b=bl;shd.style.filter=`brightness(0) blur(${bl}px)`}shd.style.opacity=Math.max(.12,.36-S.lift*.006).toFixed(2);sc.style.opacity=S.op}

 /* ---------- effects ---------- */
 const spark=(x,y,o={})=>{const e=mk('rb-sp',fxl,'i'),a=o.a??R()*6.283,d=o.d??(18+R()*30);e.textContent=o.ch||(R()<.7?'✦':'✿');
  e.style.cssText=`left:${x}px;top:${y}px;--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d+(o.g||0)}px;--r:${(R()-.5)*260}deg;--c:${o.c||['#ffd54f','#fff1c9','#ff9a3c','#ffb7a0'][R()*4|0]};--z:${o.z||(12+R()*12)}px;--t:${o.t||(.6+R()*.5)}s`;
  e.addEventListener('animationend',()=>e.remove())};
 const tips=()=>{const a=S.rot*Math.PI/180,L=G.blade*S.sc*.97;return{x:S.x+Math.sin(a)*L,y:S.y-Math.cos(a)*L}};
 function confetti(x,y,n){const cols=['#ffd54f','#fff1c9','#ff9a3c','#d23b3b','#ffb7a0','#e8b43c'];
  for(let i=0;i<n;i++){const e=mk('rb-cf',fxl,'i'),dx=(R()-.5)*G.W*.55,up=60+R()*190,fall=G.H*(.35+R()*.5);
   e.style.background=cols[i%6];e.style.borderRadius=i%3?'2px':'50%';e.style.left=x+'px';e.style.top=y+'px';
   const an=e.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${dx*.55}px,${-up}px) rotate(${R()*360}deg)`,opacity:1,offset:.32},{transform:`translate(${dx}px,${fall}px) rotate(${R()*900-450}deg)`,opacity:.9}],{duration:1700+R()*1400,easing:'cubic-bezier(.2,.6,.4,1)',delay:R()*120,fill:'forwards'});
   an.onfinish=()=>e.remove()}}
 function impact(x,y){
  const ring=mk('rb-ring',fxl,'i');ring.style.left=x+'px';ring.style.top=y+'px';ring.addEventListener('animationend',()=>ring.remove());
  const fl=mk('rb-flash',fxl,'i');fl.style.left=x+'px';fl.style.top=y+'px';fl.addEventListener('animationend',()=>fl.remove());
  for(let i=0;i<26;i++)spark(x,y,{d:30+R()*70,g:18});
  confetti(x,y,60);setTimeout(()=>{confetti(G.xL,G.y0,34);confetti(G.xR,G.y0,34)},230);sfx('snip');setTimeout(()=>sfx('tada'),150);
  /* the whole room feels it: bunting swings, lanterns kick, camera jolts */
  $$('.bunt',hero).forEach((b,i)=>{b.style.transformOrigin='50% 0';b.animate({rotate:['0deg',(i?-1:1)*2.6+'deg',(i?1:-1)*1.9+'deg',(i?-1:1)*1.1+'deg',(i?1:-1)*.5+'deg','0deg']},{duration:1700,easing:'ease-out',delay:i*70})});
  hs.classList.remove('kick');void hs.offsetWidth;hs.classList.add('kick');
  hero.classList.remove('rb-jolt');void hero.offsetWidth;hero.classList.add('rb-jolt')}
 function say(txt,x,y){clearTimeout(hintT);hint.textContent=txt||'';hint.classList.toggle('on',!!txt);if(txt){const hw=hint.offsetWidth/2;hint.style.left=clamp(x,Math.min(G.xL+G.R+hw+6,G.W/2),Math.max(G.W-G.xL-G.R-hw-6,G.W/2))+'px';hint.style.top=clamp(y,8,G.H-40)+'px'}}
 const hintCut=()=>say('Drag the scissors across the ribbon',G.rest.x,ribbonY(G.rest.x,false)-G.band/2-Math.max(100,G.w*2.6));
 let cue=null;
 const knockCue=()=>{if(!cue){cue=mk('rb-cue',rb);cue.innerHTML='<i></i><i></i><b></b>'}cue.style.left=(G.winL+G.winR)/2+'px';cue.style.top=(G.winT+(G.winB-G.winT)*.5)+'px'};
 const dropCue=()=>{cue&&cue.remove();cue=null};
 function nudge(){if(!G)return;rb.classList.remove('shake');rbw.classList.remove('shake');void rb.offsetWidth;rb.classList.add('shake');rbw.classList.add('shake');
  say('Cut the ribbon first!',(G.winL+G.winR)/2,G.winT+(G.winB-G.winT)*.5);hintT=setTimeout(()=>{hintCut()},1900)}

 /* ---------- cutting ---------- */
 function cutRibbon(cx){
  cut=true;ls.set();cutT=clamp((cx-G.xL)/(G.xR-G.xL),.05,.95);
  const C={x:(G.xL+G.xR)/2,y:G.y0+2*G.sag*K.sag},P0={x:G.xL,y:G.y0},P2={x:G.xR,y:G.y0},E0={x:cx,y:ribbonY(cx)};
  K.dA=0;
  halves.forEach(h=>{h.A=h.side<0?P0:P2;h.C0=h.side<0?lp(P0,C,cutT):lp(C,P2,cutT);h.E0=E0});
  anim={t0:performance.now()}}
 async function doCut(cx){
  if(busy)return;busy=true;mode='cut';drag=null;sc.classList.remove('grab');say('');
  const yr=ribbonY(cx),dl=.68*G.blade*1.22;
  Object.assign(T,{x:cx,y:yr+dl,rot:0,rx:-10,ry:0,sc:1.22,lift:20});tween('bt',-1.05,.16,ez.out);
  await wait(210);tween('bt',1.05,.14,ez.in);await wait(96);
  cutRibbon(cx);await wait(48);
  impact(cx,yr);T.y-=16;T.sc=1.32;T.lift=34;tween('bt',-.7,.5,ez.back);tween('ry',360,1.05,ez.io);
  await wait(700);T.sc=1.22;T.lift=22;T.rot=cx<G.W/2?-8:8;
  await wait(500);tween('y',G.H+SC.h*G.s,.85,ez.in);tween('rot',cx<G.W/2?-38:38,.85,ez.in);tween('op',0,.7,ez.in);
  await wait(900);sc.remove();sc=null;tilt=shd=null;busy=false;mode='done';knockCue()}
 const autoCut=()=>{if(busy)return;const cx=clamp(G.W*.5+(R()-.5)*G.W*.12,G.xL+G.R+30,G.xR-G.R-30);mode='cut';sfx('click');doCut(cx)};
 function tween(k,to,dur,e){tw[k]={f:S[k],to,t0:performance.now(),d:dur*1000,e}}

 /* ---------- pointer ---------- */
 const P=e=>{const r=hero.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
 function down(e){if(busy||e.button>0)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);audio();const p=P(e);
  drag={id:e.pointerId,ox:S.x-p.x,oy:S.y-p.y,sx:p.x,sy:p.y,px:p.x,py:p.y,t0:performance.now(),moved:0,pf:null,tx:S.x,ty:S.y,vx:0,vy:0};
  mode='drag';sc.classList.add('grab');say('');T.sc=1.2;T.lift=26}
 function move(e){if(!drag||e.pointerId!==drag.id)return;const p=P(e);drag.px=p.x;drag.py=p.y;drag.moved=Math.max(drag.moved,Math.hypot(p.x-drag.sx,p.y-drag.sy))}
 function up(e){if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;sc.classList.remove('grab');if(busy)return;
  if(d.moved<6&&performance.now()-d.t0<450){autoCut();return}
  mode='idle';hintCut()}
 /* depth: the pointer nudges the layers a few pixels, nearer layers more */
 const par={x:0,y:0,tx:0,ty:0,px:9,py:9};
 if(fine&&!reduce){hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();par.tx=clamp((e.clientX-r.left)/r.width*2-1,-1,1);par.ty=clamp((e.clientY-r.top)/r.height*2-1,-1,1)},{passive:true});
  hero.addEventListener('pointerleave',()=>{par.tx=par.ty=0})}

 /* ---------- main loop ---------- */
 const follow=(k,r,dt)=>{S[k]+=(T[k]-S[k])*(1-Math.exp(-r*dt))};
 function schedule(){if(!raf)raf=requestAnimationFrame(tick)}
 function tick(now){
  raf=0;if(!G)return;
  if(!hero.offsetParent||document.hidden){last=0;raf=setTimeout(()=>{raf=0;schedule()},300);return}
  if(!K.t0)K.t0=now;
  const dt=Math.min(.033,(now-(last||now))/1000)||.016,t=now/1000;last=now;curT=t;fc++;
  /* the ribbon gives way a little when the scissors come close */
  if(sc&&!reduce&&(mode=='idle'||mode=='drag')&&!cut){const p=tips(),dy=p.y-yAt(p.x,t,false),D=G.band*4+26,tg=Math.abs(dy)<D?-Math.sign(dy||1)*(1-Math.abs(dy)/D)*Math.min(8,G.band*.55):0;
   K.dA+=(tg-K.dA)*(1-Math.exp(-8*dt));K.dX+=(p.x-K.dX)*(1-Math.exp(-14*dt));K.dW=G.band*5+36}else K.dA*=Math.exp(-6*dt);
  if(sc){
   if(mode=='idle'){
    const open=hover?-.75:-.2;
    Object.assign(T,{x:G.rest.x,y:G.rest.y+Math.sin(t*1.7)*4,rot:Math.sin(t*1.1)*2.2,ry:Math.sin(t*.9)*16,rx:-10+Math.sin(t*1.3)*4,sc:hover?1.07:1,lift:6+Math.sin(t*1.7)*2});
    if(now>snipUntil)T.bt=open;
    if(t>nextSnip&&!reduce){nextSnip=t+3.2+R()*1.6;snipUntil=now+520;const o=open;
     [[0,1],[130,o],[260,1],[390,o]].forEach(([ms,v],i)=>setTimeout(()=>{if(mode!='idle'||!sc)return;T.bt=v;if(v==1){const p=tips();spark(p.x,p.y,{d:22,z:11,t:.6});}},ms))}
   }else if(mode=='drag'&&drag){
    const W=G.W,tx=clamp(drag.px+drag.ox,20,W-20),ty=clamp(drag.py+drag.oy,G.blade*.6,G.H-20);
    const vx=(tx-drag.tx)/dt,vy=(ty-drag.ty)/dt;drag.vx+=(vx-drag.vx)*.18;drag.vy+=(vy-drag.vy)*.18;drag.tx=tx;drag.ty=ty;
    const sp=Math.hypot(drag.vx,drag.vy);
    Object.assign(T,{x:tx,y:ty,rot:clamp(drag.vx*.03,-16,16),ry:clamp(drag.vx*.045,-30,30),rx:8+clamp(-drag.vy*.035,-18,18),sc:1.2,lift:26});
    T.bt=-.85+.4*Math.sin(t*16)*clamp(sp/500,0,1);
    if(sp>260&&now-(drag.sp||0)>55){drag.sp=now;const p=tips();spark(p.x,p.y,{d:14+R()*16,z:10+R()*8,t:.55})}
    // did the blades just cross the ribbon?
    const a=S.rot*Math.PI/180,dd=.68*G.blade*S.sc,px=S.x+Math.sin(a)*dd,py=S.y-Math.cos(a)*dd,f=py-ribbonY(px);
    if(drag.pf!==null&&drag.pf*f<=0&&Math.abs(drag.pf-f)<G.w*8&&px>G.xL+G.cutM&&px<G.xR-G.cutM&&!busy){drag.pf=f;doCut(px)}else if(drag)drag.pf=f}
   const fast=mode=='drag'?16:mode=='cut'?11:7;
   follow('x',fast,dt);follow('y',fast,dt);follow('rot',10,dt);follow('rx',9,dt);follow('ry',9,dt);follow('sc',12,dt);follow('lift',10,dt);
   if(!tw.bt){const a=(T.bt-S.bt)*260-S.bv*18;S.bv+=a*dt;S.bt+=S.bv*dt}else S.bv=0;
   for(const k in tw){const w=tw[k],p=Math.min(1,(now-w.t0)/w.d);S[k]=w.f+(w.to-w.f)*w.e(p);if(k!='op'&&k!='bt'){T[k]=S[k]}if(p>=1){if(k=='ry'){S.ry=T.ry=0}else if(k=='bt'){T.bt=w.to;S.bt=w.to}else T[k]=S[k];delete tw[k]}}
   paint()}
  const hot=anim||busy||mode=='drag'||mode=='cut';
  /* idle: the ribbon only breathes, so ~24 fps is plenty; while cutting or dragging it runs at full rate */
  if(hot||now-lastPaint>=50){lastPaint=now;paintAll(t,now)}
  if(anim&&(now-anim.t0)/1000>2.1)anim=null;
  if(!reduce&&fine){par.x+=(par.tx-par.x)*(1-Math.exp(-4*dt));par.y+=(par.ty-par.y)*(1-Math.exp(-4*dt));
   if(Math.abs(par.x-par.px)>.004||Math.abs(par.y-par.py)>.004){par.px=par.x;par.py=par.y;const nr=$('.rbd.n',rb);far.style.translate=`${(-par.x*10).toFixed(1)}px ${(-par.y*6).toFixed(1)}px`;rbw.style.translate=`${(-par.x*5).toFixed(1)}px ${(-par.y*3).toFixed(1)}px`;if(nr)nr.style.translate=`${(par.x*16).toFixed(1)}px ${(par.y*10).toFixed(1)}px`}}
  schedule()}

 /* ---------- setup ---------- */
 let first=true;
 function setup(){
  if(!layout())return;render();
  if(!cut){if(!sc){buildScissors();sizeScissors();snapRest();
    if(first&&!reduce){S.y+=70;S.op=0;tween('op',1,.9,ez.out)}
    paint();hintCut()}else{sizeScissors();if(mode=='idle')snapRest()}}
  first=false;
  if(!reduce)schedule()}
 let rz=0;new ResizeObserver(()=>{if(anim||busy)return;cancelAnimationFrame(rz);rz=requestAnimationFrame(()=>{const was=cut;setup();if(!was&&!cut&&mode=='idle')hintCut();else if(cut&&mode=='done'&&hs.dataset.ph=='shut')knockCue()})}).observe(hero);
 new MutationObserver(()=>{if(hs.dataset.ph!='shut'){say('');dropCue()}}).observe(hs,{attributes:true,attributeFilter:['data-ph']});
 window.__rb={get cut(){return cut},nudge};
 setup();
 (document.fonts&&document.fonts.ready||Promise.resolve()).then(()=>{if(!anim&&!busy&&G)setup()});
}}
