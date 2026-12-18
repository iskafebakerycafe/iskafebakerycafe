/* Iskafe café scene: the supplied room image, cashier-positioned Jeanelle, and a staged first-person approach. */
(()=>{
const E=EXP,body=document.body,room=$('#room'),stage=$('#stage'),pan=$('#pan'),jn=$('#jn'),zz=$('#zz');
const RM=E.reduce,wait=ms=>new Promise(r=>setTimeout(r,RM?Math.min(ms,90):ms));
const small=()=>matchMedia('(max-width:820px)').matches;
const JX=1090,COUNTER=540,CAMERA_CLOSE=1.82;
const POSE_CENTER_X=1067,POSE_FLOOR_Y=COUNTER+5;
const groundedPose=(file,w,h,scale,floor=POSE_FLOOR_Y)=>({file,w,h,scale,left:POSE_CENTER_X-w*scale/2,top:floor-h*scale});
/* Every expression is aligned to the neutral idle portrait by its EYE LINE, so the face
   never jumps when the expression changes. Idle eyes sit at (454,360) inside full.webp. */
const IDLE_SCALE=.26,IDLE_LEFT=JX-527.5*IDLE_SCALE,IDLE_TOP=264;
const IDLE_EYE={x:IDLE_LEFT+454*IDLE_SCALE,y:IDLE_TOP+360*IDLE_SCALE};
/* Full-body variants share full.webp's canvas, so they sit on exactly the same counter anchor. */
const idleCanvas=file=>({file,w:864,h:1149,scale:IDLE_SCALE,left:IDLE_LEFT,top:IDLE_TOP});
/* Eye-aligned placement for cutouts on a different canvas (eye midpoint ex,ey and eye gap io, in sprite px). */
const eyeAligned=(file,w,h,ex,ey,io)=>{const scale=IDLE_SCALE*78/io;return{file,w,h,scale,left:IDLE_EYE.x-ex*scale,top:IDLE_EYE.y-ey*scale}};

const POSE={
 sleep1:groundedPose('sleep1',324,239,.62,POSE_FLOOR_Y+18),
 rub:groundedPose('rub',307,261,.62,POSE_FLOOR_Y+18),
 /* "sino kaba?" lean-in: same eye line as idle, so she never rises above or sinks below it. */
 inspect:eyeAligned('library/05-stand-counter-lean',289,378,122.3,53.8,28.7),
 surprised:idleCanvas('full-surprised'),
 annoyed:idleCanvas('full-annoyed'),
 stretch:groundedPose('stretch',290,286,.72,POSE_FLOOR_Y+18),
 /* The neutral full portrait is the only resting/return-to-idle expression. */
 full:idleCanvas('full')
};
const poses={};
for(const [key,v] of Object.entries(POSE)){
 const img=new Image();img.src=`img/jeanelle/${v.file}.webp`;img.alt='';img.className='jf';img.dataset.p=key;
 img.decoding='async';img.loading='eager';img.draggable=false;
 img.style.cssText=`width:${v.w*v.scale}px;left:${v.left}px;top:${v.top}px`;
 jn.append(img);poses[key]=img;
}
let pose='sleep1',poseSeq=0;
function show(next){
 const img=poses[next];
 if(!img){console.warn('Missing Jeanelle pose:',next);return Promise.resolve(false)}
 if(next===pose&&img.classList.contains('on'))return Promise.resolve(true);
 const seq=++poseSeq;pose=next;
 const activate=()=>{
  if(seq!==poseSeq)return false;
  img.classList.add('on');img.setAttribute('aria-hidden','false');
  jn.querySelectorAll('.jf.on').forEach(other=>{if(other!==img){other.classList.remove('on');other.setAttribute('aria-hidden','true')}});
  return true;
 };
 if(img.complete&&img.naturalWidth>0){activate();return Promise.resolve(true)}
 return new Promise(resolve=>{
  let settled=false;
  const finish=value=>{if(settled)return;settled=true;resolve(value)};
  img.addEventListener('load',()=>finish(activate()),{once:true});
  img.addEventListener('error',()=>{console.error('Jeanelle asset failed to load:',img.src);finish(false)},{once:true});
  if(img.decode)img.decode().then(()=>finish(activate())).catch(()=>{if(img.complete&&img.naturalWidth===0)finish(false)});
 });
}
show('sleep1');jn.classList.add('sleeping');

/* ---- Natural blink (v20) ----
   Two soft eyelids are drawn in full.webp's own pixel space, with skin tones sampled from the
   portrait itself. They descend from the upper lid (fast close, slower open), feather into the
   surrounding skin, and copy the live transform of the portrait so they ride its breathing and
   speaking motion instead of floating on top. Occasional double and half blinks keep it organic. */
const SVGNS='http://www.w3.org/2000/svg';
const lidLayer=document.createElement('div');lidLayer.className='lid-layer';lidLayer.setAttribute('aria-hidden','true');
lidLayer.style.cssText=`left:${IDLE_LEFT}px;top:${IDLE_TOP}px;width:${864*IDLE_SCALE}px;height:${1149*IDLE_SCALE}px`;
const lidEye=(id,tx,ty,rot)=>`<g transform="translate(${tx} ${ty}) rotate(${rot} 414 357)"><g class="lid" id="${id}">
 <path class="lid-skin" d="M393.5,352 C395,345 404,343.5 414,343.5 C424,343.5 434,345.5 436,352.5 C437,358.5 434.5,363.5 430.5,365.5 C423,368 406,368 399,365.5 C395,363 392.5,357.5 393.5,352Z" fill="url(#lidH)" mask="url(#lidFade)"/>
 <path class="lid-fold" d="M399.5,350.5 C406,346.8 423,346.6 431.5,351.2" fill="none" stroke="rgba(150,88,58,.3)" stroke-width="2.2" stroke-linecap="round"/>
 <path class="lid-lash" d="M395.5,359.4 C404,364.2 424,364.8 433.5,360.4" fill="none" stroke="#2b170e" stroke-width="2.7" stroke-linecap="round"/>
</g></g>`;
lidLayer.innerHTML=`<svg viewBox="0 0 864 1149" width="100%" height="100%" aria-hidden="true" focusable="false"><defs>
 <linearGradient id="lidH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cf906a"/><stop offset=".3" stop-color="#d99d76"/><stop offset=".55" stop-color="#e4a982"/><stop offset=".8" stop-color="#d99d76"/><stop offset="1" stop-color="#ce8e68"/></linearGradient>
 <linearGradient id="lidV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset=".22" stop-color="#fff"/><stop offset=".86" stop-color="#fff"/><stop offset="1" stop-color="#555"/></linearGradient>
 <mask id="lidFade" maskContentUnits="objectBoundingBox" x="0" y="0" width="1" height="1"><rect x="0" y="0" width="1" height="1" fill="url(#lidV)"/></mask>
 <filter id="lidSoft" x="-12%" y="-40%" width="124%" height="180%"><feGaussianBlur stdDeviation="1.15"/></filter></defs>
 <g filter="url(#lidSoft)">${lidEye('lidL',0,0,3)}${lidEye('lidR',79.5,5,1.5)}</g></svg>`;
jn.append(lidLayer);
let blinkTimer=0,blinkEndTimer=0,blinkLock=false,blinkRaf=0;
const blinkOK=()=>woke&&!document.hidden&&pose==='full'&&body.dataset.phase==='cafe'&&stateNow!=='retreat'&&!jn.classList.contains('waking');
function lidFollow(){
 const im=poses.full;if(!im||!jn.classList.contains('blink'))return;
 const cs=getComputedStyle(im);lidLayer.style.transformOrigin=cs.transformOrigin;lidLayer.style.transform=cs.transform==='none'?'':cs.transform;
 blinkRaf=requestAnimationFrame(lidFollow);
}
function endBlink(){cancelAnimationFrame(blinkRaf);jn.classList.remove('blink','blink-double','blink-half');lidLayer.style.transform='';blinkLock=false}
function scheduleBlink(){
 clearTimeout(blinkTimer);clearTimeout(blinkEndTimer);
 if(!blinkOK())return;
 blinkTimer=setTimeout(()=>{
  if(!blinkOK()||blinkLock){scheduleBlink();return}
  blinkLock=true;
  const r=Math.random(),kind=r<.16?'blink-double':r<.34?'blink-half':'';
  if(kind)jn.classList.add(kind);
  jn.classList.add('blink');lidFollow();
  blinkEndTimer=setTimeout(()=>{endBlink();scheduleBlink()},(kind==='blink-double'?560:260)+(RM?0:40));
 },RM?4500:2600+Math.random()*3900);
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){clearTimeout(blinkTimer);clearTimeout(blinkEndTimer);endBlink()}
 else scheduleBlink();
});

/* ---------- first-person camera (demand-driven RAF to reduce idle GPU work) ---------- */
const lys=[...stage.querySelectorAll('.ly')].map(el=>({el,f:+el.dataset.f||0,d:+el.dataset.d||0}));
const cameraLayers=lys.filter(l=>!l.el.querySelector('.bgblur'));
const cam={lx:0,ly:0,tx:0,ty:0,z:0,walk:0,sx:0,tsx:0,sy:0,tsy:0};
let S=1,run=false,tPrev=0,look=true,frameId=0;
function fit(){
 const vw=innerWidth,vh=innerHeight;S=Math.max(vw/1600,vh/900);
 stage.style.transform=`translate(${vw/2-800*S}px,${vh/2-450*S}px) scale(${S})`;
}
function queueFrame(){if(run&&!document.hidden&&!frameId)frameId=requestAnimationFrame(frame)}
addEventListener('resize',fit);fit();
addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||!look)return;
 cam.tx=Math.max(-1,Math.min(1,(e.clientX/innerWidth-.5)*2));
 cam.ty=Math.max(-1,Math.min(1,(e.clientY/innerHeight-.5)*2));
 queueFrame();
});
document.addEventListener('mouseleave',()=>{cam.tx=cam.ty=0;queueFrame()});
function frame(t){
 frameId=0;if(!run||document.hidden)return;
 const dt=Math.min(.05,(t-tPrev)/1000||.016);tPrev=t;
 const k=1-Math.exp(-dt*4);
 if(RM){
  /* Reduced-motion users still need the camera's final composition; apply
     framing immediately instead of disabling the positional transform. */
  cam.lx=cam.tx;cam.ly=cam.ty;cam.sx=cam.tsx;cam.sy=cam.tsy;
 }else{
  cam.lx+=(cam.tx-cam.lx)*k;cam.ly+=(cam.ty-cam.ly)*k;
  cam.sx+=(cam.tsx-cam.sx)*(1-Math.exp(-dt*3.2));
  cam.sy+=(cam.tsy-cam.sy)*(1-Math.exp(-dt*3.2));
 }
 /* Subtle alternating footsteps during the approach and retreat. */
 const walk=RM?0:Math.max(0,Math.min(1,cam.walk));
 const gait=t*.001*Math.PI*2*1.28;
 const stepBob=-Math.abs(Math.sin(gait))*3.6*walk;
 const stepSway=Math.sin(gait)*1.65*walk;
 const stepRoll=Math.sin(gait)*.12*walk;
 const stepParallax=Math.sin(gait*2)*.62*walk;
 for(const l of cameraLayers){
  const zoom=1+cam.z*(.045+.28*l.d);
  const dx=-cam.lx*25*l.f;
  const dy=-cam.ly*16*l.f+stepParallax*(.35+l.d);
  l.el.style.transform=`translate3d(${dx.toFixed(2)}px,${dy.toFixed(2)}px,0) scale(${zoom.toFixed(4)})`;
 }
 pan.style.transform=`translate3d(${(cam.sx+stepSway).toFixed(2)}px,${(cam.sy+stepBob).toFixed(2)}px,0) rotate(${stepRoll.toFixed(3)}deg)`;
 const settling=Math.abs(cam.tx-cam.lx)>.002||Math.abs(cam.ty-cam.ly)>.002||Math.abs(cam.tsx-cam.sx)>.08||Math.abs(cam.tsy-cam.sy)>.08||walk>.001;
 if(settling)queueFrame();
}
const start=()=>{if(run)return;run=true;tPrev=performance.now();queueFrame()};
const stop=()=>{run=false;if(frameId)cancelAnimationFrame(frameId);frameId=0};
const tween=(duration,fn)=>new Promise(resolve=>{
 if(RM){fn(1);queueFrame();resolve();return}
 const startAt=performance.now();
 (function step(now){const k=Math.min(1,(now-startAt)/duration);fn(k);queueFrame();if(k<1)requestAnimationFrame(step);else resolve()})(startAt);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(frameId)cancelAnimationFrame(frameId);frameId=0}else queueFrame()});
const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;

/* ---------- visual-novel dialogue (no persistent visitor memory) ---------- */
const dlg=$('#dlg'),dtxt=$('#dtxt'),choiceRail=$('#choiceRail'),choiceList=$('#choiceList');
let typing=0,promoTimer=0,promoIndex=0,reactionSeq=0,lastCartSignature='',speechEpoch=0,speechQueue=Promise.resolve();
/* Conversation control: one voice at a time. While a picked option is being answered
   (and for a moment after) nothing else may speak; after any line, 3s of silence triggers the idle prompt. */
const IDLE_MS=3000,QUIET_TAIL=1200,IDLE_LINE="may iba pa po ba kayong cravings, ma'am/sir?";
let idleTimer=0,pendingSay=0,lastWasIdle=false,convoLock=false,lockDepth=0,lockTimer=0,orderDone=false;
/* Remove the previous build's local dialogue history and never write it again. */
try{localStorage.removeItem('iskafe_jeanelle_memory_v1')}catch(_){/* Storage may be disabled; the scene remains functional. */}
const remember=()=>{};
function clearIdle(){clearTimeout(idleTimer);idleTimer=0}
function cancelSpeech(){
 speechEpoch++;typing++;speechQueue=Promise.resolve();pendingSay=0;clearIdle();
 jn.classList.remove('speaking');dlg.classList.remove('talking');
}
function say(txt,opts={}){
 const epoch=speechEpoch;pendingSay++;clearIdle();
 const speak=async()=>{
  if(epoch!==speechEpoch)return false;
  lastWasIdle=!!opts.idle;
  const id=++typing;dlg.hidden=false;dlg.classList.remove('done');dlg.classList.add('talking');dtxt.textContent='';jn.classList.add('speaking');
  for(let i=1;i<=txt.length;i++){
   if(epoch!==speechEpoch||id!==typing)return false;
   dtxt.textContent=txt.slice(0,i);dtxt.scrollTop=dtxt.scrollHeight;
   const ch=txt[i-1],pause=/[.!?…]/.test(ch)?82:ch===','?46:ch===' '?8:16;
   await wait(pause);
  }
  if(epoch===speechEpoch&&id===typing){jn.classList.remove('speaking');dlg.classList.remove('talking');dlg.classList.add('done');if(!opts.idle&&!opts.quiet)armIdle();return true}
  return false;
 };
 /* Serialize independent dialogue events: a checkout reaction or timed café
    suggestion can no longer invalidate the tail of an unfinished sentence. */
 const job=speechQueue.then(speak,speak).finally(()=>{if(epoch===speechEpoch)pendingSay=Math.max(0,pendingSay-1)});speechQueue=job.catch(()=>{});return job;
}
/* 3 seconds after any of her lines, if nobody has said or picked anything, she asks about more cravings (once per silence). */
function armIdle(){clearIdle();if(lastWasIdle||orderDone)return;idleTimer=setTimeout(idleLine,IDLE_MS)}
async function idleLine(){
 idleTimer=0;
 if(lastWasIdle||orderDone||convoLock||pendingSay>0||document.hidden||body.dataset.phase!=='cafe'||(stateNow!=='ask'&&stateNow!=='order'))return;
 await say(IDLE_LINE,{idle:true});
}
/* Lock the conversation while a reply plays so promos, idle prompts and reactions can't overlap it. */
function holdConvo(){lockDepth++;convoLock=true;clearTimeout(lockTimer);clearTimeout(promoTimer);clearIdle();cancelSpeech()}
function releaseConvo(){
 lockDepth=Math.max(0,lockDepth-1);if(lockDepth)return;
 clearTimeout(lockTimer);
 lockTimer=setTimeout(()=>{if(lockDepth)return;convoLock=false;if(stateNow==='order'&&slip.classList.contains('on'))scheduleSetSuggestion();armIdle()},QUIET_TAIL);
}
function hideChoices(){if(choiceRail)choiceRail.hidden=true}
function renderChoices(items){
 if(!choiceRail||!choiceList)return;
 choiceList.replaceChildren();choiceList.classList.remove('locked');
 items.forEach((item,i)=>{
  const b=document.createElement('button');b.type='button';b.className='vn-choice';b.dataset.choice=item.id;b.style.setProperty('--i',i);
  const index=document.createElement('span');index.className='vn-index';index.setAttribute('aria-hidden','true');index.textContent=String(i+1);
  const label=document.createElement('span');label.className='vn-label';label.textContent=item.label;
  const go=document.createElement('span');go.className='vn-go';go.setAttribute('aria-hidden','true');go.textContent='➜';
  b.append(index,label,go);
  choiceList.append(b);
 });
 choiceRail.hidden=false;
}
/* The tapped answer flashes gold while the others drift away, then the rail closes. */
async function pickAnim(id){
 const b=choiceList&&choiceList.querySelector(`[data-choice="${id}"]`);if(!b)return;
 choiceList.classList.add('locked');b.classList.add('picked');
 await wait(RM?0:440);
}
function showPrimaryChoices(){
 renderChoices([
  {id:'olfu',label:'diba taga OLFU kapo?'},
  {id:'identity',label:'sino kaba?'},
  {id:'order',label:'sige, order na po'}
 ]);
}
function showFollowupChoices(){
 renderChoices([
  {id:'dress-code',label:'bakit hindi maayos dress-code mo?'},
  {id:'instagram',label:'ano ig mo te?'},
  {id:'order',label:'sige, order na po'}
 ]);
}
function restoreIdle(){
 jn.classList.remove('surprised','annoyed','inspecting','curious');
 jn.classList.add('idle');
 return show('full').then(()=>scheduleBlink());
}
async function chooseDialogue(id){
 if(convoLock)return;
 /* Every option gets its own reply. Hold the conversation so nothing else (promos,
    idle prompts, other reactions) talks over it, and cut off anything still typing. */
 holdConvo();
 try{
  remember('dialogue-choice',{id});await pickAnim(id);hideChoices();
  if(id==='order'){
   remember('order-requested-from-dialogue');openSlip();
   await say("Sige po! Ano pong oorderin niyo, ma'am/sir?");return;
  }
  jn.classList.add('curious');
  if(id==='olfu'){
   await say('yes poo... why?');
   jn.classList.remove('curious');showFollowupChoices();return;
  }
  if(id==='identity'){
   await show('inspect');
   await say('uhm... intern po?');
   await wait(500);await restoreIdle();showPrimaryChoices();return;
  }
  if(id==='dress-code'||id==='instagram'){
   jn.classList.remove('curious');jn.classList.add('annoyed');await show('annoyed');
   await say("mag oorder po ba kayoo ma'am/sir?");
   await wait(1750);await restoreIdle();showPrimaryChoices();return;
  }
 }finally{releaseConvo()}
}
if(choiceList)choiceList.addEventListener('click',e=>{
 const b=e.target.closest('[data-choice]');if(b&&!b.disabled&&!choiceList.classList.contains('locked'))chooseDialogue(b.dataset.choice);
});

/* ---------- menu down → short approach → layered wake-up ---------- */
let stateNow='idle',woke=false;
async function approach(){
 if(stateNow!=='look')return;
 stateNow='walk';look=true;
 await tween(1180,k=>{
  const e=ease(k);cam.z=CAMERA_CLOSE*e;cam.walk=RM?0:Math.min(1,k*5,(1-k)*5);
  /* Keep the cashier desk in the centre of the approach. */
  cam.tsx=small()?cashierPanTarget():-innerWidth*.012*e;cam.tsy=-innerHeight*.008*e;
 });
 cam.walk=0;
 if(woke){
  stateNow='ask';
  await say('May napili na po ba kayo?');
  await wait(260);
  openSlip();showPrimaryChoices();
 }else{
  await wake();
 }
}
async function enterCafe(instant=false){
 remember('cafe-entered',{returning:woke});
 E.phase='cafe';body.dataset.phase='cafe';room.setAttribute('aria-hidden','false');
 start();look=true;cam.z=0;cam.walk=0;cam.tx=cam.ty=0;cam.sx=cam.sy=0;
 if(instant)room.classList.add('live');else requestAnimationFrame(()=>room.classList.add('live'));
 if(woke)scheduleBlink();
 stateNow='look';await wait(instant?70:170);await approach();
}
async function wake(){
 if(woke)return;
 woke=true;stateNow='wake';jn.classList.remove('sleeping');jn.classList.add('waking');zz.classList.add('off');
 await wait(90);
 await show('rub');
 await wait(520);
 await show('stretch');await wait(430);
 await show('full');await wait(760);
 jn.classList.remove('waking','sleeping');jn.classList.add('idle');
 stateNow='ask';scheduleBlink();
 await say("Ano po order niyo ma'am/sir?");
 await wait(420);if(stateNow==='ask'){openSlip();showPrimaryChoices()}
}

/* ---------- cashier order slip: one shared cart with the V2 builder ---------- */
const slip=$('#slip'),sf=$('#slipf');let lastKey='',done=false;
const enc=c=>encodeURIComponent(btoa(JSON.stringify(c)));
function chip(){const c=$('#chip');if(c)c.textContent='Order at the cashier'}
function cashierPanTarget(){
 const layerZoom=1+cam.z*(.045+.28*.55);
 const stageLeft=(innerWidth-1600*S)/2;
 const cashierAnchor=820+(JX-820)*layerZoom;
 const parallaxX=-cam.lx*25*.98;
 /* Keep Jeanelle in the open strip between the expanded dialogue and slip.
    The ratio eases smoothly on compact desktop widths instead of jumping. */
 const desiredRatio=Math.max(.385,Math.min(.48,.822-innerWidth*.00038));
 const desiredX=innerWidth*(small()?0.50:desiredRatio);
 const want=desiredX-stageLeft-cashierAnchor*S-parallaxX;
 /* Never pan further than the photo (plus a small margin of seamless extension) can cover. */
 const z=1+CAMERA_CLOSE*(.045+.28*.55),slack=Math.max(24,innerWidth*.07)+26;
 const hi=-stageLeft-S*820*(1-z)+slack,lo=innerWidth-stageLeft-S*(820+780*z)-slack;
 return lo<=hi?Math.max(lo,Math.min(hi,want)):want;
}
function preloadSlip(){
 if(sf.src)return;
 sf.src='order.html?embed=1';
 lastKey=JSON.stringify(E.cart||[]);
}
/* Warm the order iframe during idle time so the menu-to-cashier handoff does not
   pay the full HTML/CSS/JS startup cost when the customer opens the slip. */
if('requestIdleCallback' in window)requestIdleCallback(preloadSlip,{timeout:1300});
else setTimeout(preloadSlip,900);
function scheduleSetSuggestion(retry){
 clearTimeout(promoTimer);
 if(promoIndex>=2)return;
 /* Let the customer browse and begin building an order before Jeanelle speaks up. */
 const delay=retry||(promoIndex===0?23500:68000);
 promoTimer=setTimeout(async()=>{
  if(stateNow!=='order'||!slip.classList.contains('on')||document.hidden)return;
  /* Never talk over a reply that is playing (or about to) — try again in a moment. */
  if(convoLock||pendingSay>0||dlg.classList.contains('talking')){scheduleSetSuggestion(4000);return}
  const lines=[
   'By the way po, have you heard of our “’Di Ba Mahilig Ka sa Ube?” set? Best seller po namin siya. Ube bar, Spanish latte, at mango sago po in one set.',
   'May iba pa po kaming merienda sets, too. The Pantawid Gutom Set is a lovely pick kapag gusto n’yo ng something sweet with your coffee.'
  ];
  promoIndex++;
  await say(lines[promoIndex-1]);
  if(stateNow==='order'&&slip.classList.contains('on'))scheduleSetSuggestion();
 },delay);
}

function openSlip(){
 if(stateNow==='walk'||stateNow==='wake')return;
 remember('order-slip-opened');
 const key=JSON.stringify(E.cart||[]);
 if(key!==lastKey||!sf.src||done){
  done=false;orderDone=false;lastKey=key;
  sf.src=`order.html?embed=1${E.cart&&E.cart.length?'&cart='+enc(E.cart):''}`;
 }
 slip.hidden=false;requestAnimationFrame(()=>slip.classList.add('on'));
 body.classList.add('slipopen');
 /* Reframe the room around the cashier instead of enlarging her. This keeps
    Jeanelle fully visible beside the panel and makes the movement feel like
    the visitor turning toward the service counter. */
 cam.tsx=cashierPanTarget();cam.tsy=small()?-innerHeight*.30:0;queueFrame();
 dlg.classList.add('mini');stateNow='order';look=true;scheduleSetSuggestion();
}
function closeSlip(){
 remember('order-slip-closed');hideChoices();
 clearTimeout(promoTimer);typing++;jn.classList.remove('speaking');dlg.classList.remove('talking');
 slip.classList.remove('on');body.classList.remove('slipopen');cancelSpeech();cam.tsx=small()?cashierPanTarget():0;cam.tsy=small()?-innerHeight*.008:0;queueFrame();dlg.classList.remove('mini');
 setTimeout(()=>{if(!slip.classList.contains('on'))slip.hidden=true},500);
 stateNow='ask';look=true;showReopen();
}
function showReopen(){
 let b=$('#reopen');if(!b){
  b=document.createElement('button');b.id='reopen';b.type='button';b.className='walk on reopen';b.textContent='Buksan ang order slip';
  b.onclick=()=>{b.remove();openSlip();if(!done)showPrimaryChoices()};room.append(b);
 }
}

addEventListener('resize',()=>{
 if(slip.classList.contains('on')){cam.tsx=cashierPanTarget();cam.tsy=small()?-innerHeight*.30:0;queueFrame()}
});
$('#slipx').onclick=closeSlip;

/* ---------- the order slip slides left/right only (never up or down) ---------- */
const grip=$('#slipGrip');let slipDX=0,coverArmed=true,gripDrag=null;
const canDrag=()=>!small()&&slip.classList.contains('on');
function slipLimits(){
 const r=slip.getBoundingClientRect(),baseLeft=r.left-slipDX,margin=8;
 return{min:margin-baseLeft,max:innerWidth-margin-(baseLeft+r.width)};
}
function setSlipDX(v){
 const {min,max}=slipLimits();
 slipDX=Math.round(Math.max(min,Math.min(max,v)));
 slip.style.setProperty('--slip-dx',slipDX+'px');
 const span=Math.max(1,max-min);grip.setAttribute('aria-valuenow',String(Math.round((slipDX-min)/span*100)));
 checkCover();
}
/* How much of Jeanelle's body (the middle of her sprite) is hidden behind the slip, 0..1. */
function coverage(){
 const img=jn.querySelector('.jf.on');if(!img||!slip.classList.contains('on'))return 0;
 const j=img.getBoundingClientRect(),s=slip.getBoundingClientRect();
 const jl=j.left+j.width*.22,jr=j.right-j.width*.22;
 const w=Math.max(0,Math.min(s.right,jr)-Math.max(s.left,jl));
 return w/Math.max(1,jr-jl);
}
function checkCover(){
 const c=coverage();
 if(c<.2){coverArmed=true;return}
 if(c>=.6&&coverArmed&&!convoLock&&stateNow==='order'&&!orderDone){
  coverArmed=false;
  (async()=>{holdConvo();try{await say('ay... introvert ka po?')}finally{releaseConvo()}})();
 }
}
if(grip){
 grip.addEventListener('pointerdown',e=>{
  if(!canDrag()||(e.pointerType==='mouse'&&e.button!==0))return;
  gripDrag={x:e.clientX,dx:slipDX};slip.classList.add('dragging');
  try{grip.setPointerCapture(e.pointerId)}catch(_){}
  e.preventDefault();
 });
 grip.addEventListener('pointermove',e=>{if(gripDrag)setSlipDX(gripDrag.dx+(e.clientX-gripDrag.x))});
 const endDrag=()=>{if(!gripDrag)return;gripDrag=null;slip.classList.remove('dragging')};
 grip.addEventListener('pointerup',endDrag);grip.addEventListener('pointercancel',endDrag);grip.addEventListener('lostpointercapture',endDrag);
 grip.addEventListener('keydown',e=>{
  if(!canDrag())return;
  const step=e.shiftKey?120:40;
  if(e.key==='ArrowLeft'){e.preventDefault();setSlipDX(slipDX-step)}
  else if(e.key==='ArrowRight'){e.preventDefault();setSlipDX(slipDX+step)}
 });
}
addEventListener('resize',()=>{if(small()){slipDX=0;slip.style.setProperty('--slip-dx','0px')}else if(slipDX)setSlipDX(slipDX)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&slip.classList.contains('on'))closeSlip()});
async function reactToRecognizedName(who){
 const seq=++reactionSeq;jn.classList.remove('curious','annoyed','inspecting','surprised');hideChoices();
 const activeLine=speechQueue;await wait(240);await activeLine;if(seq!==reactionSeq)return;
 if(who==='chloe'){
  remember('special-name-recognized',{crew:'chloe'});jn.classList.add('surprised');await show('surprised');
  await say('THE chloe angela moral?!');await wait(900);
 }else if(who==='kent'){
  remember('special-name-recognized',{crew:'kent'});jn.classList.add('inspecting');await show('inspect');
  await say('wehhh.. day off mo ngayon ah?');await wait(220);
  if(seq===reactionSeq){await say('ano muna magic word?');await wait(650);}
 }
 if(seq===reactionSeq)await restoreIdle();
}
async function reactSpecial(kind){
 const seq=++reactionSeq;jn.classList.remove('surprised','inspecting','curious','annoyed');hideChoices();
 if(kind==='chloe-yes'){
  remember('special-action',{kind:'chloe-confirmed'});jn.classList.remove('happy','annoyed','surprised','inspecting');jn.classList.add('idle');await show('full');
  await say('libre na daw to, sabi ni boss...');await wait(900);
 }else if(kind==='kent-success'){
  remember('special-action',{kind:'kent-magic-word-correct'});jn.classList.remove('happy','annoyed','surprised','inspecting');jn.classList.add('idle');await show('full');
  await say('woah, sipag mo ngayon ah. edi explain mo na.');await wait(900);
 }else if(kind==='kent-fail'){
  remember('special-action',{kind:'kent-magic-word-wrong'});jn.classList.add('annoyed');await show('annoyed');
  await say("sabi na e, isang kint lang kilala ko and you're not it.");await wait(250);
  if(seq===reactionSeq){await say("do you have any other orders? ma'am/sir?");await wait(900);}
 }
 if(seq===reactionSeq)await restoreIdle();
}
addEventListener('message',e=>{
 if((e.origin!==location.origin&&location.protocol!=='file:')||!e.data||!e.data.iskafe||e.source!==sf.contentWindow)return;
 const m=e.data;
 if(m.t==='dev-route'){
  const target=new URL('dev.html',location.href).href;
  document.body.classList.add('route-away');location.assign(target);return;
 }
 if(m.t==='cart'&&Array.isArray(m.cart)){
  E.cart=m.cart;lastKey=JSON.stringify(E.cart);chip();E.refresh&&E.refresh();
  const sig=JSON.stringify(m.cart.map(x=>[x.id,x.vi,x.qty]));
  if(sig!==lastCartSignature){lastCartSignature=sig;remember('cart-updated',{items:m.cart.length,cart:m.cart.map(x=>({id:x.id,variant:x.vi,qty:x.qty}))})}
 }
 if(m.t==='name-ask'){remember('checkout-name-requested');hideChoices();say('ano po name nila?',{quiet:true})}
 if(m.t==='name-recognized'&&(m.who==='chloe'||m.who==='kent'))reactToRecognizedName(m.who);
 if(m.t==='name-submitted')remember('checkout-name-submitted',{crew:m.crew||'guest'});
 if(m.t==='chloe-no')remember('special-action',{kind:'chloe-confirmation-declined'});
 if(m.t==='chloe-yes')reactSpecial('chloe-yes');
 if(m.t==='kent-success')reactSpecial('kent-success');
 if(m.t==='kent-fail')reactSpecial('kent-fail');
 if(m.t==='done'){remember('order-completed',{crew:m.who?String(m.who).split(' ')[0].toLowerCase():'guest'});done=true;orderDone=true;clearIdle();clearTimeout(promoTimer);stateNow='complete';react()}
});
async function react(){jn.classList.add('thank-you');await say('Salamat po!',{quiet:true});jn.classList.remove('thank-you')}
E.onCart=chip;chip();

/* ---------- controls ---------- */
const table=$('#table');
$('#order').onclick=async()=>{
 if(E.busy()||E.phase!=='book')return;
 E.phase='lowering';body.dataset.phase='lowering';table.classList.add('lowering');
 await wait(RM?60:760);table.classList.add('gone');
 await enterCafe(false);chip();table.hidden=true;
};
async function returnToMenuBook(){
 if(stateNow==='walk'||stateNow==='wake'||stateNow==='retreat'||stateNow==='lowering')return;
 remember('returned-to-menu');hideChoices();
 stateNow='retreat';clearTimeout(promoTimer);look=false;cam.tx=cam.ty=0;
 cancelSpeech();clearTimeout(blinkTimer);clearTimeout(blinkEndTimer);endBlink();
 const startZoom=cam.z||CAMERA_CLOSE,startPanX=cam.tsx,startPanY=cam.tsy;
 const reopen=$('#reopen');if(reopen)reopen.remove();
 /* Close the cashier slip gently, but keep the cart data in the shared EXP state. */
 if(slip.classList.contains('on')){slip.classList.remove('on');body.classList.remove('slipopen')}
 dlg.classList.remove('mini');dlg.classList.add('retreating');
 table.hidden=false;table.classList.add('returning-in','gone');table.classList.remove('lowering');
 await tween(1480,k=>{
  const e=ease(k);
  cam.z=startZoom*(1-e);
  cam.walk=RM?0:Math.min(1,k*5,(1-k)*5); // continuous backward footsteps as the room recedes
  cam.tsx=startPanX*(1-e);
  cam.tsy=startPanY*(1-e);
 });
 cam.z=0;cam.walk=0;cam.tsx=cam.tsy=0;cam.tx=cam.ty=0;
 if(slip.classList.contains('on'))slip.classList.remove('on');
 slip.hidden=true;body.classList.remove('slipopen');
 dlg.hidden=true;dlg.classList.remove('done','talking','retreating','mini');dtxt.textContent='';
 stop();room.classList.remove('live');room.setAttribute('aria-hidden','true');
 E.phase='book';body.dataset.phase='book';stateNow='idle';
 table.classList.remove('gone','lowering','returning-in');
 look=true;
}
$('#toBook').onclick=returnToMenuBook;

/* Direct entry for the standalone ?scene=cafe route. */
if(E.cafeFirst){table.classList.add('lowering','gone');table.hidden=true;enterCafe(true)}
})();
