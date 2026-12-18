/* Iskafe drink engine: empty vessels (same ones as the menu cutouts), a light liquid simulation, and the auto-pour timeline.
   Canvas only runs while something is moving, so it stays gentle on low-spec laptops. */
const VS=(()=>{
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const TOP=22,S=3,INK='#8c9a9e';
const DEFS=`<defs><filter id="r" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.5"/></filter>
<linearGradient id="gl" x1="0" x2="1"><stop offset="0" stop-color="#bcd3d9" stop-opacity=".62"/><stop offset=".3" stop-color="#fff" stop-opacity=".16"/><stop offset=".72" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#a9c4cb" stop-opacity=".66"/></linearGradient>
<linearGradient id="cr" x1="0" x2="1"><stop offset="0" stop-color="#fffdf8"/><stop offset=".6" stop-color="#f3efe6"/><stop offset="1" stop-color="#d9d4c8"/></linearGradient>
<radialGradient id="in" cx=".5" cy=".25" r=".8"><stop offset="0" stop-color="#f6f1e6"/><stop offset="1" stop-color="#cfc7b7"/></radialGradient></defs>`;
const TALL={kind:'glass',w:120,h:236,cx:60,y0:216,y1:34,rim:18,scale:.17,
 clip:'M16 23 L26 206 Q27 216 36 216 L84 216 Q93 216 94 206 L104 23 Z',
 back:`<ellipse cx="68" cy="230" rx="46" ry="6" fill="#5a3a1c" opacity=".2"/><path d="M12 18 L22 212 Q23 226 36 226 L84 226 Q97 226 98 212 L108 18 Z" fill="url(#gl)"/><ellipse cx="60" cy="18" rx="48" ry="5" fill="#fff" fill-opacity=".35" stroke="${INK}" stroke-width="1.2"/>`,
 front:`<path d="M12 18 L22 212 Q23 226 36 226 L84 226 Q97 226 98 212 L108 18" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M24 208 Q26 218 36 218 L84 218 Q94 218 96 208" fill="none" stroke="${INK}" stroke-width="1.1" opacity=".7"/><path d="M28 34 L35 196" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/><path d="M99 40 L92 190" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".55"/><path d="M12 18 Q60 30 108 18" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".55"/>`};
const GOB={kind:'glass',w:140,h:236,cx:60,y0:158,y1:34,rim:18,scale:.19,
 clip:'M25 23 L30 128 Q33 152 56 158 L64 158 Q87 152 90 128 L95 23 Z',
 back:`<ellipse cx="72" cy="226" rx="50" ry="6" fill="#5a3a1c" opacity=".2"/><path d="M96 48 C134 42 138 100 92 114" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" opacity=".85"/><path d="M96 48 C134 42 138 100 92 114" fill="none" stroke="#e6f0f2" stroke-width="6.5" stroke-linecap="round"/><path d="M92 42 L102 42" stroke="${INK}" stroke-width="3"/><path d="M54 162 Q58 172 55 184 L65 184 Q62 172 66 162 Z" fill="url(#gl)" stroke="${INK}" stroke-width="1.3"/><ellipse cx="60" cy="188" rx="11" ry="5" fill="url(#gl)" stroke="${INK}" stroke-width="1.3"/><path d="M55 191 Q57 200 55 206 L65 206 Q63 200 65 191" fill="url(#gl)" stroke="${INK}" stroke-width="1.2"/><ellipse cx="60" cy="208" rx="10" ry="4" fill="url(#gl)" stroke="${INK}" stroke-width="1.2"/><path d="M26 226 Q28 214 54 211 L66 211 Q92 214 94 226 Q60 236 26 226 Z" fill="url(#gl)" stroke="${INK}" stroke-width="1.5"/><path d="M20 18 L26 132 Q30 160 56 165 L64 165 Q90 160 94 132 L100 18 Z" fill="url(#gl)"/><ellipse cx="60" cy="18" rx="40" ry="5" fill="#fff" fill-opacity=".35" stroke="${INK}" stroke-width="1.2"/>`,
 front:`<path d="M20 18 L26 132 Q30 160 56 165 L64 165 Q90 160 94 132 L100 18" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M30 128 Q33 152 56 158 L64 158 Q87 152 90 128" fill="none" stroke="${INK}" stroke-width="1" opacity=".6"/><path d="M31 36 L35 124" stroke="#fff" stroke-width="4.5" stroke-linecap="round" opacity=".7"/><path d="M89 44 L87 120" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".55"/><path d="M20 18 Q60 28 100 18" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".55"/>`};
function cupDef(o){const {w,h,cx,rim,rx,ry,top,bot,bw,sy,sr,sc}=o;
 const L=cx-bw,Rr=cx+bw;
 return{kind:'cup',w,h,cx,rim,rx,ry,scale:o.scale,
 back:`<ellipse cx="${cx+14}" cy="${sy+22}" rx="${sr-8}" ry="10" fill="#5a3a1c" opacity=".2"/><ellipse cx="${cx}" cy="${sy}" rx="${sr}" ry="${sr*.24}" fill="url(#cr)" stroke="${INK}" stroke-width="1.4"/><ellipse cx="${cx}" cy="${sy-3}" rx="${sr*.56}" ry="${sr*.13}" fill="none" stroke="#c9cfd1" stroke-width="1.3"/><path d="M${Rr-4} ${rim+14} L${Rr+26} ${rim+12} Q${Rr+42} ${rim+16} ${Rr+38} ${rim+34} Q${Rr+32} ${rim+58} ${Rr-8} ${rim+58}" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M${Rr-4} ${rim+14} L${Rr+26} ${rim+12} Q${Rr+42} ${rim+16} ${Rr+38} ${rim+34} Q${Rr+32} ${rim+58} ${Rr-8} ${rim+58}" fill="none" stroke="#f6f2ea" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M${L} ${rim} Q${L+3} ${bot-20} ${cx-bw*.55} ${bot} L${cx+bw*.55} ${bot} Q${Rr-3} ${bot-20} ${Rr} ${rim} Z" fill="url(#cr)" stroke="${INK}" stroke-width="1.5"/><ellipse cx="${cx}" cy="${rim}" rx="${rx+7}" ry="${ry+4}" fill="url(#cr)" stroke="${INK}" stroke-width="1.4"/><ellipse cx="${cx}" cy="${rim}" rx="${rx}" ry="${ry}" fill="url(#in)"/><ellipse cx="${cx}" cy="${rim+ry*.35}" rx="${rx*.62}" ry="${ry*.5}" fill="#8a7f6c" opacity=".18"/>`,
 front:`<ellipse cx="${cx}" cy="${rim}" rx="${rx}" ry="${ry}" fill="none" stroke="#a9aeb0" stroke-width="1.6"/><path d="M${L+10} ${rim+26} Q${L+18} ${bot-14} ${cx-bw*.5} ${bot-4}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/><path d="M${Rr-10} ${rim+24} Q${Rr-12} ${bot-18} ${cx+bw*.5} ${bot-6}" fill="none" stroke="#cfc9bb" stroke-width="3" stroke-linecap="round" opacity=".6"/>`}}
const CUPB=cupDef({w:250,h:182,cx:122,rim:66,rx:66,ry:33,bot:148,bw:74,sy:148,sr:118,scale:.3});
const CUPT=cupDef({w:256,h:176,cx:124,rim:68,rx:74,ry:37,bot:140,bw:80,sy:142,sr:124,scale:.31});
const VES={tall:TALL,goblet:GOB,cupB:CUPB,cupT:CUPT};
/* recipes: layers poured bottom→top: [name, colour, share of the fill] */
const REC={
 latte:{v:'goblet',y1:25,fill:1,L:[['condensed milk','#f2d9b9',.36],['espresso','#a15a28',.14,'#3a2012'],['steamed milk','#ecd8bd',.24],['milk foam','#fcf8ef',.26]],top:'dome'},
 barako:{v:'cupB',L:[['Barako brew','#1a0d05',1]],top:'crema'},
 macchiato:{v:'tall',y1:34,fill:.97,L:[['steamed milk','#f3dec0',.62],['espresso','#b9763c',.18,'#3a2012'],['caramel foam','#dba26d',.2,'#c98a44']],top:'swirl'},
 mocha:{v:'tall',y1:34,fill:.97,L:[['chocolate','#6c3b1f',.3],['espresso','#b6713a',.28,'#3a2012'],['cold milk','#f1dfc6',.42]],top:'marble'},
 tsokolate:{v:'cupT',L:[['tablea chocolate','#5a2d18',.66],['steamed milk','#c08a58',.34,'#f2e1c6']],top:'fern'}};
const rec=id=>REC[id]||REC.barako,ves=id=>VES[rec(id).v];const Y1=st=>st.r.y1||st.v.y1;
const svgOf=(v,inner,h)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${v.w} ${h}">${DEFS}<g filter="url(#r)">${inner}</g></svg>`;
const uri=s=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
const thumbCache={};
const thumb=id=>thumbCache[id]||(thumbCache[id]=uri(svgOf(ves(id),ves(id).back+ves(id).front,ves(id).h)));
const artCache={};
function art(vk){const v=VES[vk];if(artCache[vk])return artCache[vk];
 const mk=inner=>new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=uri(svgOf(v,inner,v.h))});
 return artCache[vk]=Promise.all([mk(v.back),mk(v.front)]).then(([b,f])=>({b,f}))}
Object.keys(VES).forEach(art);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,R=Math.random;
/* Keep size differences legible but proportional across Munti, Medya and Tandayag. */
const sizeScale=[.86,1,1.10];
const optOf=vi=>({iced:vi>=3,size:vi%3});
const live=new Set();let raf=0,last=0;
function loop(ts){const dt=Math.min(.034,(ts-last)/1000||.016);last=ts;
 for(const st of [...live]){update(st,dt);draw(st);if(idle(st))live.delete(st)}
 raf=live.size?requestAnimationFrame(loop):0}
function wake(st){live.add(st);if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}}
const idle=st=>!st.tl&&!st.parts.length&&!st.plumes.length&&!st.iceBusy&&st.energy<.02;
const N=26;
function make(id,vi,opts={}){
 const r=rec(id),v=ves(id),o=optOf(vi);
 const el=document.createElement('div');el.className='dr '+v.kind;
 el.innerHTML=`<canvas class="drc"></canvas><i class="strm"></i><div class="pit"><svg viewBox="0 0 100 90" aria-hidden="true"><defs><clipPath id="pc${id}"><path d="M10 12 L82 16 Q88 18 86 28 L82 74 Q82 84 70 84 L30 84 Q18 84 18 74 Z"/></clipPath></defs><path d="M86 30 Q106 30 102 54 Q98 70 84 68" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M86 30 Q106 30 102 54 Q98 70 84 68" fill="none" stroke="#eef2f3" stroke-width="4.5" stroke-linecap="round"/><path d="M4 12 L10 12 L18 74 Q18 84 30 84 L70 84 Q82 84 82 74 L86 28 Q88 18 82 16 L10 12 Z" fill="#f1f4f5" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><rect x="10" y="30" width="80" height="60" fill="var(--ing,#fff)" clip-path="url(#pc${id})" opacity=".92"/><path d="M24 26 L28 70" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/></svg></div><i class="straw"></i><span class="steam"><i></i><i></i><i></i></span><b class="cap"></b>`;
 el.style.setProperty('--sx',v.cx/v.w*100+'%');el.style.setProperty('--sy',(TOP+v.rim-24)/(v.h+TOP)*100+'%');const cv=$('.drc',el);cv.width=v.w*S;cv.height=(v.h+TOP)*S;
 const st={id,r,v,el,cv,ctx:cv.getContext('2d'),vi,iced:o.iced,L:r.L.map(l=>({n:l[0],c:l[1],a:l[2],pc:l[3],amt:0})),
  h:new Float32Array(N),vel:new Float32Array(N),tilt:0,tv:0,energy:0,parts:[],plumes:[],ice:[],iceBusy:false,top:0,tl:null,stream:null,done:false,art:null,bub:[],cubesOn:false,t:0};
 for(let i=0;i<26;i++)st.bub.push({x:.08+R()*.84,r:1.4+R()*2.6,d:R()});
 setIced(st,o.iced);
 art(r.v).then(a=>{st.art=a;if(opts.instant)fill(st);draw(st)});
 return st}
function setIced(st,on){st.iced=on;st.el.classList.toggle('iced',on);st.el.classList.toggle('hot',!on);
 if(on&&!st.ice.length&&st.done)spawnIce(st,true);if(!on)st.ice=[]}
function setOpt(st,vi){st.vi=vi;const o=optOf(vi);if(o.iced!==st.iced)setIced(st,o.iced);wake(st)}
function fill(st){st.tl=null;$('.pit',st.el).classList.remove('on');$('.cap',st.el).classList.remove('on');$('.strm',st.el).style.display='none';st.L.forEach(l=>l.amt=l.a);st.top=1;st.done=true;st.el.classList.add('done');if(st.iced&&!st.ice.length)spawnIce(st,true);draw(st)}
const FILL=st=>st.r.fill?(st.iced?st.r.fill*.9:st.r.fill):(st.iced?.84:.94);
function levels(st){let c=0;return st.L.map(l=>(c+=l.amt,c*FILL(st)))}
function spawnIce(st,settled){const v=st.v,n=v.kind=='cup'?3:4;st.ice=[];
 for(let i=0;i<n;i++){const s=v.kind=='cup'?11:13+R()*3;
  const x=v.kind=='cup'?v.cx+(i-(n-1)/2)*v.rx*.55+R()*6-3:v.cx+(i-(n-1)/2)*17+R()*6-3;
  st.ice.push({x,y:settled?-999:-30-i*14,vy:0,s,rot:(R()-.5)*50,landed:settled,d:i*.12})}
 st.iceBusy=!settled}
function kick(st,x01,amp){const i=clamp(Math.round(x01*(N-1)),1,N-2);st.vel[i]+=amp;st.vel[i-1]+=amp*.5;st.vel[i+1]+=amp*.5;wake(st)}
function slosh(st,a){st.tv+=a;wake(st)}
function waveAt(st,x01){const f=x01*(N-1),i=clamp(f|0,0,N-2),t=f-i;return lerp(st.h[i],st.h[i+1],t)+st.tilt*(x01-.5)*18}
function update(st,dt){st.t+=dt;
 const K=520,Sp=26,D=2.1,sub=2,d=dt/sub;
 for(let s=0;s<sub;s++){for(let i=0;i<N;i++){const l=st.h[i?i-1:1],r=st.h[i<N-1?i+1:N-2];
   st.vel[i]+=(K*(l+r-2*st.h[i])-Sp*st.h[i]-D*st.vel[i])*d}
  for(let i=0;i<N;i++){st.h[i]=clamp(st.h[i]+st.vel[i]*d,-3.4,3.4)}
  st.tilt+=st.tv*d;st.tv+=(-30*st.tilt-3.2*st.tv)*d;st.tilt=clamp(st.tilt,-.5,.5)}
 let e=Math.abs(st.tv)+Math.abs(st.tilt);for(let i=0;i<N;i++)e+=Math.abs(st.vel[i])*.02+Math.abs(st.h[i])*.05;st.energy=e;
 if(st.tl)timeline(st,dt);
 st.parts=st.parts.filter(p=>{p.life-=dt;p.vy+=240*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;return p.life>0});
 st.plumes=st.plumes.filter(p=>{p.life-=dt;p.y+=p.vy*dt;p.r+=p.gr*dt;return p.life>0});
 if(st.ice.length){const lv=levels(st),F=lv[lv.length-1];let busy=false;
  for(const c of st.ice){if(c.d>0){c.d-=dt;busy=true;continue}if(c.landed&&c.y==-999)continue;
   const v=st.v;let tgt;
   if(v.kind=='cup'){tgt=v.rim+v.ry*.12+(c.x-v.cx)*.05}
   else{const sy=v.y0-(v.y0-Y1(st))*F,rest=v.y0-c.s*.55-(c.x%7);tgt=Math.min(rest,sy-c.s*.42+waveAt(st,c.x/v.w)*.8)}
   if(!c.landed){c.vy+=300*dt;c.y+=c.vy*dt;if(c.y>=tgt){c.y=tgt;c.landed=true;kick(st,c.x/v.w,12+R()*8);splash(st,c.x,tgt,'#cfe8f0',5);c.vy=0}busy=true}
   else{c.y+=(tgt-c.y)*Math.min(1,9*dt)}}
  st.iceBusy=busy}}
function splash(st,x,y,col,n){for(let i=0;i<n;i++)st.parts.push({x,y,vx:(R()-.5)*60,vy:-(30+R()*70),life:.45+R()*.3,r:1+R()*1.6,c:col})}
/* ---- timeline ---- */
const T=(d,f)=>({d,f});
function start(st,cb){
 const v=st.v,steps=[];
 steps.push({k:'lift',d:RM?.01:.45});
 if(st.iced&&v.kind=='glass')steps.push({k:'ice',d:RM?.01:.75});
 st.L.forEach((l,i)=>steps.push({k:'pour',i,d:RM?.01:.42+l.a*1.5}));
 if(st.iced&&v.kind=='cup')steps.push({k:'ice',d:RM?.01:.7});
 steps.push({k:'top',d:RM?.01:1.1});
 steps.push({k:'settle',d:RM?.01:.5});
 st.tl={steps,i:-1,t:0,cb};st.done=false;next(st);wake(st)}
function setStream(st,on,col,x,ey){const s=$('.strm',st.el),cv=st.cv;
 if(!on){s.style.display='none';return}
 const sx=x/v_w(st)*100,sy=(TOP+st.v.rim-24)/(st.v.h+TOP)*100,e=(TOP+ey)/(st.v.h+TOP)*100;
 s.style.cssText=`display:block;left:${sx}%;top:${sy}%;height:${Math.max(0,e-sy)}%;--ing:${col}`}
const v_w=st=>st.v.w;
function next(st){const tl=st.tl;tl.i++;tl.t=0;const s=tl.steps[tl.i];
 if(!s){endTl(st);return}
 const pit=$('.pit',st.el),cap=$('.cap',st.el);
 if(s.k=='lift'){st.el.dispatchEvent(new CustomEvent('vsfocus',{bubbles:true}));slosh(st,RM?0:-5)}
 if(s.k=='ice')spawnIce(st,false);
 if(s.k=='pour'){const l=st.L[s.i];pit.style.setProperty('--ing',l.pc||l.c);pit.classList.add('on');cap.textContent='pouring '+l.n+'…';cap.classList.add('on');s.dur=s.d}
 if(s.k=='top'){pit.classList.remove('on');cap.classList.remove('on');setStream(st,false);if(st.iced)$('.straw',st.el).classList.add('on')}
 if(s.k=='settle'){slosh(st,RM?0:4)}}
function endTl(st){const cb=st.tl&&st.tl.cb;st.tl=null;st.done=true;st.el.classList.add('done');st.el.dispatchEvent(new CustomEvent('vsunfocus',{bubbles:true}));cb&&cb(st)}
function timeline(st,dt){const tl=st.tl,s=tl.steps[tl.i];if(!s){return}
 tl.t+=dt;const p=clamp(tl.t/s.d,0,1),v=st.v;
 if(s.k=='pour'){const l=st.L[s.i];
  // wait a beat for the pitcher to tip before the stream starts
  const q=clamp((p-.14)/.86,0,1);l.amt=l.a*q;
  const lv=levels(st),F=lv[lv.length-1],sy=surfaceY(st,F);
  if(q>0&&q<1){setStream(st,true,l.pc||l.c,v.cx,sy);
   if(R()<.55)kick(st,.5+(R()-.5)*.12,2.2);
   if(R()<.5)splash(st,v.cx+(R()-.5)*8,sy,l.pc||l.c,1);
   if(R()<.35&&v.kind=='glass')st.plumes.push({x:v.cx+(R()-.5)*10,y:sy+2,r:4,gr:9,vy:16+R()*16,life:.9,c:l.pc||l.c,i:s.i});
   if(R()<.3&&v.kind=='cup')st.plumes.push({x:v.cx+(R()-.5)*16,y:v.rim+4,r:5,gr:14,vy:0,life:.8,c:l.pc||l.c,i:s.i})}
  else setStream(st,false);
  if(p>=1){$('.pit',st.el).classList.remove('on');setStream(st,false);$('.cap',st.el).classList.remove('on')}}
 if(s.k=='top'){st.top=p}
 if(p>=1&&(s.k!='pour'||tl.t>=s.d))next(st)}
function surfaceY(st,F){const v=st.v;if(v.kind=='glass')return v.y0-(v.y0-Y1(st))*F;
 return Math.min(v.rim+v.ry*(2.1-1.9*F)*.86,v.rim+v.ry*.45)}
/* ---- drawing ---- */
function sm(ctx,pts){ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length-1;i++){const mx=(pts[i][0]+pts[i+1][0])/2,my=(pts[i][1]+pts[i+1][1])/2;ctx.quadraticCurveTo(pts[i][0],pts[i][1],mx,my)}const l=pts[pts.length-1];ctx.lineTo(l[0],l[1])}
function draw(st){const a=st.art,ctx=st.ctx,v=st.v;if(!a||!a.b)return;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,st.cv.width,st.cv.height);
 ctx.setTransform(S,0,0,S,0,TOP*S);
 ctx.drawImage(a.b,0,0,v.w,v.h);
 if(v.kind=='glass')glassLiquid(st);else cupLiquid(st);
 ctx.drawImage(a.f,0,0,v.w,v.h);
 if(v.kind=='glass')ice(st);
 // splashes
 for(const p of st.parts){ctx.globalAlpha=clamp(p.life*3,0,1);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill()}ctx.globalAlpha=1}
function ice(st){const ctx=st.ctx;for(const c of st.ice){if(c.y==-999)continue;ctx.save();ctx.translate(c.x,c.y);ctx.rotate((c.rot+Math.sin(st.t*1.6+c.x)*3)*Math.PI/180);const s=c.s;
 ctx.fillStyle='rgba(214,238,248,.5)';ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=1.1;
 ctx.beginPath();ctx.roundRect(-s/2,-s/2,s,s,s*.22);ctx.fill();ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.moveTo(-s*.28,-s*.12);ctx.lineTo(-s*.28,s*.22);ctx.moveTo(-s*.12,-s*.3);ctx.lineTo(s*.1,-s*.3);ctx.stroke();ctx.restore()}}
const DRIPS=[[.06,64,8],[.18,128,9],[.3,84,7],[.42,146,10],[.54,70,8],[.64,134,9],[.76,92,7],[.88,120,9]];
function peak(ctx,cx,baseY,hw,h,t,c1,c2,curl){if(t<=0)return;const hh=h*t;
 const g=ctx.createLinearGradient(0,baseY-hh,0,baseY);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.strokeStyle='rgba(120,80,40,.35)';ctx.lineWidth=.8;ctx.beginPath();
 if(curl){ctx.moveTo(cx-hw,baseY);ctx.bezierCurveTo(cx-hw,baseY-hh*.45,cx-hw*.35,baseY-hh*.5,cx-hw*.18,baseY-hh*.72);ctx.bezierCurveTo(cx-hw*.08,baseY-hh*.9,cx+hw*.02,baseY-hh*1.02,cx+hw*.2,baseY-hh);ctx.bezierCurveTo(cx+hw*.12,baseY-hh*.78,cx+hw*.55,baseY-hh*.5,cx+hw,baseY-hh*.18);ctx.lineTo(cx+hw,baseY)}
 else{ctx.moveTo(cx-hw,baseY);ctx.bezierCurveTo(cx-hw,baseY-hh*.9,cx-hw*.4,baseY-hh,cx,baseY-hh);ctx.bezierCurveTo(cx+hw*.4,baseY-hh,cx+hw,baseY-hh*.9,cx+hw,baseY)}
 ctx.closePath();ctx.fill();ctx.stroke();
 if(curl){ctx.strokeStyle='rgba(255,236,205,.65)';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(cx-hw*.7,baseY-hh*.2);ctx.quadraticCurveTo(cx-hw*.2,baseY-hh*.45,cx+hw*.55,baseY-hh*.3);ctx.moveTo(cx-hw*.5,baseY-hh*.46);ctx.quadraticCurveTo(cx,baseY-hh*.62,cx+hw*.25,baseY-hh*.6);ctx.stroke()}}
function glassLiquid(st){const ctx=st.ctx,v=st.v,y1=Y1(st),RY=v.y0-y1;ctx.save();ctx.clip(new Path2D(v.clip));
 const lv=levels(st),xs=[];for(let i=0;i<N;i++)xs.push(i/(N-1)*v.w);
 const topI=lv.reduce((m,l,i)=>st.L[i].amt>0?i:m,-1);
 const yAt=(k,i)=>{if(k<0)return v.y0+8;const at=k==topI?1:.4;return v.y0-RY*lv[k]-(st.h[i]+st.tilt*(xs[i]/v.w-.5)*18)*at};
 for(let k=0;k<=topI;k++){const l=st.L[k];if(l.amt<=0)continue;
  const tp=xs.map((x,i)=>[x,yAt(k,i)]),bt=xs.map((x,i)=>[x,yAt(k-1,i)]).reverse();
  const g=ctx.createLinearGradient(0,Math.min(...tp.map(p=>p[1])),0,v.y0);g.addColorStop(0,l.c);g.addColorStop(1,shade(l.c,-.08));
  ctx.fillStyle=g;ctx.beginPath();sm(ctx,tp);sm2(ctx,bt);ctx.closePath();ctx.fill()}
 // watercolour blends where one liquid meets the next
 for(let k=1;k<=topI;k++){if(st.L[k].amt<=0)continue;const ip=xs.map((x,i)=>[x,yAt(k-1,i)]);const ys=ip.map(p=>p[1]),mn=Math.min(...ys)-13,mx=Math.max(...ys)+13;
  const g=ctx.createLinearGradient(0,mn,0,mx);g.addColorStop(0,hexA(st.L[k].c,1));g.addColorStop(1,hexA(st.L[k-1].c,1));
  ctx.fillStyle=g;ctx.beginPath();sm(ctx,ip.map(p=>[p[0],p[1]-13]));sm2(ctx,ip.map(p=>[p[0],p[1]+13]).reverse());ctx.closePath();ctx.fill()}
 for(const p of st.plumes){const al=clamp(p.life,0,1)*.4;ctx.fillStyle=hexA(p.c,al);ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill()}
 const surfAt=x01=>v.y0-RY*lv[Math.max(topI,0)]-waveAt(st,x01);
 if(topI>=0&&st.top>0){const t=st.top;
  if(st.r.top=='swirl'){ctx.lineCap='round';DRIPS.forEach(([f,len,w],i)=>{const x=24+f*72,y0=surfAt(.5)+1,e=Math.min(v.y0-14,y0+len*clamp(t*1.25-.1*(i%3),0,1));if(e<=y0)return;
   const g=ctx.createLinearGradient(0,y0,0,e);g.addColorStop(0,'rgba(190,106,44,.85)');g.addColorStop(.7,'rgba(196,116,52,.6)');g.addColorStop(1,'rgba(200,126,60,.35)');
   ctx.strokeStyle='rgba(196,116,52,.28)';ctx.lineWidth=w*1.9;ctx.beginPath();ctx.moveTo(x,y0);ctx.lineTo(x+((i%2)?1.4:-1.4),e);ctx.stroke();
   ctx.strokeStyle=g;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y0);ctx.lineTo(x+((i%2)?1.4:-1.4),e);ctx.stroke();
   ctx.fillStyle='rgba(190,108,48,.75)';ctx.beginPath();ctx.arc(x+((i%2)?1.4:-1.4),e,w*.55,0,6.283);ctx.fill();
   ctx.strokeStyle='rgba(255,222,176,.5)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x-w*.25,y0+3);ctx.lineTo(x-w*.2,e-4);ctx.stroke()})}
  if(st.r.top=='marble'){const yt=surfAt(.5)+10,span=v.y0-yt-6;
   for(let i=0;i<26;i++){const f=((i*53)%100)/100,x=26+((i*37)%70),y=yt+f*span,rx=9+(i%4)*3.5,ry=16+((i*7)%5)*7;
    const c=f<.3?(i%3?'#f6ead6':'#c98a50'):f<.62?(i%2?'#b6713a':'#f4e6d0'):(i%4?'#5c3018':'#a35f2c');
    const g=ctx.createRadialGradient(x,y,0,x,y,ry);g.addColorStop(0,hexA(c,.98*t));g.addColorStop(.55,hexA(c,.8*t));g.addColorStop(1,hexA(c,0));ctx.fillStyle=g;ctx.save();ctx.translate(x,y);ctx.rotate(((i*41)%50-25)*Math.PI/180);ctx.scale(rx/ry,1);ctx.translate(-x,-y);ctx.beginPath();ctx.arc(x,y,ry,0,6.283);ctx.fill();ctx.restore()}
   ctx.lineCap='round';for(let i=0;i<7;i++){const x=28+((i*43)%64),y=yt+((i*29)%100)/100*span;ctx.strokeStyle=hexA(i%2?'#fff3df':'#7a4423',.38*t);ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+12,y-8,x-10,y-18,x+8,y-30);ctx.stroke()}}}
 ctx.restore();
 // foam that rises above the rim
 if(topI>=0&&st.top>0){const by=surfAt(.5)+1,cx=v.cx;
  if(st.r.top=='dome'){const hw=37,hh=30,t=st.top;peak(ctx,cx,by,hw,hh,t,'#fffdf7','#efe3cf',false);
   for(const b of st.bub){if(b.d>t)continue;const x=cx-hw+b.x*hw*2,y=by-hh*t*(.18+.6*b.d);ctx.fillStyle='rgba(255,252,244,.9)';ctx.strokeStyle='rgba(200,180,150,.5)';ctx.lineWidth=.5;ctx.beginPath();ctx.arc(x,y,b.r*.9,0,6.283);ctx.fill();ctx.stroke()}}
  if(st.r.top=='swirl')peak(ctx,cx,by,44,48,st.top,'#edc395','#c27a38',true);
  if(st.r.top=='marble')peak(ctx,cx,by,38,26,st.top,'#e8b98a','#c98c52',true)}}
function sm2(ctx,pts){ctx.lineTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length-1;i++){const mx=(pts[i][0]+pts[i+1][0])/2,my=(pts[i][1]+pts[i+1][1])/2;ctx.quadraticCurveTo(pts[i][0],pts[i][1],mx,my)}const l=pts[pts.length-1];ctx.lineTo(l[0],l[1])}
function cupLiquid(st){const ctx=st.ctx,v=st.v;ctx.save();ctx.beginPath();ctx.ellipse(v.cx,v.rim,v.rx,v.ry,0,0,6.283);ctx.clip();
 const lv=levels(st),F=lv[lv.length-1],q0=v.ry/v.rx;
 if(F>0){const d=v.ry*(2.1-1.9*F),cy=v.rim+d*.86,rx=v.rx-.12*d,ry=rx*q0,tilt=st.tilt*6;
  const pts=[];for(let k=0;k<=28;k++){const a=k/28*6.283,x=Math.cos(a),y=Math.sin(a);pts.push([v.cx+rx*x,cy+ry*y+waveAt(st,(x+1)/2)*.35+tilt*x*.4])}
  const base=st.L[0];ctx.fillStyle=base.c;ctx.beginPath();sm(ctx,[...pts,pts[1]]);ctx.closePath();ctx.fill();
  for(let k=1;k<st.L.length;k++){const l=st.L[k];if(l.amt<=0)continue;const q=l.amt/l.a,rr=rx*(.2+.82*q);
   const g=ctx.createRadialGradient(v.cx,cy,0,v.cx,cy,rr);g.addColorStop(0,hexA(l.c,.97));g.addColorStop(.72,hexA(l.c,.9));g.addColorStop(1,hexA(l.c,q>.98?.6:0));
   ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(v.cx,cy,rr,rr*q0,0,0,6.283);ctx.fill()}
  if(st.r.top=='crema'&&st.top>0){const t=st.top,bx=v.cx-rx*.26,by=cy+ry*.1;ctx.globalAlpha=t;
   const g=ctx.createRadialGradient(bx,by,0,bx,by,rx*.8);g.addColorStop(0,'#86502b');g.addColorStop(.7,'#5e3519');g.addColorStop(1,'rgba(60,32,14,0)');ctx.fillStyle=g;
   ctx.beginPath();for(let k=0;k<=32;k++){const a=k/32*6.283,n=1+.22*Math.sin(a*3+1)+.12*Math.sin(a*5);const x=bx+Math.cos(a)*rx*.78*n,y=by+Math.sin(a)*ry*.9*n;k?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath();ctx.fill();
   let sd=7;const rnd=()=>(sd=(sd*9301+49297)%233280)/233280;ctx.fillStyle='#cfa874';
   for(let i=0;i<140;i++){const a=rnd()*6.283,r=Math.sqrt(rnd());const x=bx+Math.cos(a)*rx*.74*r,y=by+Math.sin(a)*ry*.85*r;ctx.globalAlpha=t*(.35+rnd()*.5);ctx.beginPath();ctx.arc(x,y,.7+rnd()*1.2,0,6.283);ctx.fill()}ctx.globalAlpha=1}
  if(st.r.top=='fern'&&st.top>0){const t=st.top,n=9,cnt=Math.ceil(t*n);ctx.strokeStyle='rgba(248,236,216,.96)';ctx.lineCap='round';ctx.lineWidth=2.1;
   const sx=v.cx,top=cy-ry*.62,bot=cy+ry*.5;ctx.beginPath();ctx.moveTo(sx,bot);ctx.quadraticCurveTo(sx+2,cy,sx,lerp(bot,top,Math.min(1,t*1.2)));ctx.stroke();
   for(let i=0;i<cnt;i++){const f=i/(n-1),y=lerp(bot-2,top+4,f),w=rx*.46*Math.sin(Math.PI*(.18+.82*f))*(1-f*.35),up=ry*.3*(1-f*.4);
    for(const sg of [-1,1]){ctx.beginPath();ctx.moveTo(sx,y);ctx.quadraticCurveTo(sx+sg*w*.6,y+up*.3,sx+sg*w,y-up);ctx.stroke()}}
   ctx.lineWidth=1.3;ctx.globalAlpha=.7*t;ctx.beginPath();ctx.ellipse(sx,cy+ry*.04,rx*.62,ry*.72,0,.35*Math.PI,2.65*Math.PI);ctx.stroke();ctx.globalAlpha=1}
  ctx.strokeStyle='rgba(255,230,190,.12)';ctx.lineWidth=2.4;ctx.beginPath();ctx.ellipse(v.cx,cy,rx-1.4,ry-.4,0,0,6.283);ctx.stroke();
  for(const p of st.plumes){const al=clamp(p.life,0,1)*.5;const g=ctx.createRadialGradient(p.x,cy,0,p.x,cy,p.r*1.6);g.addColorStop(0,hexA(p.c,al));g.addColorStop(1,hexA(p.c,0));ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(p.x,cy,p.r*1.6,p.r*1.6*q0,0,0,6.283);ctx.fill()}
  ctx.fillStyle='rgba(255,255,255,.2)';ctx.beginPath();ctx.ellipse(v.cx-rx*.38+st.tilt*8,cy-ry*.38,rx*.2,ry*.14,-.2,0,6.283);ctx.fill();
  if(st.iced){for(const c of st.ice){if(c.y==-999)continue;ctx.save();ctx.translate(c.x,Math.min(c.y,cy));ctx.rotate(c.rot*Math.PI/180);const s=c.s;ctx.fillStyle='rgba(214,238,248,.62)';ctx.strokeStyle='rgba(255,255,255,.95)';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(-s/2,-s/2,s,s*.8,2);ctx.fill();ctx.stroke();ctx.restore()}}}
 ctx.restore()}
function shade(h,k){const n=parseInt(h.slice(1),16),f=c=>clamp(Math.round(c+(k<0?c*k:(255-c)*k)),0,255);return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`}
function hexA(h,a){const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`}
function stir(st,x01,amp){kick(st,x01,amp)}
function destroy(st){live.delete(st);st.tl=null}
return{make,start,fill,kick,stir,slosh,setOpt,destroy,thumb,rec,ves,sizeScale,optOf,wake,draw,TOP}})();
