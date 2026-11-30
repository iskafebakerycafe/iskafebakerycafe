const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],peso=n=>'₱'+n.toLocaleString();
const byId=Object.fromEntries(MENU.map(p=>[p.id,p]));
const setLine=s=>s.items.map(i=>byId[i].name+(byId[i].cat=='drink'?' (Munti)':'')).join(' + ');
const setCard=(s,btn)=>`<article class="card set"><span class="tag">Recommended</span><h3>${s.name}</h3><p class="sl">${setLine(s)}</p><p>${s.desc}</p><p class="big">${peso(s.price)}</p>${btn||`<a class="btn" href="order.html?set=${s.id}">Build this set</a>`}</article>`;
const card=p=>`<article class="card">${art(p)}<h3>${p.name}</h3>${p.en?`<em>${p.en}</em>`:''}<p>${p.desc}</p><div class="prices">${p.v.map(v=>`<span><b>${peso(v[1])}</b> ${v[0]}</span>`).join('')}</div><a class="more" href="order.html?add=${p.id}">Add to my Iscombo →</a></article>`;
const page=document.body.dataset.page;
document.body.insertAdjacentHTML('afterbegin',`<header><img class="orn" src="img/orn.png" alt=""><img class="orn r" src="img/orn.png" alt=""><a class="logo" href="index.html" aria-label="Iskafe home"><span class="lg"><span class="lgfl"><span class="lgcoin">${Array.from({length:9},(_,i)=>`<i class="lgsl" style="--z:${(i-4)*1.5}px;--c:${i%2?'#c98f2a':'#f0c15a'}"></i>`).join('')}<span class="lgfc lgff"><img src="img/logo.jpg" alt="Iskafe"><i class="lggl"></i></span><span class="lgfc lgfb"><img src="img/logo.jpg" alt=""><i class="lggl"></i></span></span></span><span class="lgshd"></span></span><span class="bub" aria-hidden="true"></span></a><nav>${[['index','Home'],['about','Sino Ba Kame?'],['menu','Menu'],['order','Order']].map(([h,t])=>`<a href="${h}.html"${h==page?' class="cur"':''}><span>${t}</span></a>`).join('')}</nav></header>`);
const slides=$$('.slide');let cur=0;
function goSlide(i){cur=Math.max(0,Math.min(slides.length-1,i));slides.forEach((s,k)=>s.classList.toggle('on',k==cur));$$('.dot').forEach((d,k)=>d.classList.toggle('on',k==cur));scrollTo({top:0});history.replaceState(null,'','#'+(cur+1))}
if(slides.length){
 document.body.insertAdjacentHTML('beforeend',`<div class="pager"><button id="pv" aria-label="Previous slide">‹</button>${slides.map((s,k)=>`<button class="dot" data-i="${k}"><b>${k+1}</b><span>${s.dataset.title}</span></button>`).join('')}<button id="nx" aria-label="Next slide">›</button></div>`);
 $('#pv').onclick=()=>goSlide(cur-1);$('#nx').onclick=()=>goSlide(cur+1);
 $$('.dot').forEach(d=>d.onclick=()=>goSlide(+d.dataset.i));
 $$('[data-go]').forEach(a=>a.onclick=e=>{e.preventDefault();goSlide(+a.dataset.go)});
 addEventListener('keydown',e=>{if(/INPUT|SELECT/.test(e.target.tagName))return;if(e.key=='ArrowRight')goSlide(cur+1);if(e.key=='ArrowLeft')goSlide(cur-1)});
 let x0,y0;addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
 addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(Math.abs(d)>80&&Math.abs(d)>Math.abs(dy)*1.5&&!e.target.closest('.basket,.chips,.tw,.eom,.pt,.rt,.bean'))goSlide(cur+(d<0?1:-1))});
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
 const talk=()=>{const t=say[Math.random()*2|0];bub.style.setProperty('--n',t.length);bub.innerHTML=[...t].map((c,i)=>`<i style="--i:${i}">${c==' '?'&nbsp;':c}</i>`).join('')};lg.onmouseenter=lg.onfocus=talk;talk()}
slides.forEach(s=>{for(let i=0;i<8;i++){const b=document.createElement('img');b.src='img/bean'+(1+i%2)+'.png';b.className='bean';b.alt='';const q=()=>((Math.random()<.5?-1:1)*(6+Math.random()*12)).toFixed(1);b.style.cssText=`left:${Math.random()*94}%;top:${Math.random()*90}%;width:${26+Math.random()*26}px;--d:${20+Math.random()*16}s;--r:${Math.random()*360}deg;--x1:${q()}vw;--y1:${q()}vh;--x2:${q()}vw;--y2:${q()}vh;--x3:${q()}vw;--y3:${q()}vh;animation-delay:-${Math.random()*20}s`;s.prepend(b)}});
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
 window.toggleWin=()=>{if(!busy)hs.dataset.ph=='done'?shut():knockOpen()};
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const start=()=>{if(reduce||!hs.offsetParent)ph('done');else knockOpen()};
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
  if(spinning)return;spinning=true;
  coin.classList.remove('spin');void coin.offsetWidth;coin.classList.add('spin');
  if(!reduce){const r=lg.getBoundingClientRect();setTimeout(()=>{for(let i=0;i<14;i++){const s=document.createElement('span'),a=i/14*6.283+Math.random()*.3,d=54+Math.random()*34;s.className='spk';s.textContent=i%3?'✦':'✿';s.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d}px`;document.body.append(s);setTimeout(()=>s.remove(),720)}},620)}
  const home=page=='index';
  setTimeout(()=>{coin.classList.remove('spin');spinning=false;if(home){if(typeof goSlide=='function')goSlide(0)}else location.href='index.html'},reduce?50:1050)});
}}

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
