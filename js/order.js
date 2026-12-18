const EMBED=/[?&]embed=1/.test(location.search);
const tellParent=m=>{if(EMBED)try{parent.postMessage(Object.assign({iskafe:1},m),'*')}catch(_){}};
let cart=[],tab='pastry',final=0;
const ok=c=>c.vi==0||(byId[c.id].cat=='drink'&&c.vi==3);
const lp=l=>byId[l.id].v[l.vi][1]*l.qty,total=()=>cart.reduce((s,l)=>s+lp(l),0);
const lineWeight=l=>{const w=window.ISKAFE_WEIGHT_G&&window.ISKAFE_WEIGHT_G[l.id];return w&&Number.isFinite(w[l.vi])?w[l.vi]*l.qty:null};
const weightText=l=>{const g=lineWeight(l);return g!==null&&window.iskafeFormatWeight?window.iskafeFormatWeight(g,l.id):''};
const match=()=>SETS.find(s=>s.items.length==cart.length&&s.items.every(i=>cart.some(c=>c.id==i&&c.qty==1&&ok(c))));
const setTotal=s=>s.price+cart.reduce((a,c)=>a+(c.vi==3?byId[c.id].v[3][1]-byId[c.id].v[0][1]:0),0);
function hint(){let b=null,n=0;SETS.forEach(s=>{const k=s.items.filter(i=>cart.some(c=>c.id==i)).length;if(k>n){n=k;b=s}});
 if(!b||match())return'';const miss=b.items.filter(i=>!cart.some(c=>c.id==i));
 return miss.length?`<div class="hint">✨ You're close to the <b>${b.name}</b> (${peso(b.price)})! Add: ${miss.map(i=>`<button class="mini" data-add="${i}">+ ${byId[i].name}</button>`).join(' ')}</div>`:''}
let UID=0;const mkl=(id,vi=0,pos,fresh)=>({u:++UID,id,vi,qty:1,pos,fresh});
try{const raw=new URLSearchParams(location.search).get('cart');if(raw){const incoming=JSON.parse(atob(raw));cart=incoming.filter(l=>byId[l.id]&&byId[l.id].v[l.vi]&&l.qty>0).map(l=>({...mkl(l.id,l.vi,null,0),qty:l.qty}))}}catch(_){cart=[]}
function add(id,vi=0,pos,fresh=1){const dr=byId[id].cat=='drink',l=cart.find(c=>c.id==id&&(!dr||c.vi==vi));l?(l.qty++,l.bump=1):cart.push(mkl(id,vi,pos,fresh));draw()}
function load(id){cart=SETS.find(s=>s.id==id).items.map(i=>mkl(i,0,null,'set'));draw();goSlide(1)}
function draw(){
 $('#pal').innerHTML=MENU.filter(p=>p.cat==tab).map(Build.treat).join('');
 $$('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab==tab));
 $('#lines').innerHTML=cart.length?cart.map((l,i)=>{const p=byId[l.id],wt=weightText(l),unlisted=p.cat!=='drink'&&!wt;return`<li><span>${Build.thumbOf(p)} <b>${p.name}</b></span><b>${peso(lp(l))}</b><select data-v="${i}" aria-label="Option">${p.v.map((v,k)=>`<option value="${k}"${k==l.vi?' selected':''}>${v[0]} — ${peso(v[1])}</option>`).join('')}</select><span class="qty"><button data-q="${i}" data-d="-1" aria-label="Less">−</button>${l.qty}<button data-q="${i}" data-d="1" aria-label="More">+</button></span>${wt?`<small class="mass-note">Total solid-food weight: ${wt}</small>`:unlisted?'<small class="mass-note">Gram weight not listed · sold by piece or serving</small>':''}</li>`}).join(''):'<li class="empty">Nothing yet. Drag a treat into the basket!</li>';
 $('#tot').textContent=peso(total());$('#hint').innerHTML=hint();$('#go').disabled=!cart.length;Build.sync();tellParent({t:'cart',cart:cart.map(l=>({id:l.id,vi:l.vi,qty:l.qty}))})}
function result(){
 const s=match(),t=total();final=s?setTotal(s):t;
 $('#res').innerHTML=cart.length?`<span class="tag">${s?'🎉 You built an Iskafe set!':'🧺 You built your very own iscombo!'}</span><h2>${s?s.name:'Your Custom Iscombo'}</h2><ul class="rl">${cart.map((l,k)=>`<li style="--k:${k}">${art(byId[l.id],'sm')} <span class="ln"><span class="nm">Qty ${l.qty} · <b>${byId[l.id].name}</b></span><small>${byId[l.id].v[l.vi][0]}${weightText(l)?` · Total ${weightText(l)}`:byId[l.id].cat!=='drink'?' · Gram weight not listed':''}</small></span><b>${peso(lp(l))}</b></li>`).join('')}</ul><p class="sum">${s?`<s>${peso(t)}</s> `:''}<b class="cnt" data-v="${final}">${peso(final)}</b>${s?` <em>You save ${peso(t-s.price<0?0:t-final)}!</em>`:''}</p><a href="#" data-go="1">← Edit my basket</a>`:`<div class="emptyres"><img class="art" src="img/tray.png" alt=""><h2>Your basket is waiting</h2><p>Pick a signature set or build your own, then come back here to name your iscombo.</p><p>${SETS.map(s=>`<button class="btn" data-load="${s.id}">${s.name.replace('’Di Ba Mahilig Ka sa Ube? Set','Ube Set')} · ${peso(s.price)}</button>`).join('')}<a href="#" class="btn alt" data-go="1">Build my own</a></p></div>`;
 $('#what').textContent=s?s.name:'custom iscombo';$('#ask').hidden=!cart.length;$('#nf').hidden=false;$('#done').hidden=true;$('#steps').hidden=!cart.length;resetJeep();try{rateHide(true)}catch(_){}
 /* v20: while the "walang pantulak" overlay is about to block checkout, don't ask for the name yet.
    The ask is sent once she actually reaches the name step (after "g lang baks, guds na2" or a drink pick). */
 const ptGated=cart.length&&typeof hasDrink==='function'&&!hasDrink()&&!skipPT;
 if(cart.length&&!ptGated)tellParent({t:'name-ask'});
 $$('#res [data-go]').forEach(a=>a.onclick=e=>{e.preventDefault();goSlide(1)})}
document.addEventListener('click',e=>{const t=e.target,d=t.dataset;
 if(d.add)Build.quick(d.add,t);if(d.tab){tab=d.tab;draw()}if(d.load)load(d.load);
 if(d.q){const l=cart[d.q];l.qty+=+d.d;if(l.qty<1)cart.splice(d.q,1);draw()}
 if(t.id=='clr'){cart=[];draw()}if(t.id=='go'){result();goSlide(2)}});
$('#lines').onchange=e=>{const l=cart[e.target.dataset.v];l.vi=+e.target.value;const o=byId[l.id].cat=='drink'&&cart.find(c=>c!==l&&c.id==l.id&&c.vi==l.vi);if(o){o.qty+=l.qty;cart.splice(cart.indexOf(l),1)}draw()};
$('#setlist').innerHTML=SETS.map(s=>setCard(s,`<button class="btn" data-load="${s.id}">Start with this set</button>`)).join('');
/* ---- crew check + jeep take-off confirm ---- */
const CREW=[['kent clarence lim','kent'],['chloe angela moral','chloe'],['may angelica lulon','may'],['charz dominic cerbito','charz'],['mecha joy moises','mecha'],['charles edmon san jose','charles']];
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim();
const crewOf=n=>{const x=norm(n),f=x.split(' ')[0];const c=CREW.find(([full,first])=>x==full||f==first);return c?c[1]:''};
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;let leaving=false,lastRecognizedCrew='';
$('#nm').addEventListener('input',()=>{
 const crew=crewOf($('#nm').value);
 if(crew!==lastRecognizedCrew){
  lastRecognizedCrew=crew;
  if(crew==='chloe'||crew==='kent')tellParent({t:'name-recognized',who:crew});
 }
});
function setStep(n){$$('#steps li').forEach((li,k)=>{li.classList.toggle('done',k<n);li.classList.toggle('on',k==n)})}
function confetti(n,pw=1){if(RM)return;const c=document.createElement('div');c.className='cf';const col=['#a22227','#ffc83d','#5f6849','#fff3b0','#e08a12','#7a1a1a'];
 for(let i=0;i<n;i++){const e=document.createElement('i'),a=Math.random()*Math.PI*2,r=(.35+Math.random()*.65)*340*pw;e.style.cssText=`--dx:${Math.cos(a)*r|0}px;--dy:${(Math.sin(a)*r*.7-120)|0}px;--rot:${(Math.random()*900-450)|0}deg;background:${col[i%col.length]};animation-delay:${(Math.random()*.15).toFixed(2)}s;width:${6+Math.random()*6|0}px;height:${10+Math.random()*8|0}px`;c.appendChild(e)}
 document.body.appendChild(c);setTimeout(()=>c.remove(),2400)}
function countUp(){$$('.cnt').forEach(el=>{const v=+el.dataset.v;if(RM||!v)return;const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/800);el.textContent=peso(Math.round(v*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(f)})(t0)})}
function resetJeep(){leaving=false;setStep(1);const r=$('#road');if(!r)return;r.hidden=false;r.className='road';$('#nm').disabled=false;$('#sub').disabled=false}
$('#nf').onsubmit=e=>{e.preventDefault();const n=$('#nm').value.trim();if(!n||leaving)return;leaving=true;
 const r=$('#road'),w=crewOf(n),orig=final;tellParent({t:'name-submitted',crew:w||'guest'});
 $('#nm').disabled=true;$('#sub').disabled=true;r.className='road rev';setStep(2);$('#tkn').textContent='#IS-'+(100+Math.random()*900|0);
 setTimeout(()=>r.className='road go',RM?0:1400);
 setTimeout(()=>{$('#who').textContent=n;
  const m=$('#crewmsg');m.hidden=!w;m.className='crewmsg '+(w=='chloe'?'free':'dock');
  m.textContent=w=='chloe'?'i gotchu, libre na2 lahat':w?'bawas to sa sahod mo ah':'';
  if(w=='chloe'){final=0;$('#fin').innerHTML=(orig?`<s>${peso(orig)}</s> `:'')+peso(0)}else $('#fin').textContent=peso(final);
  setStep(3);tellParent({t:'done',who:n,total:final});confetti(w=='chloe'?130:55,w=='chloe'?1.4:1);$('#nf').hidden=true;r.hidden=true;const d=$('#done');d.hidden=false;d.classList.remove('in');void d.offsetWidth;d.classList.add('in');rateShow(RM?300:1500)},RM?100:3000)};
const q=new URLSearchParams(location.search);draw();
if(q.get('set'))load(q.get('set'));else if(byId[q.get('add')]){add(q.get('add'));goSlide(1)}else if(EMBED&&cart.length){goSlide(1)}

/* ---- "walang pantulak" gate: no drink in basket → pause before checkout ---- */
const PT_TXT='walang pantulak boseng??',PT_DR=['barako','latte','macchiato','mocha','tsokolate'];
var skipPT=false,ptN=0;
var hasDrink=()=>cart.some(l=>byId[l.id].cat=='drink');
const pt=document.createElement('div');pt.className='pt';pt.hidden=true;
pt.setAttribute('role','dialog');pt.setAttribute('aria-modal','true');pt.setAttribute('aria-labelledby','ptT');
pt.innerHTML=`<div class="pt-fl" aria-hidden="true">${Array.from({length:12},(_,i)=>`<img src="img/${IMG[PT_DR[i%5]]}" alt="" style="--x:${3+i*8.2}%;--d:${7+(i*1.7)%5}s;--s:${-(i*.9)}s;--z:${44+(i*13)%38}px">`).join('')}</div><div class="pt-box"><p class="pt-eye">Teka lang, bossing…</p><h2 id="ptT" class="pt-t" aria-label="${PT_TXT}">${PT_TXT.split(' ').map(w=>`<span class="w" aria-hidden="true">${[...w].map(c=>{const i=ptN++;return`<span class="${c=='?'?'q':''}" style="--i:${i};--r:${i%2?11:-11}deg">${c}</span>`}).join('')}</span>`).join(' ')}</h2><p class="pt-sub">Puro kain, walang inumin? Baka masamid ka. Pick a pantulak:</p><div class="pt-picks">${['barako','latte','tsokolate'].map(id=>`<button class="pt-pick" data-pt="${id}">${art(byId[id],'sm')}<b>${byId[id].name}</b><small>+ ${peso(byId[id].v[0][1])}</small></button>`).join('')}</div><p class="pt-act"><button class="btn" data-pt="more">See all drinks</button><button class="btn alt" data-pt="skip">g lang baks, guds na2</button></p></div>`;
document.body.appendChild(pt);
function ptShow(){pt.hidden=false;pt.classList.remove('out');document.body.classList.add('pt-on');setTimeout(()=>{const b=pt.querySelector('.pt-pick');b&&b.focus({preventScroll:true})},60)}
function ptHide(){pt.classList.add('out');setTimeout(()=>{if(pt.classList.contains('out')){pt.hidden=true;document.body.classList.remove('pt-on')}},260)}
pt.onclick=e=>{const b=e.target.closest('[data-pt]');
 if(!b){if(!e.target.closest('.pt-box'))ptHide();return}
 const k=b.dataset.pt;
 if(k=='skip'){ptHide();skipPT=true;goSlide(2);skipPT=false;return}
 if(byId[k])add(k);tab='drink';draw();ptHide();goSlide(1)};
pt.onpointermove=e=>{const r=innerWidth/2,h=innerHeight/2;pt.style.setProperty('--tx',((e.clientX-r)/r).toFixed(2));pt.style.setProperty('--ty',((e.clientY-h)/h).toFixed(2))};
addEventListener('keydown',e=>{if(e.key=='Escape'&&!pt.hidden)ptHide()});
const _g=goSlide;goSlide=function(i){
 if(i==2&&cart.length&&!hasDrink()&&!skipPT){ptShow();return}
 _g(i);if(i==2){result();if(cart.length){countUp();confetti(match()?60:26)}}};if(!cart.length)result();

const _pc=$('.c1 .paperc');if(_pc)$('.c1').addEventListener('pointermove',e=>{_pc.style.setProperty('--tx',((e.clientX/innerWidth-.5)*2).toFixed(2));_pc.style.setProperty('--ty',((e.clientY/innerHeight-.5)*2).toFixed(2))});


/* ---- "pa-rate nga baks" floating rating card (after order) ---- */
const RT_TXT='pa-rate nga baks, khob khun ka.';
const RT_MSG=['','arayy mo, ganyanan ah','ginawa ko naman lahat?','yeyy, salamuch','wawhh, galing mangbola','22o bah????'];
const RT_STAR='<svg viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="rtg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#ffc83d"/><stop offset="1" stop-color="#e08a12"/></linearGradient></defs><path d="M24 3.5l6.1 13.2 14.4 1.7-10.7 9.8 2.9 14.2L24 35.3 11.3 42.4l2.9-14.2L3.5 18.4l14.4-1.7z" fill="url(#rtg)" stroke="#7a1a1a" stroke-width="2.4" stroke-linejoin="round"/><path d="M22 14l2.5-4" stroke="#fff" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>';
var rtVal=0,rtLock=false,rtTimer=0,rtDone=false;
var rt=document.createElement('aside');rt.className='rt';rt.hidden=true;rt.setAttribute('role','dialog');rt.setAttribute('aria-labelledby','rtT');
rt.innerHTML=`<div class="rt-fx" aria-hidden="true"><img class="fb" src="img/bean1.png" alt="" style="--x:10%;--d:9s;--s:0s;--w:20px"><img class="fb" src="img/bean2.png" alt="" style="--x:46%;--d:11s;--s:-3s;--w:16px"><img class="fb" src="img/bean1.png" alt="" style="--x:82%;--d:10s;--s:-6s;--w:22px"><i class="rt-spk" style="left:8%;top:18%;--s:0s">✦</i><i class="rt-spk" style="left:90%;top:26%;--s:-.8s">✦</i><i class="rt-spk" style="left:70%;top:82%;--s:-1.6s">✦</i></div>
<button class="rt-x" aria-label="Close"><span></span></button>
<p class="rt-eye"><img src="img/lantern.png" alt=""> one last thing <img src="img/lantern.png" alt=""></p>
<h3 class="rt-t" id="rtT" aria-label="${RT_TXT}">${RT_TXT.split(' ').map((w,wi)=>`<span class="w" aria-hidden="true">${[...w].map((c,ci)=>`<span style="--i:${wi*5+ci}">${c}</span>`).join('')}</span>`).join(' ')}</h3>
<div class="rt-stars" role="radiogroup" aria-label="Rate your Iskafe experience out of 5">${[1,2,3,4,5].map(n=>`<button type="button" class="rt-s" role="radio" aria-checked="false" aria-label="${n} star${n>1?'s':''}" data-n="${n}" style="--k:${n}">${RT_STAR}</button>`).join('')}</div>
<p class="rt-msg" aria-live="polite">tap a star, baks</p>
<div class="rt-ty" hidden><b>Salamat, <span class="rt-who"></span>! ✦</b><small>see you again sa Don Fabian</small></div>`;
document.body.appendChild(rt);
const rtS=[...rt.querySelectorAll('.rt-s')],rtMsg=rt.querySelector('.rt-msg');
function rtPaint(n,hover){rtS.forEach((b,i)=>{b.classList.toggle('on',i<n);b.classList.toggle('hov',!!hover&&i<n)});
 rt.style.setProperty('--glow',(n/5).toFixed(2));if(n)rtMsg.textContent=RT_MSG[n];else if(!rtVal)rtMsg.textContent='tap a star, baks'}
function rtBurst(el,n){if(RM)return;const r=el.getBoundingClientRect(),c=document.createElement('div');c.className='rt-bu';
 for(let i=0;i<6+n*3;i++){const e=document.createElement('i'),a=Math.random()*6.283,d=30+Math.random()*(40+n*14);
  e.textContent=i%3?'✦':'★';e.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;--dx:${Math.cos(a)*d|0}px;--dy:${Math.sin(a)*d-20|0}px;--sz:${10+Math.random()*12|0}px;color:${['#ffc83d','#fff3b0','#e08a12','#a22227'][i%4]}`;c.appendChild(e)}
 document.body.appendChild(c);setTimeout(()=>c.remove(),1100)}
function rtPick(n,el){if(rtLock)return;rtVal=n;rtLock=true;rtPaint(n);
 rtS.forEach((b,i)=>b.setAttribute('aria-checked',i==n-1?'true':'false'));
 rtBurst(el,n);if(n>=4)confetti(n==5?70:30,n==5?1:.7);
 rt.classList.add('rated');rt.dataset.v=n;
 try{const l=JSON.parse(localStorage.getItem('iskafe_ratings')||'[]');l.push({t:Date.now(),n,tkn:$('#tkn').textContent});localStorage.setItem('iskafe_ratings',JSON.stringify(l.slice(-50)))}catch(_){}
 setTimeout(()=>{rt.querySelector('.rt-who').textContent=$('#who').textContent;rt.querySelector('.rt-ty').hidden=false;rt.querySelector('.rt-stars').classList.add('thx')},RM?100:700);
 rtTimer=setTimeout(()=>rateHide(),RM?2500:5200)}
rtS.forEach((b,i)=>{
 b.onmouseenter=()=>{if(!rtLock)rtPaint(i+1,true)};
 b.onfocus=()=>{if(!rtLock)rtPaint(i+1,true)};
 b.onclick=()=>rtPick(i+1,b);
 b.onkeydown=e=>{const k=e.key;if(k=='ArrowRight'||k=='ArrowUp'){e.preventDefault();rtS[Math.min(4,i+1)].focus()}if(k=='ArrowLeft'||k=='ArrowDown'){e.preventDefault();rtS[Math.max(0,i-1)].focus()}}});
rt.querySelector('.rt-stars').onmouseleave=()=>{if(!rtLock)rtPaint(0)};
rt.querySelector('.rt-x').onclick=()=>rateHide();
rt.addEventListener('pointermove',e=>{const b=rt.getBoundingClientRect();rt.style.setProperty('--tx',(((e.clientX-b.left)/b.width-.5)*2).toFixed(2));rt.style.setProperty('--ty',(((e.clientY-b.top)/b.height-.5)*2).toFixed(2))});
function rateShow(delay){clearTimeout(rtTimer);rtVal=0;rtLock=false;rtPaint(0);rt.classList.remove('rated','out');rt.querySelector('.rt-ty').hidden=true;rt.querySelector('.rt-stars').classList.remove('thx');rtMsg.textContent='tap a star, baks';
 rtS.forEach(b=>b.setAttribute('aria-checked','false'));
 setTimeout(()=>{if($('#done').hidden)return;rt.hidden=false;rt.classList.remove('in');void rt.offsetWidth;rt.classList.add('in')},delay)}
function rateHide(now){if(!rt)return;clearTimeout(rtTimer);if(now){rt.hidden=true;return}rt.classList.add('out');setTimeout(()=>{if(rt.classList.contains('out'))rt.hidden=true},500)}


/* ---- two-step confirm when chloe types her name: "kaw talaga to.......?" then "siyang tunay" ---- */
const CT_STEPS=['kaw talaga to.......?','siyang tunay'];let ctN=0,ctOk=false,ctStep=0;
const ctLetters=t=>{ctN=0;return t.split(' ').map(w=>`<span class="w" aria-hidden="true">${[...w].map(c=>{const i=ctN++;return`<span class="${c=='?'?'q':''}" style="--i:${i};--r:${i%2?11:-11}deg">${c}</span>`}).join('')}</span>`).join(' ')};
function ctSay(k){ctStep=k;const h=ct.querySelector('#ctT');h.setAttribute('aria-label',CT_STEPS[k]);h.innerHTML=ctLetters(CT_STEPS[k])}
const ct=document.createElement('div');ct.className='pt ct';ct.hidden=true;
ct.setAttribute('role','dialog');ct.setAttribute('aria-modal','true');ct.setAttribute('aria-labelledby','ctT');
ct.innerHTML=`<div class="pt-fl" aria-hidden="true">${Array.from({length:12},(_,i)=>`<img src="img/bean${1+i%2}.png" alt="" style="--x:${3+i*8.2}%;--d:${7+(i*1.7)%5}s;--s:${-(i*.9)}s;--z:${26+(i*11)%26}px">`).join('')}</div><div class="pt-box"><p class="pt-eye">Teka lang, Chloe…</p><h2 id="ctT" class="pt-t" aria-label="${CT_STEPS[0]}">${ctLetters(CT_STEPS[0])}</h2><p class="pt-act ct-act"><button class="btn alt" data-ct="no">hinde, bumawi ka nlng ng tulog.</button><button class="btn" data-ct="yes">yes i</button></p></div>`;
document.body.appendChild(ct);
function ctShow(){ctSay(0);ct.hidden=false;ct.classList.remove('out');document.body.classList.add('pt-on');setTimeout(()=>{const b=ct.querySelector('[data-ct="yes"]');b&&b.focus({preventScroll:true})},60)}
function ctHide(){ct.classList.add('out');setTimeout(()=>{if(ct.classList.contains('out')){ct.hidden=true;document.body.classList.remove('pt-on')}},260)}
function ctToast(t){const e=document.createElement('div');e.className='ct-toast';e.textContent=t;e.setAttribute('role','status');document.body.appendChild(e);setTimeout(()=>e.remove(),3200)}
const _sub=$('#nf').onsubmit;
$('#nf').onsubmit=e=>{e.preventDefault();const n=$('#nm').value.trim();
 if(n&&!leaving&&!ctOk&&crewOf(n)=='chloe'){ctShow();return}
 ctOk=false;_sub(e)};
ct.onclick=e=>{const b=e.target.closest('[data-ct]');if(!b)return;
 if(b.dataset.ct=='yes'){if(ctStep<CT_STEPS.length-1){ctSay(ctStep+1);return}tellParent({t:'chloe-yes'});ctHide();ctOk=true;setTimeout(()=>$('#nf').requestSubmit?$('#nf').requestSubmit():$('#nf').dispatchEvent(new Event('submit',{cancelable:true})),280)}
 else{tellParent({t:'chloe-no'});ctHide();$('#nm').value='';lastRecognizedCrew='';setTimeout(()=>$('#nm').focus({preventScroll:true}),300);ctToast('sige baks, pahinga ka muna.')}};
ct.onpointermove=e=>{const r=innerWidth/2,h=innerHeight/2;ct.style.setProperty('--tx',((e.clientX-r)/r).toFixed(2));ct.style.setProperty('--ty',((e.clientY-h)/h).toFixed(2))};
addEventListener('keydown',e=>{if(e.key=='Escape'&&!ct.hidden){ctHide();$('#nm').value=''}});

/* ---- developer route: capture the cashier form before normal checkout handlers ---- */
let devBypass=false,devGateOpen=false;
const cashierForm=$('#nf');
function devWarm(){
 if($('link[data-dev]'))return;
 const files=['dev.html','css/dev.css','js/scene.js','js/dev.js','img/jeep.webp',
  ...['town','back','hero','plain','street','front'].map(n=>`img/town/${n}.webp`),
  'fonts/londrina-solid-latin-400-normal.woff2','fonts/chewy-latin-400-normal.woff2'];
 files.forEach(h=>{const l=document.createElement('link');l.rel='prefetch';l.href=h;l.dataset.dev='1';document.head.append(l)});
}
function devVeil(){
 let doc=document;
 try{if(EMBED&&window.top&&window.top.document)doc=window.top.document}catch(_){}
 if(doc.getElementById('devveil'))return;
 const v=doc.createElement('div');v.id='devveil';
 v.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#eec3a0;opacity:0;transition:opacity .28s;pointer-events:none';
 doc.body.append(v);void v.offsetWidth;v.style.opacity='1';
}
function goToDev(){
 devVeil();
 let base=location.href;
 if(EMBED){try{base=parent.location.href}catch(_){}}
 const target=new URL('dev.html',base).href;
 setTimeout(()=>{
  if(EMBED&&window.parent!==window){
   /* The cashier lives in a minimized iframe. Ask the café page to replace
      the whole viewport with Dev, then keep a direct top-level fallback. */
   try{parent.postMessage({iskafe:1,t:'dev-route'},'*')}catch(_){}
   setTimeout(()=>{try{window.top.location.replace(target)}catch(_){location.replace(target)}},220);
  }else location.replace(target);
 },matchMedia('(prefers-reduced-motion:reduce)').matches?80:500);
}
function devAsk(){
 if(devGateOpen)return;
 devGateOpen=true;
 let g=$('#dgate');
 if(!g){
  g=document.createElement('section');g.id='dgate';g.className='dgate';
  g.setAttribute('role','dialog');g.setAttribute('aria-modal','true');g.setAttribute('aria-labelledby','dgt');
  g.innerHTML='<p id="dgt">ano muna magic word?</p><form novalidate><input id="dgp" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="password" aria-label="Password" required><button class="btn" type="submit">sige</button><button class="btn alt" type="button" id="dgc">cancel</button></form>';
  const road=$('#road');if(road&&road.parentNode)road.insertAdjacentElement('afterend',g);else cashierForm.insertAdjacentElement('afterend',g);
  const passForm=g.querySelector('form');
  passForm.addEventListener('submit',ev=>{
   ev.preventDefault();const value=$('#dgp').value.trim().toLowerCase();
   if(value==='jums'){
    g.hidden=true;devGateOpen=false;leaving=true;tellParent({t:'kent-success'});
    $('#nm').disabled=true;$('#sub').disabled=true;
    const roadEl=$('#road');
    if(roadEl){roadEl.className='road rev dv';setTimeout(()=>roadEl.className='road go dv',matchMedia('(prefers-reduced-motion:reduce)').matches?0:250)}
    setTimeout(goToDev,2200);
   }else{
    tellParent({t:'kent-fail'});$('#dgt').textContent='mali, boss! sige, order mo na lang yan.';$('#dgp').value='';
    setTimeout(()=>{
     g.hidden=true;devGateOpen=false;devBypass=true;
     if(cashierForm.requestSubmit)cashierForm.requestSubmit();
     else cashierForm.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
    },3200);
   }
  });
  $('#dgc').addEventListener('click',()=>{
   g.hidden=true;devGateOpen=false;$('#nm').focus({preventScroll:true});
  });
 }
 devWarm();g.hidden=false;$('#dgp').value='';$('#dgt').textContent='ano muna magic word?';
 setTimeout(()=>$('#dgp').focus({preventScroll:true}),40);
}
/* Capture phase guarantees Kent is checked before the order/Chloe handlers. */
cashierForm.addEventListener('submit',ev=>{
 if(devBypass){devBypass=false;return;}
 const n=$('#nm').value.trim();
 if(!n||leaving||crewOf(n)!=='kent')return;
 ev.preventDefault();ev.stopImmediatePropagation();devAsk();
},true);
addEventListener('pageshow',e=>{if(e.persisted){const v=$('#devveil');if(v)v.remove();}});
