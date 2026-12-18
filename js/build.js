/* Iskafe "Build" section: a table with a woven basket (pastries & desserts) and a gingham rag (drinks).
   Loaded before order.js; order.js calls Build.treat / Build.sync / Build.quick and owns the cart. */
const Build=(()=>{
const RMQ=matchMedia('(prefers-reduced-motion:reduce)').matches,NARROW=matchMedia('(max-width:820px)');
const scene=$('#scene'),bk=$('#basket'),bkBody=$('.bkbody',bk),pop=$('.dpop',scene),pal=$('#pal'),rag=$('#rag'),ragSvg=$('.ragsvg',rag);
const markB=$('.bkmark',bk),markR=$('.ragmark',rag),rings=$('.rings',rag);
const Z={bk:{el:bk,items:$('#bkitems')},rag:{el:rag,items:$('#ragitems')}};
const sprites=new Map();let pend=null,drag=null,pcount=0;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),R=Math.random,lerp=(a,b,t)=>a+(b-a)*t;
/* how each food lands: kind of motion, particle colours, how heavy it feels, width in the basket (% of basket width) */
const FOOD={
 ensay:{k:'fluffy',w:24,wt:.6,pc:['#fff0a8','#ffe27a','#fff8d0'],ps:'shred'},
 spanish:{k:'soft',w:24,wt:.5,pc:['#e8b45a','#c98a34','#f3d08a'],ps:'crumb'},
 hopia:{k:'flaky',w:22,wt:.4,pc:['#f6e2a8','#fff2c8','#e2c07a'],ps:'flake'},
 banana:{k:'dense',w:27,wt:1.3,pc:['#8a5a2b','#c49a63','#6b4220'],ps:'crumb'},
 ube:{k:'dense',w:20,wt:1.1,pc:['#9a6bb8','#c8a2e0','#7d4f9c'],ps:'crumb'},
 buko:{k:'slice',w:25,wt:.6,pc:['#f6e7a8','#fff6cf','#e8c46a'],ps:'flake'},
 turon:{k:'crisp',w:25,wt:.4,pc:['#ffd25a','#e08a12','#fff0b0'],ps:'spark'},
 flan:{k:'jelly',w:22,wt:.8,pc:['#f0a030','#d57a10','#ffc864'],ps:'drop'},
 halo:{k:'cup',w:20,wt:1,pc:['#b884e0','#ffb347','#e85a7a','#fff'],ps:'drop'},
 mango:{k:'cup',w:18,wt:.8,pc:['#ffb02e','#fff1c4','#ff9a1a'],ps:'drop'},
 taho:{k:'cup',w:17,wt:.8,pc:['#f0e0c0','#8a4b1b','#fff'],ps:'drop'}};
const DRINK_FX={k:'cup',wt:.9,pc:['#5a3416','#f4e3c6','#c98a34'],ps:'drop'};
const DW={tall:.34,goblet:.38,cupB:.40,cupT:.42};            // cup width as % of the rag
const foodOf=id=>FOOD[id]||DRINK_FX;
const isDrink=id=>byId[id].cat=='drink';
const zoneOf=id=>isDrink(id)?'rag':'bk';
/* ---------- geometry (everything is stored as % of its own zone) ---------- */
const rect=z=>Z[z].el.getBoundingClientRect();
const toPct=(z,x,y)=>{const r=rect(z);return{x:(x-r.left)/r.width*100,y:(y-r.top)/r.height*100}};
const toPx=(z,p)=>{const r=rect(z);return{x:r.left+p.x/100*r.width,y:r.top+p.y/100*r.height}};
const insideBk=p=>Math.hypot((p.x-50)/56,(p.y-48)/58)<=1;
const insideRag=p=>{
 const ypx=p.y/100*200,t=(ypx-14)/(188-14);
 if(t<0||t>1)return false;
 const left=lerp(46,2,t)/320*100,right=lerp(274,318,t)/320*100;
 return p.x>=left-4&&p.x<=right+4;
};
const fitBk=p=>{const dx=(p.x-50)/34,dy=(p.y-47)/22,d=Math.hypot(dx,dy);return d>1?{x:50+dx/d*34,y:47+dy/d*22}:{x:p.x,y:p.y}};
const SB=[[36,40],[62,40],[50,54],[26,52],[74,52],[50,32],[40,62],[62,62]];
/* Rug coordinates use the same trapezoid transform as drawRag(). Slots, rings,
   hover target and landed cups all share this one mapping, so they cannot drift. */
const SR_WIDE=[[.25,.56],[.75,.56],[.15,.84],[.38,.84],[.62,.84],[.85,.84]];
const SR_ROW=[[.14,.83],[.38,.83],[.62,.83],[.86,.83]];
const ragPoint=(u,v)=>{
 const t=Math.pow(v,1.28),y=14+(188-14)*t;
 const left=lerp(46,2,t),right=lerp(274,318,t);
 return[(left+(right-left)*u)/320*100,y/200*100];
};
const slotsR=()=> (NARROW.matches?SR_ROW:SR_WIDE).map(([u,v])=>ragPoint(u,v));
function autoPos(z){const used=[...cart].filter(l=>l.pos&&zoneOf(l.id)==z).map(l=>l.pos),S=z=='bk'?SB:slotsR();
 for(const s of S)if(!used.some(u=>Math.hypot(u.x-s[0],u.y-s[1])<(z=='bk'?12:16)))return{x:s[0],y:s[1]};
 const p=ragPoint(.2+R()*.6,.68+R()*.2);return z=='bk'?fitBk({x:34+R()*32,y:34+R()*26}):{x:p[0],y:p[1]}}
function nearestFree(p){const used=[...cart].filter(l=>l.pos&&zoneOf(l.id)=='rag').map(l=>l.pos);if(pend)used.push(pend.pos);
 const free=slotsR().filter(s=>!used.some(u=>Math.hypot(u.x-s[0],u.y-s[1])<16));
 const pool=free.length?free:slotsR();let b=pool[0],bd=1e9;for(const s of pool){const d=Math.hypot(s[0]-p.x,s[1]-p.y);if(d<bd){bd=d;b=s}}return{x:b[0],y:b[1]}}
/* ---------- the rag: a gingham cloth drawn in perspective ---------- */
(function drawRag(){const y0=14,y1=188,xb0=46,xb1=274,xf0=2,xf1=318,nU=8,nV=7;let out='';
 const P=(u,v)=>{const t=Math.pow(v,1.28),y=y0+(y1-y0)*t,a=lerp(xb0,xf0,t),b=lerp(xb1,xf1,t);return[a+(b-a)*u,y]};
 for(let i=0;i<nU;i++)for(let j=0;j<nV;j++){const pts=[P(i/nU,j/nV),P((i+1)/nU,j/nV),P((i+1)/nU,(j+1)/nV),P(i/nU,(j+1)/nV)].map(p=>p.map(n=>n.toFixed(1)).join(',')).join(' ');
  const c=(i%2==0&&j%2==0)?'#d8585c':(i%2==1&&j%2==1)?'#fff3dc':'#efb4b1';out+=`<polygon points="${pts}" fill="${c}" stroke="${c}" stroke-width=".6"/>`}
 const e=[P(0,0),P(1,0),P(1,1),P(0,1)].map(p=>p.join(',')).join(' ');
 ragSvg.innerHTML=`<g>${out}</g><polygon points="${e}" fill="none" stroke="#b83a3e" stroke-opacity=".55" stroke-width="2"/><path d="M${xb0} ${y0+3} Q160 ${y0-6} ${xb1} ${y0+3}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>`})();
function drawRings(){rings.innerHTML=slotsR().map(s=>`<i style="left:${s[0]}%;top:${s[1]}%"></i>`).join('')}
drawRings();NARROW.addEventListener('change',()=>{drawRings();sync()});
/* ---------- shelf ---------- */
function treat(p){const dr=p.cat=='drink';
 return`<div class="treat${dr?' isdrink':''}" data-id="${p.id}" tabindex="0" aria-label="${p.name}. Drag onto the table, or press Enter to add"><div class="tart">${dr?`<img class="art" src="${VS.thumb(p.id)}" alt="" draggable="false">`:art(p).replace('<img','<img draggable="false"')}</div><b>${p.name}</b><small>${dr?'empty cup · ':''}from ${peso(Math.min(...p.v.map(v=>v[1])))}</small><button data-add="${p.id}" aria-label="Add ${p.name}">+</button></div>`}
const thumbOf=p=>p.cat=='drink'?`<img class="art sm" src="${VS.thumb(p.id)}" alt="">`:art(p,'sm');
/* ---------- ghost (the thing you carry) ---------- */
function makeGhost(srcImg,x,y){const g=document.createElement('img');g.className='ghost';g.src=srcImg.src;g.draggable=false;
 const r=srcImg.getBoundingClientRect();g.style.width=r.width+'px';g.style.height=r.height+'px';document.body.append(g);
 const o={el:g,w:r.width,h:r.height,x,y,rot:0,vx:0,sq:0};place(o);return o}
function place(o,sc=1.14){o.el.style.transform=`translate3d(${o.x-o.w/2}px,${o.y-o.h/2}px,0) rotate(${o.rot}deg) scale(${sc*(1+o.sq*.05)},${sc*(1-o.sq*.06)})`}
function carry(o,x,y){const dx=x-o.x;o.vx=o.vx*.6+dx*.4;o.x=x;o.y=y;o.rot+=(clamp(o.vx*1.1,-18,18)-o.rot)*.35;o.sq+=(clamp(Math.abs(o.vx)/12,0,1)-o.sq)*.3;place(o)}
/* ---------- pointer drag from the shelf ---------- */
pal.addEventListener('pointerdown',e=>{if(e.button>0||e.target.closest('button'))return;const t=e.target.closest('.treat');if(!t)return;
 drag={t,id:t.dataset.id,sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY,pt:e.pointerType,on:false,g:null,tm:0};
 if(e.pointerType=='touch')drag.tm=setTimeout(()=>{if(drag&&!drag.on)begin(drag.x,drag.y);if(navigator.vibrate)navigator.vibrate(10)},240)});
function begin(x,y){const d=drag;d.on=true;d.t.classList.add('lift');d.g=makeGhost($('.art',d.t),x,y);document.body.classList.add('dragging');
 Z[zoneOf(d.id)].el.classList.add('ready')}
addEventListener('pointermove',e=>{if(!drag)return;drag.x=e.clientX;drag.y=e.clientY;
 if(!drag.on){const m=Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy);if(drag.pt=='touch'){if(m>10){clearTimeout(drag.tm);drag=null}}else if(m>5)begin(e.clientX,e.clientY);return}
 carry(drag.g,e.clientX,e.clientY);hover(drag.id,e.clientX,e.clientY)});
function hover(id,x,y){const z=zoneOf(id),el=Z[z].el,p=toPct(z,x,y);
 const sr=scene.getBoundingClientRect(),inScene=x>sr.left&&x<sr.right&&y>sr.top&&y<sr.bottom;
 el.classList.toggle('over',inScene);
 if(z=='bk'){const inb=insideBk(p);if(inb){const f=fitBk(p);markB.style.cssText=`left:${f.x}%;top:${f.y}%;opacity:1`}else markB.style.opacity=0}
 else{const s=nearestFree(insideRag(p)?p:{x:50,y:80});markR.style.cssText=`left:${s.x}%;top:${s.y}%;opacity:${inScene?1:0}`}}
addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;clearTimeout(d.tm);if(!d.on)return;finishDrag(d,e.clientX,e.clientY)});
addEventListener('pointercancel',()=>{if(!drag)return;const d=drag;drag=null;clearTimeout(d.tm);if(d.on)springBack(d)});
document.addEventListener('touchmove',e=>{if(drag&&drag.on&&e.cancelable)e.preventDefault()},{passive:false});
pal.addEventListener('contextmenu',e=>{if(e.pointerType=='touch'||drag)e.preventDefault()});
function cleanupDrag(d){d.t.classList.remove('lift');document.body.classList.remove('dragging');bk.classList.remove('over','ready');rag.classList.remove('over','ready');markB.style.opacity=0;markR.style.opacity=0}
function finishDrag(d,x,y){cleanupDrag(d);const sr=scene.getBoundingClientRect();
 if(x<sr.left||x>sr.right||y<sr.top||y>sr.bottom){springBack(d);return}
 const z=zoneOf(d.id),p=toPct(z,x,y);let pos;
 if(z=='bk'){pos=insideBk(p)?fitBk(p):autoPos('bk');const fin=finalPx(d.id,0);if(insideBk(p))pos=fitBk({x:p.x,y:p.y+fin.h/rect('bk').height*50})}
 else pos=nearestFree(insideRag(p)?p:{x:50,y:80});
 dropAt(d.id,d.g,pos)}
function springBack(d){const g=d.g,r=$('.art',d.t).getBoundingClientRect();cleanupDrag(d);
 const to={x:r.left+r.width/2,y:r.top+r.height/2};
 g.el.animate([{transform:g.el.style.transform},{transform:`translate3d(${to.x-g.w/2}px,${to.y-g.h/2}px,0) rotate(0deg) scale(1)`}],{duration:RMQ?1:300,easing:'cubic-bezier(.3,1.4,.5,1)'}).onfinish=()=>g.el.remove()}
/* the ghost drops onto the table, then the real thing lands */
function spriteW(id,vi){if(isDrink(id))return DW[VS.rec(id).v]*100*VS.sizeScale[vi%3];return foodOf(id).w}
function finalPx(id,vi){const z=zoneOf(id),w=rect(z).width*spriteW(id,vi)/100;let ar=1;
 if(isDrink(id)){const v=VS.ves(id);ar=(v.h+VS.TOP)/v.w}else{const im=$(`.treat[data-id="${id}"] .art`);ar=im&&im.naturalWidth?im.naturalHeight/im.naturalWidth:.85}
 return{w,h:w*ar}}
function dropAt(id,g,pos,from){const z=zoneOf(id),f=finalPx(id,0),px=toPx(z,pos),fin=f.w/g.w;
 const start=from||g.el.style.transform,cy=px.y-f.h/2;
 const end=`translate3d(${px.x-g.w/2}px,${cy-g.h/2}px,0) rotate(0deg) scale(${fin})`;
 const a=g.el.animate([{transform:start},{transform:end}],{duration:RMQ?1:from?460:170,easing:from?'cubic-bezier(.35,0,.6,1)':'ease-in'});
 a.onfinish=()=>{g.el.remove();commit(id,pos)}}
function commit(id,pos){if(isDrink(id)){openPending(id,pos);return}add(id,0,pos,1)}
/* + buttons / hints: the treat flies in an arc */
function quick(id,src){const tr=src.closest('.treat'),img=tr?$('.art',tr):null,z=zoneOf(id);
 const pos=autoPos(z);if(!img||RMQ){commit(id,pos);return}
 const from=img.getBoundingClientRect(),x=from.left+from.width/2,y=from.top+from.height/2;
 const g=makeGhost(img,x,y),f=finalPx(id,0),px=toPx(z,pos),fin=f.w/g.w,cy=px.y-f.h/2;
 const mid={x:(x+px.x)/2,y:Math.min(y,cy)-90},T=(q,s,rot)=>`translate3d(${q.x-g.w/2}px,${q.y-g.h/2}px,0) rotate(${rot}deg) scale(${s})`;
 g.el.animate([{transform:T({x,y},1,0)},{transform:T(mid,1.15,-8),offset:.5},{transform:T({x:px.x,y:cy},fin,0)}],{duration:560,easing:'ease-in-out'}).onfinish=()=>{g.el.remove();commit(id,pos)}}
pal.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.classList.contains('treat'))quick(e.target.dataset.id,e.target)});
/* ---------- sprites ---------- */
const imgSrc=id=>'img/'+IMG[id];
function mkSprite(l,mode){const id=l.id,dr=isDrink(id),el=document.createElement('div');el.className='bi '+(dr?'drk':'fd');el.dataset.u=l.u;
 const inn=document.createElement('div');inn.className='bi-in';el.append(inn);
 const sp={el,inn,l,st:null,q:null,z:zoneOf(id)};
 if(dr){sp.st=VS.make(id,l.vi,{instant:mode!='pending'});inn.append(sp.st.el);sp.st.el._sp=sp}
 else inn.innerHTML=`<img src="${imgSrc(id)}" alt="" draggable="false">`;
 const q=document.createElement('span');q.className='bi-q';el.append(q);sp.q=q;
 place2(sp,l.pos);Z[sp.z].items.append(el);sprites.set(l.u,sp);return sp}
function place2(sp,pos){sp.pos=pos;sp.el.style.left=pos.x+'%';sp.el.style.top=pos.y+'%';sp.el.style.zIndex=Math.round(pos.y*10);
 sp.el.style.setProperty('--rot',sp.z=='bk'?((pos.x*7+pos.y*3)%9-4.5).toFixed(1)+'deg':'0deg')}
const resize=(sp,vi)=>{sp.el.style.width=spriteW(sp.l.id,vi)+'%'};
function copies(sp,l){if(isDrink(l.id))return;const want=Math.min(2,l.qty-1);let c=$$('.bi-c',sp.el);
 while(c.length>want)c.pop().remove();
 while(c.length<want){const i=document.createElement('img');i.className='bi-c';i.src=imgSrc(l.id);i.alt='';i.draggable=false;sp.el.prepend(i);c.push(i)}
 c.forEach((i,k)=>{i.style.setProperty('--ox',(k?-24:22)+'%');i.style.setProperty('--oy',(k?-10:-13)+'%');i.style.setProperty('--r',(k?-7:6)+'deg')})}
function weightFor(l){const list=window.ISKAFE_WEIGHT_G&&window.ISKAFE_WEIGHT_G[l.id];return list&&Number.isFinite(list[l.vi])?list[l.vi]*l.qty:null}
function updateStackBadge(sp,l){
 const grams=weightFor(l),show=l.qty>1||grams!==null;
 sp.q.classList.toggle('on',show);
 if(!show){sp.q.replaceChildren();sp.q.removeAttribute('aria-label');return}
 const glyph=document.createElement('i');glyph.className='stack-glyph';glyph.setAttribute('aria-hidden','true');glyph.innerHTML='<b></b><b></b>';
 const count=document.createElement('b');count.className='stack-count';count.textContent=String(l.qty);
 sp.q.replaceChildren(glyph,count);
 if(grams!==null){const mass=document.createElement('small');mass.className='stack-mass';mass.textContent=window.iskafeFormatWeight?window.iskafeFormatWeight(grams,l.id):`${grams} g`;sp.q.append(mass)}
 sp.q.setAttribute('aria-label',`${l.qty} item${l.qty===1?'':'s'} stacked${grams!==null?`, ${window.iskafeFormatWeight(grams,l.id)} total`:''}`);
}
function update(sp,l){sp.l=l;resize(sp,l.vi);updateStackBadge(sp,l);copies(sp,l);
 if(sp.st&&sp.st.vi!=l.vi)VS.setOpt(sp.st,l.vi);
 if(l.pos&&(!sp.pos||sp.pos.x!=l.pos.x||sp.pos.y!=l.pos.y)&&!sp.el.classList.contains('focus'))place2(sp,l.pos)}
function land(sp,l){const f=foodOf(l.id),inn=sp.inn;inn.className='bi-in';void inn.offsetWidth;inn.classList.add('fx-'+f.k);
 inn.addEventListener('animationend',()=>inn.classList.remove('fx-'+f.k),{once:true});jolt(sp.z,f.wt);puff(sp,f);if(sp.st)VS.slosh(sp.st,(R()-.5)*8)}
function jolt(z,w){const el=z=='bk'?bkBody:ragSvg;el.style.setProperty('--jw',w);el.classList.remove('jolt');void el.offsetWidth;el.classList.add('jolt')}
function puff(sp,f){if(RMQ)return;const n=f.ps=='spark'?9:8,pos=sp.pos;
 for(let i=0;i<n;i++){const e=document.createElement('i');e.className='pf '+f.ps;const a=-Math.PI/2+(R()-.5)*2.6,d=18+R()*34;
  e.style.cssText=`left:${pos.x+(R()-.5)*8}%;top:${pos.y-1}%;--dx:${Math.cos(a)*d|0}px;--dy:${Math.sin(a)*d*.9|0}px;--rot:${R()*360|0}deg;background:${f.pc[i%f.pc.length]};color:${f.pc[i%f.pc.length]};animation-delay:${R()*.06}s`;
  if(f.ps=='spark')e.textContent='✦';Z[sp.z].items.append(e);setTimeout(()=>e.remove(),900)}}
function bump(sp,l){const f=foodOf(l.id),inn=sp.inn;inn.className='bi-in';void inn.offsetWidth;inn.classList.add('fx-'+f.k);inn.addEventListener('animationend',()=>inn.classList.remove('fx-'+f.k),{once:true});
 jolt(sp.z,f.wt*.7);puff(sp,f);sp.q.classList.remove('pop');void sp.q.offsetWidth;sp.q.classList.add('pop');if(sp.st)VS.slosh(sp.st,(R()-.5)*10)}
function remove(sp){sprites.delete(sp.l.u);if(sp.st)VS.destroy(sp.st);sp.el.classList.add('out');setTimeout(()=>sp.el.remove(),260)}
/* ---------- called by order.js whenever the cart changes ---------- */
function sync(){const seen=new Set();let n=0;
 cart.forEach(l=>{seen.add(l.u);let sp=sprites.get(l.u);const fresh=l.fresh;l.fresh=0;const z=zoneOf(l.id);
  if(l.pos&&z=='rag'&&l.narrow!==undefined&&NARROW.matches!=l.narrow){l.pos=null}
  if(!sp){if(!l.pos){l.pos=autoPos(z);l.narrow=NARROW.matches}
   if(fresh=='pour'&&pend){sp=adopt(l)}
   else{sp=mkSprite(l,'instant');resize(sp,l.vi);
    if(fresh=='set'){sp.el.classList.add('enter');sp.el.style.setProperty('--dl',(n*.09)+'s');setTimeout(()=>{sp.el.classList.remove('enter');land(sp,l)},RMQ?0:n*90+260);n++}
    else if(fresh)land(sp,l)}}
  else if(!l.pos){l.pos=autoPos(z);l.narrow=NARROW.matches}
  if(l.narrow===undefined)l.narrow=NARROW.matches;update(sp,l);if(l.bump){l.bump=0;bump(sp,l)}});
 for(const sp of [...sprites.values()])if(!seen.has(sp.l.u)&&sp!==(pend&&pend.sp))remove(sp);
 $('.bkempty',scene).hidden=cart.some(l=>zoneOf(l.id)=='bk');
 $('.raglbl',scene).hidden=cart.some(l=>zoneOf(l.id)=='rag')||!!pend}
/* ---------- drinks: cup lands on the rag → small popup → auto-pour ---------- */
function openPending(id,pos){if(pend)cancelPending(true);
 const l={u:'p'+(++pcount),id,vi:0,qty:1,pos},sp=mkSprite(l,'pending');resize(sp,0);sp.el.classList.add('pending');
 pend={id,sp,pos,hot:true,size:0};land(sp,l);renderPop();pop.hidden=false;pop.classList.remove('in');void pop.offsetWidth;pop.classList.add('in');
 $('.raglbl',scene).hidden=true;setTimeout(()=>{const b=$('[data-d="pour"]',pop);b&&b.focus({preventScroll:true})},80)}
function renderPop(){const p=byId[pend.id],iced=!pend.hot;
 pop.innerHTML=`<div class="dp-h"><b>${p.name}</b><span class="dp-t" role="group" aria-label="Hot or iced"><button data-d="hot" class="${iced?'':'on'}">☕ Hot</button><button data-d="iced" class="${iced?'on':''}">🧊 Iced</button></span><button class="dp-x" data-d="cancel" aria-label="Cancel">✕</button></div><div class="dp-s" role="group" aria-label="Size">${p.v.slice(0,3).map((v,k)=>{const w=v[0].split(' ');return`<button data-d="size" data-k="${k}" class="${pend.size==k?'on':''}"><b>${w[0]}</b><em>${w[1]} oz</em><small>${peso(p.v[(iced?3:0)+k][1])}</small></button>`}).join('')}</div><button class="btn dp-go" data-d="pour">Pour it! 🫗</button>`}
function applyPend(){const vi=(pend.hot?0:3)+pend.size;pend.sp.l.vi=vi;resize(pend.sp,vi);VS.setOpt(pend.sp.st,vi)}
pop.addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b||!pend)return;const k=b.dataset.d;
 if(k=='hot'||k=='iced'){pend.hot=k=='hot';applyPend();renderPop();return}
 if(k=='size'){pend.size=+b.dataset.k;applyPend();renderPop();return}
 if(k=='cancel'){cancelPending();return}
 if(k=='pour')confirmPending()});
addEventListener('keydown',e=>{if(e.key=='Escape'&&pend)cancelPending()});
function dropPending(){const sp=pend.sp;pend=null;pop.hidden=true;sprites.delete(sp.l.u);if(sp.st)VS.destroy(sp.st);sp.el.classList.add('out');setTimeout(()=>sp.el.remove(),260)}
function cancelPending(quiet){if(!pend)return;dropPending();if(!quiet)sync()}
function confirmPending(){const vi=(pend.hot?0:3)+pend.size,id=pend.id,pos=pend.pos;
 const dup=cart.find(c=>c.id==id&&c.vi==vi);
 if(dup){dropPending();add(id,vi);return}
 pop.hidden=true;add(id,vi,pos,'pour')}
function adopt(l){const sp=pend.sp;sprites.delete(sp.l.u);sp.l=l;sprites.set(l.u,sp);sp.el.dataset.u=l.u;sp.el.classList.remove('pending');pend=null;
 sp.el.classList.add('focus','pouring');Z.rag.items.classList.add('busy');sp.el.style.zIndex=999;
 VS.setOpt(sp.st,l.vi);resize(sp,l.vi);
 const done=()=>{sp.el.classList.remove('focus');Z.rag.items.classList.remove('busy');setTimeout(()=>{sp.el.classList.remove('pouring');place2(sp,l.pos);jolt('rag',.7)},RMQ?0:650)};
 sp.el.style.left=(NARROW.matches?'40%':'38%');sp.el.style.top=(NARROW.matches?'92%':'88%');
 VS.start(sp.st,done);return sp}
/* touch the liquid: stir it with the pointer */
let lastStir=0;
Z.rag.items.addEventListener('pointermove',e=>{const d=e.target.closest('.dr');if(!d||!d._sp||!d._sp.st)return;const st=d._sp.st;if(!st.done&&!st.tl&&!st.L[0].amt)return;
 const now=performance.now();if(now-lastStir<30)return;lastStir=now;const r=d.getBoundingClientRect();
 VS.stir(st,clamp((e.clientX-r.left)/r.width,.1,.9),clamp(e.movementX*.7,-14,14));VS.slosh(st,clamp(e.movementX*.012,-.5,.5))});
return{treat,thumbOf,sync,quick,sprites}})();
