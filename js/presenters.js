/* Iskafe — presenter tag.
   Hover any part of the website and a small tag follows the cursor showing the SURNAME of whoever presents that part.
   Edit the two tables below to change who presents what.  Press  P  to switch the tag on/off while presenting. */
(()=>{
'use strict';
/* ---- who presents what (surnames) ---- */
const PRESENTER={lim:'Lim',lulon:'Lulon',moral:'Moral',cerbito:'Cerbito',sanjose:'San Jose',moises:'Moises'};
const SECTION={
 home:     {who:'lim',    label:'Homepage'},
 story:    {who:'lulon',  label:'Our story'},
 logo:     {who:'lulon',  label:'Logo'},
 visit:    {who:'moral',  label:'Visit us'},
 promos:   {who:'moral',  label:'Promos'},
 pastries: {who:'cerbito',label:'Pastries'},
 drinks:   {who:'sanjose',label:'Drinks'},
 desserts: {who:'moises', label:'Desserts'},
 sets:     {who:null,     label:'Iscombo Sets'},   /* not assigned yet — set e.g. who:'lim' to show a name */
 order:    {who:'lim',    label:'Order'},
 faqs:     {who:'lim',    label:'FAQs'},
 conclusion:{who:'lim',   label:'Conclusion'}
};
/* order of the discussion — used for the small "Next:" line */
const FLOW=['home','story','logo','visit','pastries','drinks','desserts','sets','order','faqs','conclusion'];

/* how long the tag stays up after the cursor enters a presenter's section (ms) */
const DURATION=5000;
const page=document.body.dataset.page||'';
/* The cashier lives in a minimized iframe (counter.html?embed=1). It must NOT build a second tag: it only forwards the pointer
   to the café page, which owns the one and only tag (otherwise two cards showed up, and the tag froze while the cursor was over the frame). */
if(window.self!==window.top){
 const send=m=>{try{parent.postMessage(Object.assign({iskafePT:1},m),'*')}catch(e){}};
 addEventListener('pointermove',e=>{if(e.pointerType!=='touch')send({x:e.clientX,y:e.clientY})},{passive:true});
 document.documentElement.addEventListener('mouseleave',()=>send({leave:1}));
 addEventListener('blur',()=>send({leave:1}));
 return}

const KEY='iskafe:presenter-tag';
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
let on=true;try{on=localStorage.getItem(KEY)!=='off'}catch(e){}

/* ---- which section is under the pointer? ---- */
const SLIDE={index:{'Welcome':'home','Our corner':'story','Visit us':'visit'}};
let last=null;
function resolve(el){
 if(!el||!el.closest)return null;
 const tagged=el.closest('[data-who-sec]');if(tagged)return tagged.dataset.whoSec;
 if(el.closest('.logo'))return 'logo';
 if(el.closest('.product-modal'))return last;           /* the detail pop-up belongs to the page it was opened from */
 if(el.closest('header'))return null;                    /* nav links: no tag */
 if(page==='menu'){
  if(el.closest('.slip,#slip,.room,.dlg,.choice-rail,.roombar'))return 'order';
  const t=el.closest('#tabs button');if(t)return ['pastries','drinks','sets'][+t.dataset.cat]||null;
  return null;
 }
 if(page==='index'){
  if(el.closest('.vbt'))return 'promos';
  const s=el.closest('.slide');return s?(SLIDE.index[s.dataset.title]||null):null;
 }
 if(page==='about')return el.closest('.slide')?'story':null;
 if(page==='faq')return el.closest('.slide,main')?'faqs':null;
 if(page==='order')return el.closest('.slide,main')?'order':null;
 return null}

/* ---- the tag ---- */
const tag=document.createElement('div');tag.id='presenterTag';tag.setAttribute('aria-hidden','true');
tag.innerHTML='<span class="pt-k">Presenter</span><b class="pt-n"></b><span class="pt-l"></span><span class="pt-x"></span><i class="pt-bar"></i>';
tag.style.setProperty('--pt-dur',DURATION+'ms');
document.body.appendChild(tag);
/* immersive dim: a soft vignette closes in while a presenter is being introduced (opacity-only, GPU-cheap) */
const vig=document.createElement('div');vig.id='ptVig';vig.setAttribute('aria-hidden','true');document.body.appendChild(vig);
const nEl=tag.querySelector('.pt-n'),lEl=tag.querySelector('.pt-l'),xEl=tag.querySelector('.pt-x');
let cur=null,px=0,py=0,tx=0,ty=0,raf=0,shown=false,hideT=0,w=150,h=60;
function fill(sec){
 const s=SECTION[sec];if(!s)return;
 const nm=s.who?PRESENTER[s.who]:'';
 tag.classList.toggle('pt-none',!nm);
 nEl.textContent=nm||'—';lEl.textContent=s.label;
 const i=FLOW.indexOf(sec),nx=i>=0&&i<FLOW.length-1?SECTION[FLOW[i+1]]:null;
 xEl.textContent=nx?'Next: '+nx.label+(nx.who?' · '+PRESENTER[nx.who]:''):'End of the discussion';
 if(!reduce){tag.classList.remove('pt-pop');void tag.offsetWidth;tag.classList.add('pt-pop')}
 window.SFX&&SFX.play('ding');
 w=tag.offsetWidth;h=tag.offsetHeight}
function place(){
 raf=0;
 const sx=tx+18,sy=ty+22,x=sx+w>innerWidth-8?tx-w-14:sx,y=sy+h>innerHeight-8?ty-h-14:sy;
 /* glide toward the pointer so the tag feels attached but soft */
 px+=(x-px)*(reduce?1:.35);py+=(y-py)*(reduce?1:.35);
 tag.style.transform=`translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0)`;
 if(shown&&(Math.abs(x-px)>.4||Math.abs(y-py)>.4))raf=requestAnimationFrame(place)}
const show=()=>{if(!shown){shown=true;px=tx+18;py=ty+22;tag.classList.add('on');if(!reduce&&!document.body.classList.contains('lg-spot-on'))vig.classList.add('on')}clearTimeout(hideT)};
let lifeT=0,expired=false;
const fade=()=>{shown=false;tag.classList.remove('on');vig.classList.remove('on')};
const hide=()=>{fade();cur=null;expired=false;clearTimeout(lifeT)};
function update(el,x,y){
 tx=x;ty=y;
 if(!on){hide();return}
 act(resolve(el))}
function act(sec){
 if(!on){hide();return}
 if(!sec){hide();return}
 last=sec;
 if(sec!==cur){
  /* entering a (new) section: show its presenter for DURATION, then fade out until the cursor enters another section */
  cur=sec;fill(sec);expired=false;clearTimeout(lifeT);
  tag.classList.remove('pt-run');void tag.offsetWidth;tag.classList.add('pt-run');
  lifeT=setTimeout(()=>{expired=true;fade()},DURATION)}
 if(expired){fade();return}
 show();if(!raf)raf=requestAnimationFrame(place)}
/* pointer forwarded from the cashier iframe: shift into page coordinates and treat it as the Order section */
addEventListener('message',e=>{
 const d=e.data;if(!d||!d.iskafePT)return;
 const f=[...document.querySelectorAll('iframe')].find(x=>x.contentWindow===e.source);if(!f)return;
 lastMsg=Date.now();
 if(d.leave){hide();return}
 const r=f.getBoundingClientRect();tx=r.left+d.x;ty=r.top+d.y;last='order';act('order')});
addEventListener('pointermove',e=>{
 if(e.pointerType==='touch')return;
 update(e.target,e.clientX,e.clientY)},{passive:true});
/* leaving the page into the cashier iframe also fires these: wait a beat, and only hide if the iframe is not forwarding the pointer */
let lastMsg=0,hsT=0;
const hideSoon=()=>{clearTimeout(hsT);hsT=setTimeout(()=>{if(Date.now()-lastMsg>150)hide()},90)};
document.addEventListener('pointerleave',hideSoon);
document.documentElement.addEventListener('mouseleave',hideSoon);
addEventListener('blur',hideSoon);
/* touch: no hover, so tapping shows the tag for a moment */
addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch')return;
 update(e.target,e.clientX,e.clientY);clearTimeout(hideT);hideT=setTimeout(hide,1800)},{passive:true});
/* P toggles the tag */
addEventListener('keydown',e=>{
 if(e.key!=='p'&&e.key!=='P'||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test((e.target&&e.target.tagName)||''))return;
 on=!on;try{localStorage.setItem(KEY,on?'on':'off')}catch(err){}
 if(!on){hide();return}
 cur=null});
})();
