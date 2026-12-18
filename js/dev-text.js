/* Iskafe dev page: drag-to-explain text.
   Every explanation (how Iskafe is built, what inspired it, the thank-you) is split into words.
   - Move the mouse over the text: nearby words swell like a soft lens.
   - Press and drag across words: they light up like a highlighter and zoom big, peaking right under your pointer, while the rest of the text dims and sparkles trail behind.
   - Click a word (or tap on touch screens): its whole sentence lights up.
   Highlights stay until you press elsewhere, press Esc, or the slide changes. */
(()=>{
const TARGETS='#bt,.info .sub,#cap,#dt,#topicKicker,#topicTitle,#topicText';
const SKIP=new Set(['CODE','BUTTON','CANVAS','SCRIPT','STYLE','SELECT','INPUT','TEXTAREA']);
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const R=84;                                   /* lens radius in px */
const q=(s,r=document)=>[...r.querySelectorAll(s)];
let wrapping=false,wrapQueued=0,cache=null,drag=null,hlSet=[];

function wrapNode(root){
  const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(n){
    if(!n.nodeValue.trim())return NodeFilter.FILTER_REJECT;
    for(let p=n.parentNode;p&&p!==root.parentNode;p=p.parentNode){if(p.nodeType===1&&(SKIP.has(p.tagName)||p.classList.contains('wd')||p.classList.contains('dv-hint')))return NodeFilter.FILTER_REJECT}
    return NodeFilter.FILTER_ACCEPT}});
  const nodes=[];while(tw.nextNode())nodes.push(tw.currentNode);
  for(const n of nodes){
    const frag=document.createDocumentFragment();
    for(const part of n.nodeValue.split(/(\s+)/)){
      if(!part)continue;
      if(/^\s+$/.test(part)){frag.append(document.createTextNode(part));continue}
      const s=document.createElement('span');s.className='wd';s.textContent=part;frag.append(s);
    }
    n.parentNode.replaceChild(frag,n);
  }
}
function wrapAll(){
  wrapping=true;mo.disconnect();
  q(TARGETS).forEach(wrapNode);
  q(TARGETS).forEach(el=>{el.classList.add('dvt');mo.observe(el,{childList:true,subtree:true,characterData:true})});
  wrapping=false;cache=null;
}
const mo=new MutationObserver(()=>{if(wrapping)return;cancelAnimationFrame(wrapQueued);wrapQueued=requestAnimationFrame(()=>{clearHL(true);wrapAll()})});
wrapAll();
/* targets that appear later (the topic panel is un-hidden after the first drive) are picked up by the observer on #topicText; re-scan occasionally for any new target */
setInterval(()=>{if(q('.dvt').length!==q(TARGETS).length)wrapAll()},1200);

/* ---------- geometry cache (invalidated on scroll / resize / content change) ---------- */
function base(el){                              /* rect that ignores transforms, so zoomed words never feed back into hit-testing */
  const op=el.offsetParent;
  if(!op||op===document.body||op===document.documentElement)return el.getBoundingClientRect();
  const r=op.getBoundingClientRect(),l=r.left+op.clientLeft+el.offsetLeft-op.scrollLeft,t=r.top+op.clientTop+el.offsetTop-op.scrollTop;
  return{left:l,top:t,right:l+el.offsetWidth,bottom:t+el.offsetHeight,width:el.offsetWidth,height:el.offsetHeight};
}
function words(container){
  if(cache&&cache.c===container)return cache.w;
  let line=-1,lt=-1e9;
  const w=q('.wd',container).map(el=>{const r=base(el);
    if(r.top>lt+r.height*.6){line++;lt=r.top}
    return{el,x:r.left+r.width/2,y:r.top+r.height/2,l:r.left,r:r.right,t:r.top,b:r.bottom,w:r.width,line}});
  cache={c:container,w};return w;
}
const bust=()=>{cache=null};
addEventListener('resize',bust);addEventListener('scroll',bust,true);

/* ---------- lens (hover) ---------- */
let mx=-999,my=-999,lensRAF=0,lensOn=null,lit=new Set();
function lens(){
  lensRAF=0;
  const c=lensOn;const next=new Set();
  if(c&&!RM){
    for(const w of words(c)){
      if(w.el.classList.contains('hl'))continue;
      const dx=Math.max(w.l-mx,0,mx-w.r),dy=Math.max(w.t-my,0,my-w.b),d=Math.hypot(dx,dy);
      if(d<R){const k=(1-d/R);w.el.style.setProperty('--k',(k*k*(3-2*k)).toFixed(3));next.add(w.el)}
    }
  }
  for(const el of lit)if(!next.has(el))el.style.removeProperty('--k');
  lit=next;
}
const queueLens=()=>{if(!lensRAF)lensRAF=requestAnimationFrame(lens)};

/* ---------- drag highlight: highlighter + big zoom that peaks under the pointer ---------- */
let autoScroll=0,lastY=0,fx=null,spot=null,lastSpark=0;
function ensureFx(){
  if(fx)return;
  fx=document.createElement('div');fx.className='dv-fx';fx.setAttribute('aria-hidden','true');
  spot=document.createElement('i');spot.className='dv-spot';fx.append(spot);document.body.append(fx);
}
function clearVars(el){el.classList.remove('hl','hl-head','hl-in','hl-settle');['--s','--tx','--ty','--dl'].forEach(v=>el.style.removeProperty(v))}
function clearHL(instant){
  for(const el of hlSet){clearVars(el);if(instant)el.style.transition='none'}
  if(instant)requestAnimationFrame(()=>hlSet.forEach(el=>el.style.transition=''));
  q('.dvt.dv-focus').forEach(c=>c.classList.remove('dv-focus'));
  if(spot)spot.classList.remove('on');
  hlSet=[];
}
/* list = [{el,i,w,line,l,r}] contiguous in reading order; head = global index of the word under the pointer */
function paint(list,head,ws,container,final){
  const keep=new Set(list.map(w=>w.el));
  for(const el of hlSet)if(!keep.has(el))clearVars(el);
  const prev=new Set(hlSet);
  const lines=new Map();list.forEach(w=>{(lines.get(w.line)||lines.set(w.line,[]).get(w.line)).push(w)});
  const cb=container.getBoundingClientRect(),cl=cb.left-2,cr=cb.right+2;
  for(const g of lines.values()){
    /* zoom profile: peak at the head word, a clear plateau everywhere else */
    const peak=final?.12:.36,plat=final?.18:.13;
    const sc=g.map(w=>1+plat+(RM?0:peak*Math.exp(-Math.abs(w.i-head)/2.1)));
    let E=g.reduce((n,w,k)=>n+(sc[k]-1)*w.w,0);
    const L=g[0].l,Rr=g[g.length-1].r,slack=Math.max(0,cr-Rr)+Math.max(0,L-cl);
    /* keep the zoom from spilling far out of the text box, but never below a clearly visible minimum */
    const cap=Math.max(slack+(Rr-L)*.1,(Rr-L)*.14);
    let f=1;if(E>cap){f=Math.max(.45,cap/E);for(let k=0;k<sc.length;k++)sc[k]=1+(sc[k]-1)*f;E=g.reduce((n,w,k)=>n+(sc[k]-1)*w.w,0)}
    let shift=-E/2;shift=Math.max(shift,cl-L);shift=Math.min(shift,cr-(Rr+E));if(cr-(Rr+E)<cl-L)shift=-E/2;
    let pre=0;
    g.forEach((w,k)=>{
      const e=(sc[k]-1)*w.w,tx=shift+pre+e/2;pre+=e;
      const el=w.el,d=Math.abs(w.i-head);
      el.style.setProperty('--s',sc[k].toFixed(3));el.style.setProperty('--tx',tx.toFixed(1)+'px');
      el.style.setProperty('--ty',(-(RM?0:3+9*Math.exp(-d/2)))+'px');
      if(!prev.has(el)){el.style.setProperty('--dl',Math.min(d*18,200)+'ms');el.classList.add('hl-in')}else if(!el.classList.contains('hl-settle'))el.style.removeProperty('--dl');
      el.classList.add('hl');el.classList.toggle('hl-head',w.i===head&&!final);
    });
  }
  container.classList.add('dv-focus');
  hlSet=list.map(w=>w.el);
}
/* pop + sparkles + soft spotlight under the pointer while dragging */
function juice(x,y,head){
  ensureFx();
  spot.style.transform=`translate(${(x-90).toFixed(0)}px,${(y-90).toFixed(0)}px)`;spot.classList.add('on');
  const now=performance.now();if(RM||now-lastSpark<55)return;lastSpark=now;
  const sp=document.createElement('i');sp.className='dv-sp';sp.textContent=Math.random()<.65?'✦':'✿';
  const a=Math.random()*6.283,d=18+Math.random()*26;
  sp.style.cssText=`left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--dx:${(Math.cos(a)*d).toFixed(0)}px;--dy:${(Math.sin(a)*d-18).toFixed(0)}px;--r:${((Math.random()-.5)*200).toFixed(0)}deg;--z:${(10+Math.random()*9).toFixed(0)}px`;
  fx.append(sp);sp.addEventListener('animationend',()=>sp.remove());
}
function select(d,x,y){
  const n=nearest(d.ws,x,y);if(!n)return;
  const b=d.ws.indexOf(n),lo=Math.min(d.a,b),hi=Math.max(d.a,b);
  paint(d.ws.slice(lo,hi+1).map((w,k)=>({...w,i:lo+k})),b,d.ws,d.c,false);
  if(!d.last||d.last!==b){d.last=b;juice(x,y,b)}else juice(x,y,b);
}
function nearest(ws,x,y){
  let best=null,bd=1e9;
  for(const w of ws){
    if(y>=w.t-3&&y<=w.b+3&&x>=w.l-3&&x<=w.r+3)return w;
    const dx=Math.max(w.l-x,0,x-w.r),dy=Math.max(w.t-y,0,y-w.b),d=dy*3+dx;      /* prefer the same line */
    if(d<bd){bd=d;best=w}
  }
  return best;
}
function sentence(el,container){
  const ws=q('.wd',container),i=ws.indexOf(el);if(i<0)return[];
  const end=t=>/[.!?…]["')\]]*$/.test(t);
  let a=i,b=i;
  while(a>0&&!end(ws[a-1].textContent))a--;
  while(b<ws.length-1&&!end(ws[b].textContent))b++;
  return[a,b];
}

document.addEventListener('pointerdown',e=>{
  const w=e.target.closest&&e.target.closest('.wd');
  if(e.button!==0&&e.pointerType==='mouse')return;
  if(!w){if(hlSet.length)clearHL();return}
  const c=w.closest('.dvt');if(!c)return;
  clearHL();bust();
  const ws=words(c);
  const idx=ws.findIndex(x=>x.el===w);
  drag={c,ws,a:idx,moved:false,x0:e.clientX,y0:e.clientY,touch:e.pointerType==='touch',id:e.pointerId};
  if(!drag.touch){document.body.classList.add('dv-drag');try{c.setPointerCapture&&0}catch(_){}}
},true);

document.addEventListener('pointermove',e=>{
  mx=e.clientX;my=e.clientY;lastY=e.clientY;
  if(e.pointerType==='touch')return;
  if(drag){
    if(!drag.moved&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<5)return;
    drag.moved=true;
    drag.ws=words(drag.c);
    select(drag,e.clientX,e.clientY);
    lensOn=drag.c;queueLens();
    /* gentle auto-scroll while dragging near the edge of a scrolling text box */
    cancelAnimationFrame(autoScroll);
    if(drag.c.scrollHeight>drag.c.clientHeight+2){
      const step=()=>{if(!drag)return;const rr=drag.c.getBoundingClientRect();
        const d=lastY<rr.top+24?-6:lastY>rr.bottom-24?6:0;
        if(d){drag.c.scrollTop+=d;bust();drag.ws=words(drag.c);select(drag,mx,my)}
        autoScroll=requestAnimationFrame(step)};
      autoScroll=requestAnimationFrame(step);
    }
    return;
  }
  const c=e.target.closest&&e.target.closest('.dvt');
  if(c!==lensOn){if(lensOn)queueLens();lensOn=c;if(!c){mx=my=-999}}
  queueLens();
},{passive:true});

function endDrag(e){
  if(!drag)return;
  cancelAnimationFrame(autoScroll);
  const d=drag;drag=null;document.body.classList.remove('dv-drag');
  if(spot)spot.classList.remove('on');
  if(!d.moved){                                   /* a click / tap: light the whole sentence */
    const w=e.target.closest&&e.target.closest('.wd');
    const el=w||d.ws[d.a].el,i=d.ws.findIndex(x=>x.el===el),[lo,hi]=sentence(el,d.c);
    paint(d.ws.slice(lo,hi+1).map((x,k)=>({...x,i:lo+k})),i,d.ws,d.c,true);
  }else{                                           /* release: the selection settles with a little wave */
    hlSet.forEach((el,k)=>{el.classList.remove('hl-head');if(!RM){el.style.setProperty('--dl',Math.min(k*14,260)+'ms');el.classList.remove('hl-settle');void el.offsetWidth;el.classList.add('hl-settle')}});
    const last=d.ws.findIndex(x=>x.el===hlSet[hlSet.length-1]),first=d.ws.findIndex(x=>x.el===hlSet[0]);
    if(first>=0)paint(d.ws.slice(first,last+1).map((x,k)=>({...x,i:first+k})),d.last??last,d.ws,d.c,true);
  }
}
document.addEventListener('pointerup',endDrag,true);
document.addEventListener('pointercancel',endDrag,true);
document.addEventListener('pointerleave',()=>{lensOn=null;mx=my=-999;queueLens()});
addEventListener('keydown',e=>{if(e.key==='Escape')clearHL()});
document.addEventListener('dragstart',e=>{if(e.target.closest&&e.target.closest('.dvt'))e.preventDefault()});

})();
