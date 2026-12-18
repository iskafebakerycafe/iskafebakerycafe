/* Iskafe menu book — browse-only product pages. All ordering happens at Jeanelle's cashier. */
(()=>{
const E=window.EXP={cart:[],pi:0,phase:'book',reduce:matchMedia('(prefers-reduced-motion:reduce)').matches};
const single=()=>matchMedia('(max-width:820px)').matches;
E.cafeFirst=new URLSearchParams(location.search).get('scene')==='cafe';
const [pgL,pgR]=['pgL','pgR'].map(i=>document.getElementById(i));
const leaf=$('#leaf'),lf=$('#lf'),lb=$('#lb'),cast=$('#cast'),book=$('#book'),table=$('#table');
const lookEls=[table,document.getElementById('bookwrap'),book];
let busy=false,lookX=0,lookY=0,targetX=0,targetY=0,lookRAF=0;

/* Cart is intentionally empty while browsing. The cashier owns ordering. */
const line=id=>E.cart.find(l=>l.id==id);
const count=()=>E.cart.reduce((s,l)=>s+l.qty,0);
const plain=()=>E.cart.reduce((s,l)=>s+byId[l.id].v[l.vi][1]*l.qty,0);
const okv=c=>c.vi==0||(byId[c.id].cat=='drink'&&c.vi==3);
const matchSet=()=>SETS.find(s=>s.items.length==E.cart.length&&s.items.every(i=>E.cart.some(c=>c.id==i&&c.qty==1&&okv(c))));
const setTot=s=>s.price+E.cart.reduce((a,c)=>a+(c.vi==3?byId[c.id].v[3][1]-byId[c.id].v[0][1]:0),0);
E.total=()=>{const s=matchSet();return s?setTot(s):plain()};
E.count=count;
E.onCart=null;
E.setCart=c=>{E.cart=c.map(l=>({id:l.id,vi:l.vi,qty:l.qty}));E.onCart&&E.onCart()};

/* ---------- printed menu content: product details and prices only, no add/order controls ---------- */
const lab=t=>t.split(' · ')[0];
const pic=p=>{
 if(!IMG[p.id])return `<span class="pic emo">${p.e}</span>`;
 const src=`img/${IMG[p.id]}`;
 const extrusion=Array.from({length:4},(_,i)=>`<img class="pic3d-layer" src="${src}" alt="" loading="lazy" decoding="async" style="--depth:${(i+1)*1.75}" aria-hidden="true">`).join('');
 return `<span class="pic3d-stage" aria-hidden="true"><span class="pic3d-object">${extrusion}<img class="pic pic3d-front" src="${src}" alt=""></span></span>`;
};
function weightEntries(p){
 const weights=window.ISKAFE_WEIGHT_G&&window.ISKAFE_WEIGHT_G[p.id];
 if(!weights||!window.iskafeFormatWeight)return [];
 return weights.map((grams,i)=>({label:p.v[i]?.[0]||'Portion',grams:window.iskafeFormatWeight(grams,p.id)}));
}
function weightInfo(p){
 const entries=weightEntries(p);
 if(entries.length){
  const labels=entries.map(v=>`<span>${lab(v.label)} · <b>${v.grams}</b></span>`).join('');
  return `<p class="weight-note"><b>PORTION WEIGHT</b>${labels}</p>`;
 }
 return p.cat==='drink'?'':`<p class="weight-note unit-note"><b>WEIGHT</b><span>Gram weight not listed · sold by piece or serving</span></p>`;
}
function item(p,lo=0,hi=p.v.length){
 const prices=p.v.slice(lo,hi).map(v=>`<span class="price-chip"><span>${lab(v[0])}</span><b>${peso(v[1])}</b></span>`).join('');
 return `<article class="it menu-pick" data-product="${p.id}" tabindex="0" role="button" aria-haspopup="dialog" aria-label="View ${p.name} details">${pic(p)}<div class="tx"><h4>${p.name}${p.en?` <em>${p.en}</em>`:''}</h4><p>${p.desc}</p><div class="price-list">${prices}</div>${weightInfo(p)}</div><span class="pick-cue" aria-hidden="true">Explore ↗</span></article>`;
}
const head=(t,s)=>`<div class="pgh"><h3>${t}</h3><p>${s}</p></div>`;
const setWeightInfo=s=>s.items.flatMap(id=>{const p=byId[id];if(p.cat==='drink')return [];const w=weightEntries(p);return [`${p.name} · ${w.length?w.map(v=>v.grams).join(' / '):'Gram weight not listed'}`]});
const setCard=s=>`<article class="set menu-pick" data-set="${s.id}" tabindex="0" role="button" aria-haspopup="dialog" aria-label="View ${s.name} details"><div class="sarts">${s.items.map(i=>pic(byId[i])).join('<i>+</i>')}</div><div class="tx"><h4>${s.name}</h4><p class="sl">${setLine(s)}</p>${setWeightInfo(s).length?`<p class="weight-note"><b>PORTION WEIGHT</b>${setWeightInfo(s).map(v=>`<span>${v}</span>`).join('')}</p>`:''}<p>${s.desc}</p><b class="sp">${peso(s.price)}</b></div><span class="pick-cue" aria-hidden="true">Explore ↗</span></article>`;
const PAGES=[
 ()=>head('Pastries','Panaderia Favorites · Portions in grams (g) · ≈ means approximate')+`<div class="items">${MENU.filter(p=>p.cat=='pastry').map(p=>item(p)).join('')}</div>`,
 ()=>head('Desserts','Matamis at Merienda · Serving weights in grams (g) · ≈ means approximate')+`<div class="items">${MENU.filter(p=>p.cat=='dessert').map(p=>item(p)).join('')}</div>`,
 ()=>head('Kape at Inumin','Mainit · Hot · Munti 12 oz, Medya 16 oz, Tandayag 20 oz')+`<div class="items">${MENU.filter(p=>p.cat=='drink').map(p=>item(p,0,3)).join('')}</div>`,
 ()=>head('Kape at Inumin','Malamig · Iced · Munti 12 oz, Medya 16 oz, Tandayag 20 oz')+`<div class="items">${MENU.filter(p=>p.cat=='drink').map(p=>item(p,3,6)).join('')}</div>`,
 ()=>head('Iscombo Sets','Merienda trios, one friendly price')+`<div class="items sets">${SETS.slice(0,2).map(setCard).join('')}</div>`,
 ()=>`<div class="items sets">${setCard(SETS[2])}</div><aside class="book-note"><b>Handa ka na?</b><p>Kapag napili mo na ang paborito mong merienda, ibaba ang menu at dumiretso sa cashier. Doon natin ilalagay ang order mo.</p></aside>`
];
/* Build each printed spread once. Page turns reuse the cached markup instead of
   rebuilding every product card and image string on each flip. */
const PAGE_HTML=PAGES.map(make=>make());
const PSEC=['pastries','desserts','drinks','drinks','sets','sets'];
const pg=i=>i<0||i>5?'<div class="pgc blank"></div>':`<div class="pgc ${i%2?'pgr':'pgl'}" data-who-sec="${PSEC[i]}">${PAGE_HTML[i]}<div class="pf">${i+1}</div></div>`;

/* ---------- reading camera: gentle cursor parallax across the tabletop and book ---------- */
function setLook(){
 lookX+=(targetX-lookX)*.095;lookY+=(targetY-lookY)*.095;
 const lx=lookX.toFixed(3),ly=lookY.toFixed(3);
 for(const el of lookEls){el.style.setProperty('--look-x',lx);el.style.setProperty('--look-y',ly)}
 if(Math.abs(targetX-lookX)>.002||Math.abs(targetY-lookY)>.002)lookRAF=requestAnimationFrame(setLook);else lookRAF=0;
}
addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||E.phase!=='book')return;
 targetX=Math.max(-1,Math.min(1,(e.clientX/innerWidth-.5)*2));
 targetY=Math.max(-1,Math.min(1,(e.clientY/innerHeight-.5)*2));
 if(!lookRAF)lookRAF=requestAnimationFrame(setLook);
});
addEventListener('blur',()=>{targetX=targetY=0;if(!lookRAF)lookRAF=requestAnimationFrame(setLook)});

/* ---------- render (re-draws visible page(s), keeps scroll + keyboard focus) ---------- */
function render(){
 const f=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.k;
 const sc=[...book.querySelectorAll('.pg .pgc')].map(e=>e.scrollTop);
 if(single()){pgR.innerHTML=pg(E.pi);pgL.innerHTML=''}else{pgL.innerHTML=pg(E.pi);pgR.innerHTML=pg(E.pi+1)}
 book.querySelectorAll('.pg .pgc').forEach((e,k)=>e.scrollTop=sc[k]||0);
 if(f){const n=book.querySelector(`.pg [data-k="${f}"]`);n&&!n.disabled&&n.focus({preventScroll:true})}
 const cat=E.pi>>1;
 $$('#tabs button').forEach(b=>{b.classList.toggle('on',+b.dataset.cat==cat);b.setAttribute('aria-current',+b.dataset.cat==cat?'page':'false')});
 $('#tinfo').textContent='Browse the menu, then place your order at the cashier.';
 $('#prev').disabled=E.pi<=0;$('#next').disabled=E.pi>=(single()?5:4);
}
E.refresh=render;

/* ---------- page turning ---------- */
const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
const anim=(d,fn)=>new Promise(r=>{const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/d);fn(k);k<1?requestAnimationFrame(f):r()})(t0)});
function setLeaf(a,sg){
 const sh=Math.sin(-a*Math.PI/180);
 leaf.style.transform=`rotateY(${a}deg) rotateX(${(sh*2.4).toFixed(2)}deg) translateZ(1px)`;
 leaf.style.setProperty('--sh',sh.toFixed(3));leaf.style.setProperty('--hl',(50+Math.cos(a*Math.PI/180)*45).toFixed(1)+'%');
 if(sg){leaf.style.opacity=Math.max(0,Math.min(1,(112+a)/36));cast.style.opacity=0}
 else{cast.style.opacity=(sh*.55).toFixed(3);cast.style.left=a<-90?'0':'50%';cast.style.setProperty('--dir',a<-90?'270deg':'90deg')}
}
async function flip(dir,dur){
 const sg=single(),from=E.pi,to=from+dir*(sg?1:2);
 if(to<0||to>5||busy)return;
 busy=true;book.classList.add('flipping');
 if(E.reduce){E.pi=to;render();book.classList.remove('flipping');busy=false;return}
 let a0,a1;
 if(!sg){
  if(dir>0){pgL.innerHTML=pg(from);pgR.innerHTML=pg(to+1);lf.innerHTML=pg(from+1);lb.innerHTML=pg(to);a0=0;a1=-180}
  else{pgL.innerHTML=pg(to);pgR.innerHTML=pg(from+1);lf.innerHTML=pg(to+1);lb.innerHTML=pg(from);a0=-180;a1=0}
 }else{
  if(dir>0){pgR.innerHTML=pg(to);lf.innerHTML=pg(from);a0=0;a1=-112}
  else{pgR.innerHTML=pg(from);lf.innerHTML=pg(to);a0=-112;a1=0}
  lb.innerHTML=pg(-1);
 }
 leaf.classList.toggle('one',sg);setLeaf(a0,sg);leaf.hidden=false;
 await anim(dur,k=>setLeaf(a0+(a1-a0)*ease(k),sg));
 E.pi=to;render();leaf.hidden=true;cast.style.opacity=0;book.classList.remove('flipping');busy=false;
}
async function goPage(t){
 if(busy)return;const sg=single();t=sg?t:t&~1;const n=Math.abs(t-E.pi)/(sg?1:2);
 for(let i=0;i<n;i++)await flip(t>E.pi?1:-1,n>1?760:1150);
}
const goCat=c=>goPage(c*2);E.goCat=goCat;E.busy=()=>busy;
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(b)goCat(+b.dataset.cat)});
$('#prev').onclick=()=>flip(-1,1150);$('#next').onclick=()=>flip(1,1150);
addEventListener('keydown',e=>{if(E.phase!=='book'||document.getElementById('productModal')&&!document.getElementById('productModal').hidden||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='ArrowRight')flip(1,1150);if(e.key==='ArrowLeft')flip(-1,1150)});
let swx=null;book.addEventListener('pointerdown',e=>{swx=e.pointerType==='touch'?e.clientX:null});
book.addEventListener('pointerup',e=>{if(swx==null)return;const d=e.clientX-swx;swx=null;if(Math.abs(d)>70)flip(d<0?1:-1,1000)});
let wasSingle=single();addEventListener('resize',()=>{const s=single();if(s!==wasSingle&&!busy){wasSingle=s;if(!s)E.pi&=~1;render()}});


/* ---------- immersive 3D product / set viewer ---------- */
const productModal=document.getElementById('productModal');
const pmBody=document.getElementById('pmBody');
const pmClose=document.getElementById('pmClose');
let modalTrigger=null, modalStage=null, modalRotor=null, dragging=false, lastRotation={x:-7,y:16};
const htmlSafe=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const productImage=id=>IMG[id]?`img/${IMG[id]}`:'';
function depthImageStack(src, layers=8){
 if(!src)return '';
 return `<div class="pm-depth-stack" aria-hidden="true">${Array.from({length:layers},(_,i)=>`<img class="pm-layer" src="${src}" alt="" style="--layer:${layers-i}">`).join('')}</div>`;
}
function singleObjectMarkup(p){
 const src=productImage(p.id);
 return src
  ? `<div class="pm-rotor" id="pmRotor"><div class="pm-object">${depthImageStack(src,9)}<img class="pm-front" src="${src}" alt=""></div></div>`
  : `<div class="pm-rotor" id="pmRotor"><div class="pm-emoji-object">${htmlSafe(p.e)}</div></div>`;
}
function setObjectMarkup(set){
 const pieces=set.items.map((id,i)=>{
  const p=byId[id],src=productImage(id);
  return src
   ? `<div class="pm-set-piece piece-${i+1}"><div class="pm-piece-object">${depthImageStack(src,5)}<img class="pm-front" src="${src}" alt=""></div></div>`
   : `<div class="pm-set-piece piece-${i+1}"><span class="pm-emoji-object">${htmlSafe(p.e)}</span></div>`;
 }).join('');
 return `<div class="pm-rotor" id="pmRotor"><div class="pm-bundle">${pieces}</div></div>`;
}
function productWeight(p){
 const entries=weightEntries(p);
 if(entries.length)return `Portion weights · ${entries.map(v=>`${v.label}: ${v.grams}`).join(' · ')}${entries.some(v=>v.grams.startsWith('≈'))?' (≈ approximate serving weight)':''}`;
 return p.cat==='drink'?'Made fresh to order':'Gram weight not listed; sold by piece or serving.';
}
function openProduct(type,id,trigger){
 if(!productModal||!pmBody)return;
 let title='',eyebrow='',description='',visual='',meta='',details='',price='';
 if(type==='set'){
  const set=SETS.find(s=>s.id===id);if(!set)return;
  title=set.name;eyebrow='ISKAFE · ISCOMBO COLLECTION';description=set.desc;
  visual=setObjectMarkup(set);price=peso(set.price);
  meta=`<div class="pm-includes"><span class="pm-label">Inside this set · solid-food weights</span><div class="pm-included-list">${set.items.map(itemId=>{const p=byId[itemId],w=weightEntries(p);const unit=p.cat==='drink'?'':` · ${w.length?w.map(v=>v.grams).join(' / '):'Gram weight not listed'}`;return `<span>${htmlSafe(p.name)}${unit}</span>`}).join('')}</div></div>`;
  details=`<div class="pm-price-block"><span class="pm-label">Set price</span><strong>${price}</strong><small>Three merienda favorites, together.</small></div>`;
 }else{
  const p=MENU.find(v=>v.id===id);if(!p)return;
  title=p.name;eyebrow=`ISKAFE · ${p.cat.toUpperCase()} COLLECTION`;
  description=p.desc;visual=singleObjectMarkup(p);
  const weights=weightEntries(p);
  const priceRows=p.v.map((v,i)=>`<div class="pm-price-row"><span>${htmlSafe(v[0])}${weights[i]?`<small class="pm-weight-chip">${weights[i].grams}</small>`:''}</span><b>${peso(v[1])}</b></div>`).join('');
  meta=`<div class="pm-variants"><span class="pm-label">Available portions & weights (g)</span>${priceRows}</div>`;
  details=`<p class="pm-note">${htmlSafe(productWeight(p))}</p>`;
 }
 pmBody.innerHTML=`
  <div class="pm-layout">
   <div class="pm-visual-column">
    <div class="pm-stage" id="pmStage" tabindex="0" role="group" aria-label="Three-dimensional product view. Drag to rotate, or use the arrow keys.">
     <div class="pm-aura"></div><div class="pm-orbit orbit-one"></div><div class="pm-orbit orbit-two"></div>
     <div class="pm-pedestal"><i></i><b></b></div>
     ${visual}
     <span class="pm-stage-tag">DRAG TO TURN</span>
    </div>
    <p class="pm-stage-caption">A closer look at your merienda</p>
   </div>
   <div class="pm-copy">
    <p class="pm-eyebrow">${eyebrow}</p>
    <h2 id="pmTitle">${htmlSafe(title)}</h2>
    <p class="pm-description">${htmlSafe(description)}</p>
    ${meta}${details}
    <div class="pm-footnote"><span class="pm-rule"></span><span>Filipino comfort, freshly served.</span><span class="pm-rule"></span></div>
   </div>
  </div>`;
 productModal.hidden=false;productModal.setAttribute('aria-hidden','false');
 document.body.classList.add('product-open');
 modalTrigger=trigger||document.activeElement;
 modalStage=document.getElementById('pmStage');modalRotor=document.getElementById('pmRotor');
 dragging=false;lastRotation={x:-7,y:16};
 if(modalRotor)modalRotor.style.transform='rotateX(-7deg) rotateY(16deg)';
 pmClose&&pmClose.focus({preventScroll:true});
}
function closeProduct(){
 if(!productModal||productModal.hidden)return;
 productModal.hidden=true;productModal.setAttribute('aria-hidden','true');document.body.classList.remove('product-open');
 modalStage=null;modalRotor=null;dragging=false;
 if(modalTrigger&&modalTrigger.isConnected)modalTrigger.focus({preventScroll:true});
 modalTrigger=null;
}
function applyProductRotation(x,y){
 if(!modalRotor)return;
 lastRotation={x:Math.max(-25,Math.min(25,x)),y:Math.max(-42,Math.min(42,y))};
 modalRotor.style.transform=`rotateX(${lastRotation.x.toFixed(1)}deg) rotateY(${lastRotation.y.toFixed(1)}deg)`;
}
book.addEventListener('click',event=>{
 const product=event.target.closest('[data-product]');
 const set=event.target.closest('[data-set]');
 const pick=product||set;if(!pick)return;
 event.preventDefault();
 openProduct(product?'product':'set',product?product.dataset.product:set.dataset.set,pick);
});
book.addEventListener('keydown',event=>{
 if(!['Enter',' '].includes(event.key))return;
 const pick=event.target.closest('[data-product],[data-set]');if(!pick)return;
 event.preventDefault();
 openProduct(pick.hasAttribute('data-product')?'product':'set',pick.dataset.product||pick.dataset.set,pick);
});
productModal.addEventListener('click',event=>{if(event.target===productModal||event.target.closest('[data-product-close]'))closeProduct()});
pmClose&&pmClose.addEventListener('click',closeProduct);
productModal.addEventListener('pointerdown',event=>{if(!modalStage||!modalRotor||!modalStage.contains(event.target))return;dragging=true;modalStage.setPointerCapture?.(event.pointerId)});
productModal.addEventListener('pointermove',event=>{
 if(!modalStage||!modalRotor||!modalStage.contains(event.target))return;
 if(!dragging&&event.pointerType!=='mouse')return;
 const rect=modalStage.getBoundingClientRect();
 const nx=Math.max(-1,Math.min(1,(event.clientX-rect.left)/rect.width*2-1));
 const ny=Math.max(-1,Math.min(1,(event.clientY-rect.top)/rect.height*2-1));
 applyProductRotation(-7-ny*19,16+nx*29);
});
const releaseProductDrag=()=>{dragging=false};
productModal.addEventListener('pointerup',releaseProductDrag);productModal.addEventListener('pointercancel',releaseProductDrag);
productModal.addEventListener('pointerleave',()=>{if(!dragging)applyProductRotation(-7,16)});
productModal.addEventListener('keydown',event=>{
 if(!modalStage||!modalStage.contains(event.target))return;
 if(event.key==='ArrowLeft')applyProductRotation(lastRotation.x,lastRotation.y-8);
 else if(event.key==='ArrowRight')applyProductRotation(lastRotation.x,lastRotation.y+8);
 else if(event.key==='ArrowUp')applyProductRotation(lastRotation.x-6,lastRotation.y);
 else if(event.key==='ArrowDown')applyProductRotation(lastRotation.x+6,lastRotation.y);
});
addEventListener('keydown',event=>{if(event.key==='Escape'&&productModal&&!productModal.hidden)closeProduct()});

render();
})();
