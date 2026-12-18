(()=>{const S={"css":{"b":125651,"l":1337,"f":2},"html":{"b":26486,"l":35,"f":5},"js":{"b":56336,"l":464,"f":5},"kf":149,"pages":5},$=s=>document.querySelector(s),w=ms=>new Promise(r=>setTimeout(r,ms)),RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const L={css:{n:'CSS',c:'#a22227',r:'Look and motion',d:'Colors, layout, the 3D shuttered window, the jeepney and every animation you see.',f:[S.kf+' @keyframes animations','colors set once as variables, like --cream and --maroon','one shared stylesheet for the main pages'],k:'.road.go .jp{animation:jtake 1.5s cubic-bezier(.55,0,.9,.45) forwards}'},
html:{n:'HTML',c:'#d9a21b',r:'Structure',d:'The bones of every page: sections, headings, forms and image slots.',f:[S.pages+' pages, built from full-screen slides','the name form drives the whole order flow','decorative images are marked so screen readers skip them'],k:'<section class="slide wide c1" data-title="Your iscombo">'},
js:{n:'JS',c:'#5f6849',r:'Behavior',d:'Menu rendering, the basket, crew checks, drag and drop, confetti, the painted town and this page.',f:['no frameworks or libraries','the whole menu lives in data.js','the town on this page was painted with canvas code, then saved as images'],k:"setTimeout(()=>r.className='road go',RM?0:1400);"}};
const K=['css','html','js'],M={b:['Size','by file size, the headline number'],l:['Lines','HTML is written compactly, so lines undercount it'],f:['Files','how many files each language has']};
let m='b',sel='css';const val=k=>S[k][m],pc=k=>val(k)/K.reduce((a,x)=>a+val(x),0)*100;
const fmt=k=>m=='b'?(S[k].b/1024).toFixed(1)+' KB':m=='l'?S[k].l.toLocaleString()+' lines':S[k].f+' files';
$('#lg').innerHTML=K.map(k=>`<li><button data-k="${k}" style="--c:${L[k].c}"><b>${L[k].n}</b><em></em><span class="bar"><i></i></span></button></li>`).join('');

/* the 3D donut: stacked slices seen at a tilt, the chosen one lifted */
const dn=$('#dn'),cx=135,cy=88,R=118,r=62,TILT=.56,DEPTH=30,TAU=Math.PI*2;
const show={},lift={};K.forEach(k=>{show[k]=100/3;lift[k]=0});let shown=0,raf=0,arcs=[];
const shade=(hex,l)=>'rgb('+[1,3,5].map(i=>Math.min(255,parseInt(hex.slice(i,i+2),16)*l)|0)+')';
function paint(){const q=Math.min(devicePixelRatio||1,2),box=dn.clientWidth||270,g=dn.getContext('2d');dn.width=box*q;dn.height=box*200/270*q;g.setTransform(q*box/270,0,0,q*box/270,0,0);
 const sh=g.createRadialGradient(cx,0,10,cx,0,R);sh.addColorStop(0,'rgba(80,35,15,.3)');sh.addColorStop(1,'rgba(80,35,15,0)');g.save();g.translate(0,cy+DEPTH+10);g.scale(1,TILT);g.fillStyle=sh;g.beginPath();g.arc(cx,0,R,0,TAU);g.fill();g.restore();
 let a=-Math.PI*.35;arcs=K.map(k=>{const b=a+show[k]/100*TAU*shown,o={k,a,b};a=b;return o});
 const sector=(o,y)=>{const gap=.022,a0=o.a+gap,a1=Math.max(a0,o.b-gap);g.beginPath();g.ellipse(cx,y,R,R*TILT,0,a0,a1);g.ellipse(cx,y,r,r*TILT,0,a1,a0,true);g.closePath()};
 [...arcs].sort((x,y)=>Math.sin((x.a+x.b)/2)-Math.sin((y.a+y.b)/2)).forEach(o=>{const c=L[o.k].c,up=lift[o.k];
  for(let z=DEPTH;z>0;z-=1){sector(o,cy+z-up);g.fillStyle=shade(c,.48+.22*(1-z/DEPTH));g.fill()}
  sector(o,cy-up);const f=g.createLinearGradient(cx-R,cy-R*TILT,cx+R,cy+R*TILT);f.addColorStop(0,shade(c,1.38));f.addColorStop(1,shade(c,.95));g.fillStyle=f;g.fill();g.strokeStyle='rgba(255,240,205,.6)';g.lineWidth=1;g.stroke()});
}
function tween(){cancelAnimationFrame(raf);const step=()=>{let moving=false;const to=(v,t)=>{if(Math.abs(t-v)<.02)return t;moving=true;return v+(t-v)*(RM?1:.14)};
 shown=to(shown*100,100)/100;K.forEach(k=>{show[k]=to(show[k],pc(k));lift[k]=to(lift[k],k==sel?14:0)});paint();if(moving)raf=requestAnimationFrame(step)};step()}
function draw(){K.forEach(k=>{const b=$(`#lg [data-k=${k}]`);b.classList.toggle('on',k==sel);b.setAttribute('aria-pressed',k==sel);b.querySelector('em').textContent=pc(k).toFixed(1)+'%';b.querySelector('.bar i').style.width=pc(k)+'%'});
 $('#cap').textContent=M[m][1];const d=L[sel];$('#dt').style.setProperty('--c',d.c);$('#dt').innerHTML=`<h2>${d.n}<small>${d.r}</small></h2><p>${d.d}</p><p class="sz">${fmt(sel)}, ${pc(sel).toFixed(1)}% by ${M[m][0].toLowerCase()}</p><ul>${d.f.map(x=>`<li>${x}</li>`).join('')}</ul><code></code>`;$('#dt code').textContent=d.k;
 dn.setAttribute('aria-label',K.map(k=>L[k].n+' '+pc(k).toFixed(1)+'%').join(', '));tween();fitInfo()}
/* shrink the info a little on short screens so it stays in the sky */
function fitInfo(){const i=$('#info');i.style.zoom=1;if(innerWidth>900){const room=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sky'));i.style.maxHeight='none';const z=Math.max(.72,Math.min(1.25,room/i.offsetHeight));i.style.zoom=z;i.style.maxHeight=room/z+'px'}else i.style.maxHeight=''}
dn.onclick=e=>{const b=dn.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*270-cx,y=((e.clientY-b.top)/b.height*200-cy)/TILT,d=Math.hypot(x,y);if(d<r*.8||d>R*1.15)return;let a=Math.atan2(y,x);const o=arcs.find(o=>{let t=a;while(t<o.a)t+=TAU;return t<=o.b});if(o){sel=o.k;draw()}};
$('#lg').onclick=e=>{const b=e.target.closest('[data-k]');if(b){sel=b.dataset.k;draw()}};
$('#mt').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;m=b.dataset.m;$('#mt').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x==b));draw()};
addEventListener('sky',()=>{fitInfo();paint()});
draw();document.fonts&&document.fonts.ready.then(()=>{paint();fitInfo()});

const fp=$('#fp'),sp=$('#sp'),who=$('#who'),st=$('#stage'),jp=$('#jp');let busy=false,last=0;
const type=async t=>{if(RM){sp.textContent=t;return}sp.textContent='';for(const c of t){sp.textContent+=c;await w(36)}};
const turner=$('#turner'),clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*x*(x*(x*6-15)+10),lerp=(a,b,t)=>a+(b-a)*t;
/* runs fn(seconds) every frame; a slow frame never makes the animation jump ahead */
const play=(len,fn)=>new Promise(done=>{let t=0,was;const step=now=>{t+=was?Math.min(.1,(now-was)/1000):0;was=now;fn(Math.min(t,len));t<len?requestAnimationFrame(step):done()};requestAnimationFrame(step)});
/* damped wobble, for suspension and screen shake */
const wob=(t,f=22,d=6)=>t<0?0:Math.exp(-d*t)*Math.cos(f*t);

/* fiesta burst where the wheels hit the road */
const fx=$('#fx'),FX=fx.getContext('2d');
function burst(x,y){const q=1,W=fx.clientWidth,H=fx.clientHeight;fx.width=W*q;fx.height=H*q;
 const C=['#a22227','#e3b04a','#2f6f8f','#fff6dc','#4f8a4a'],bits=Array.from({length:110},(_,i)=>{const a=-Math.PI*(.06+Math.random()*.88),v=260+Math.random()*620;return{x:x+(Math.random()-.5)*160,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:C[i%5],s:6+Math.random()*9,r:Math.random()*6,w:(Math.random()-.5)*16,star:i%9==0}});
 play(1.8,t=>{FX.setTransform(q,0,0,q,0,0);FX.clearRect(0,0,W,H);FX.globalAlpha=clamp((1.8-t)/.6);const k=2.2,d=(1-Math.exp(-k*t))/k;
  bits.forEach(b=>{FX.save();FX.translate(b.x+b.vx*d,b.y+b.vy*d+240*t*t);FX.rotate(b.r+b.w*t);FX.fillStyle=b.c;FX.beginPath();
   if(b.star)for(let i=0;i<8;i++){const m=i%2?b.s*.35:b.s*1.3;FX.lineTo(Math.cos(i*Math.PI/4)*m,Math.sin(i*Math.PI/4)*m)}else{FX.moveTo(-b.s/2,-b.s/2);FX.lineTo(b.s/2,-b.s/2);FX.lineTo(0,b.s*.7)}
   FX.fill();FX.restore()});if(t>=1.8)FX.clearRect(0,0,W,H)})}
function reveal(){st.classList.add('landed');shown=0;tween()}

/* entrance: charge in along the road, brake hard past the middle, roll back into place */
async function arrive(){const T=window.town;if(RM){st.classList.remove('arrive');st.classList.add('landed');return}busy=true;
 window.town.v=window.town.roll=0;await Promise.all([jp.querySelector('img').decode().catch(()=>{}),window.town.ready]);
 const W=innerWidth,far=W/2+jp.offsetWidth*1.3,past=W*.12;let hit=false;
 T.v=T.roll=3.4;st.classList.add('zoom');jp.style.transform=`translateX(${-far}px)`;st.classList.remove('arrive');
 await play(3.2,t=>{let x,rot;
  if(t<1.4){const p=t/1.4;x=lerp(-far,past,1-(1-p)**3);rot=-3*Math.sin(Math.PI*clamp(p/.7))+4*ease(clamp((p-.6)/.4))}
  else{const d=t-1.4;if(!hit){hit=true;st.classList.remove('zoom');const b=jp.getBoundingClientRect();burst(b.left+b.width*.7,b.bottom-10);
     const n=$('#beep');n.style.left=Math.min(W-170,b.left+b.width*.8)+'px';n.style.top=b.top-20+'px';n.classList.add('on');reveal()}
   x=past*(1-ease(clamp(d/1.6)));rot=4*wob(d,9,3.5);T.v=lerp(3.4,1,ease(clamp(d/1.3)));T.roll=T.v}
  jp.style.transform=`translateX(${x}px) rotate(${rot}deg)`});
 jp.style.transform='';T.v=T.roll=1;busy=false}

/* heading home: brake, swing round on the road, then pull away */
async function uturn(){st.classList.add('leaving');const T=window.town,W=innerWidth,far=W/2+jp.offsetWidth*1.5;
 await play(RM?1.5:3.5,t=>{const scale=RM?3.5/1.5:1,tt=t*scale,brake=ease(clamp(tt/.8)),p=clamp((tt-.6)/1.2),arc=Math.sin(Math.PI*p),spin=ease(clamp((p-.2)/.6)),q=clamp((tt-1.85)/1.55);
  jp.style.transform=`translateX(${arc*Math.min(W*.06,90)-q*q*q*far}px) scale(${1+arc*.08})`;
  turner.style.transform=`perspective(900px) rotateY(${spin*180}deg) rotate(${Math.sin(Math.PI*q)*2}deg)`;turner.style.filter=spin>0&&spin<1?`blur(${Math.sin(Math.PI*spin)*2.5}px)`:'';
  T.v=(1-brake)-ease(clamp((t-1.7)/1.4))*1.4;T.roll=Math.max(1-brake*.7,ease(clamp((t-1.7)/.9))*1.8);
  $('#fade').style.opacity=ease(clamp((t-2.8)/.7))})}
/* The ride: a short two-line skit inside the cabin photo, then the jeepney swings round and heads back. */
const fpDlg=$('#fpDlg');
const PAUSE={'.':260,'!':240,'?':320,',':130,'\u2026':240};
/* one speaker line: swap the plate, move the camera to who is talking, type it out with comic timing */
async function line(name,who,text,{beat=0}={}){
 fpDlg.classList.remove('on','done');await w(fpDlg.dataset.who?260:0);
 fp.classList.remove('me','manong');void fp.offsetWidth;fp.classList.add(who);
 fpDlg.dataset.who=who;$('#who').textContent=name;sp.textContent='';fpDlg.classList.add('on');
 await w(RM?0:420);
 if(beat){sp.textContent='...';await w(beat);sp.textContent=''}
 if(RM){sp.textContent=text}else{
  for(let i=1;i<=text.length;i++){sp.textContent=text.slice(0,i);const c=text[i-1];await w(PAUSE[c]||(c===' '?18:34))}
 }
 fpDlg.classList.add('done');
}
async function ride(){if(busy)return;busy=true;$('#hint').style.opacity=0;
 fp.hidden=false;fp.className='fp';await w(40);fp.classList.add('on');await w(RM?200:1500);
 await line('Ikaw','me','boss, bakit nasa batangas na tayo?');
 await w(RM?600:1300);
 await line('Manong','manong',"luh... 'kaw tong sumakay dito eh, saakin pa yung sisi? lala mo sah",{beat:RM?0:900});
 await w(RM?900:2600);
 fpDlg.classList.remove('on','done');await w(500);
 fp.classList.remove('on','me','manong');await w(850);fp.hidden=true;await uturn();location.href='index.html'}

/* The ride becomes a three-part story, all within the same painted town. */
const driveBtn=$('#driveBtn'),topicPanel=$('#topicPanel'),topicTitle=$('#topicTitle'),topicKicker=$('#topicKicker'),topicText=$('#topicText'),topicCard=$('#topicCard'),topicImage=$('#topicImage'),topicVisualTitle=$('#topicVisualTitle'),topicVisualHint=$('#topicVisualHint'),topicDetails=$('#topicDetails'),nextTopic=$('#nextTopic'),prevTopic=$('#prevTopic'),topicAccelerate=$('#topicAccelerate'),rush=$('#rush');
let storyStage=0;
function makeRush(){rush.innerHTML='';for(let i=0;i<24;i++){const line=document.createElement('i');line.style.setProperty('--y',(Math.random()*100).toFixed(2)+'%');line.style.setProperty('--delay',(-Math.random()*1.1).toFixed(2)+'s');line.style.setProperty('--len',(35+Math.random()*55).toFixed(1)+'vw');rush.appendChild(line)}}
makeRush();
function changeTopic(){topicPanel.classList.remove('topic-enter');void topicPanel.offsetWidth;topicPanel.classList.add('topic-enter')}
function updateCard({src,alt,title,hint,details,mode}){topicImage.src=src;topicImage.alt=alt;topicVisualTitle.textContent=title;topicVisualHint.textContent=hint;topicDetails.textContent=details;topicCard.dataset.mode=mode||'logo';topicCard.classList.remove('expanded');topicCard.setAttribute('aria-pressed','false')}
async function accelerate({toNight=false,finale=false}={}){if(busy)return;busy=true;st.classList.add('boosting');jp.classList.add('boosting');rush.classList.add('on');const T=window.town,startV=T.v||1,startR=T.roll||1,duration=RM?1.25:2.5;
 await play(duration,t=>{const p=clamp(t/duration),surge=Math.sin(Math.PI*p);T.v=lerp(startV,1+surge*8,ease(clamp(p/.42)));T.roll=lerp(startR,1+surge*8,ease(clamp(p/.42)));jp.style.setProperty('--boost',String(surge));if(t>duration*.43&&!st.classList.contains('night')&&toNight){st.classList.add('night');st.classList.remove('daylight')}if(t>duration*.43&&finale){st.classList.remove('night');st.classList.add('daylight')}});
 T.v=T.roll=1;jp.style.removeProperty('--boost');rush.classList.remove('on');st.classList.remove('boosting');jp.classList.remove('boosting');
 if(toNight){storyStage=1;$('#info').classList.add('story-hidden');topicPanel.hidden=false;topicKicker.textContent='ON-DEVICE DEVELOPMENT';topicTitle.textContent='What AI agent did you utilize?';topicText.innerHTML='<p><b>LLM means large language model:</b> a heavily trained AI that learns patterns from large amounts of text and code to understand prompts and generate responses.</p><p>I used <b>Qwen3 4B</b> locally on my laptop. It is not limited to website design: it also helps me create and edit videos through <b>Remotion</b>. It runs completely offline, with no cloud or API calls and no usage-based API charges, so the app stays private to me. Since each request is processed on my laptop, it avoids the data-centre cooling-water use associated with remote inference.</p>';updateCard({src:'img/dev/qwen3-logo.webp',alt:'Qwen3 logo',title:'Qwen3 4B',hint:'Click to explore the local model',details:'Qwen3 4B · a locally run language model. My private, offline tool for code, web builds and Remotion workflows.',mode:'logo'});topicAccelerate.hidden=true;nextTopic.hidden=false;topicPanel.classList.remove('finale');changeTopic();}
 if(finale){storyStage=3;topicPanel.classList.add('finale');topicKicker.textContent='A NOTE OF GRATITUDE';topicTitle.innerHTML='AI can generate a lot of things, but it can\u2019t generate taste.<small class="tt-cite">\u2014 ako lang nagsabi</small><small class="tt-date">kagabi lang, 12:51am, December 18, 2026</small>';topicText.innerHTML='<p>Thank you to my groupmates, for giving me the freedom to build such a fun website. I managed to create not just a website, but also a tool for myself.</p>';topicShowcaseHidden(true);topicAccelerate.hidden=true;nextTopic.hidden=true;prevTopic.hidden=false;changeTopic();}
 busy=false}
function topicShowcaseHidden(hide){$('#topicShowcase').hidden=hide}
driveBtn.addEventListener('click',()=>accelerate({toNight:true}));
topicCard.addEventListener('click',()=>{const open=topicCard.classList.toggle('expanded');topicCard.setAttribute('aria-pressed',String(open));topicVisualHint.textContent=open?'Click to close':'Click to explore'});
function showInspiration(){storyStage=2;topicPanel.classList.remove('finale');topicShowcaseHidden(false);prevTopic.hidden=true;topicKicker.textContent='VISUAL INSPIRATION';topicTitle.textContent='What inspired you to make Iskafe?';topicText.innerHTML='<p>Iskafe is heavily inspired by the game <b>I Can Smell You From Here</b>. I loved its intimate point of view, atmospheric setting and distinctive hand-crafted presentation.</p><p>I carried that feeling into a café story of my own: a small world to explore, a character to talk to and details that make the experience feel personal.</p>';updateCard({src:'img/dev/i-can-smell-you.webp',alt:'Screenshot from I Can Smell You From Here',title:'I Can Smell You From Here',hint:'Click to reveal the inspiration',details:'The game that inspired Iskafe’s intimate framing, moody atmosphere and visual storytelling.',mode:'game'});topicAccelerate.hidden=false;nextTopic.hidden=true;changeTopic()}
nextTopic.addEventListener('click',()=>{if(busy||storyStage!==1)return;showInspiration()});
/* left arrow on the last slide: go back to the inspiration topic (night again) */
prevTopic.addEventListener('click',()=>{if(busy||storyStage!==3)return;st.classList.remove('daylight');st.classList.add('night');showInspiration()});
topicAccelerate.addEventListener('click',()=>{if(storyStage===2)accelerate({finale:true})});
arrive();
jp.addEventListener('pointerup',()=>{const t=Date.now();if(t-last<450)ride();last=t});jp.addEventListener('dblclick',ride);jp.addEventListener('keydown',e=>{if(e.key=='Enter')ride()});
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
})();
