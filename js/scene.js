/* Scrolls the town behind dev.html. The scenery is pre-painted (see tools/paint.js); this only
   slides those images and draws the small living details on the Iskafe block. */
(()=>{
const view=document.getElementById('view'),RM=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=Math.PI*2;
const F=1000,HZ=230,CAM=14,P=(x,y,z)=>[1000+F*x/z,HZ+F*(CAM-y)/z];
const el=(cls,parent=view,tag='div')=>parent.appendChild(Object.assign(document.createElement(tag),{className:cls}));
/* P = loop length, v = speed. The nearer the layer, the faster it goes. */
const art={town:{P:2400,top:0,h:730,v:12},back:{P:2800,top:160,h:620,v:38},before:{img:'plain',P:3000,top:150,h:740,v:105},after:{img:'plain',P:3000,top:150,h:740,v:105},
 hero:{P:1700,top:150,h:740,v:105},street:{P:935,top:820,h:180,v:230},front:{P:1700,top:380,h:620,v:300,x0:330}};
const HERO_AT=90,HERO_START=RM?420:innerWidth>900?1340:1120; /* where the block begins, and how far down the road it waits */
const jobs=[];
el('clouds');
for(const[n,l]of Object.entries(art)){l.el=el('strip');const url=`img/town/${l.img||n}.webp`;l.el.style.backgroundImage=`url(${url})`;
 jobs.push(new Promise(done=>{const i=new Image();i.onload=i.onerror=done;i.src=url}))}
const cv=el('live',art.hero.el,'canvas'),g=cv.getContext('2d');
function path(p){g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath()}
function poly(p,f,s,lw=1.1){path(p);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=lw;g.stroke()}}
function line(a,b,s,lw=1){g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=s;g.lineWidth=lw;g.stroke()}
function live(t){
 /* steam from the café and pandesal smoke */
 for(const[x,y,z,n,s]of[[-2.75,1.15,24.4,5,.6],[-7.9,2.75,25.4,4,.5]]){const[px,py]=P(x,y,z);for(let i=0;i<n;i++){const a=(t*.16+i/n)%1;g.fillStyle=`rgba(255,246,225,${.5*Math.sin(a*Math.PI)})`;g.beginPath();g.arc(px+Math.sin(a*6+i)*10*s+a*26*s,py-a*80*s,(4+a*14)*s,0,TAU);g.fill()}}
 /* laundry on the neighbor's balcony */
 line(P(-.5,4.9,25),P(4.6,4.9,25),'#4a3528',1.5);['#f4ecd8','#c83f5c','#41617a','#e3b04a','#f4ecd8','#5f8a5a'].forEach((c,i)=>{const x=-.2+i*.78,s=Math.sin(t*2.2+i)*.12,h=i%2?1:.75;poly([P(x,4.9,25),P(x+.55,4.9,25),P(x+.55+s,4.9-h,25),P(x+s,4.9-h*.94,25)],c,'rgba(60,30,20,.5)')});
 /* banderitas across the yard, lights under the balcony */
 const a=P(-10.9,6.45,25.4),b=P(-1.4,6.45,25.4),h=P(-16.6,5.6,25.2);
 [[h,a,26],[a,b,6],[b,P(5.7,4.6,25),30]].forEach(([u,v,sag],j)=>{const at=q=>[u[0]+(v[0]-u[0])*q,u[1]+(v[1]-u[1])*q+sag*4*q*(1-q)];
  g.beginPath();for(let q=0;q<=1.001;q+=.05)g.lineTo(...at(q));g.strokeStyle='#4a3528';g.lineWidth=1.2;g.stroke();
  for(let i=1;i<14;i++){const p=at(i/14),f=Math.sin(t*3+i*.9+j)*4;poly([[p[0]-7,p[1]],[p[0]+7,p[1]],[p[0]+f,p[1]+17]],['#a22227','#e3b04a','#2f6f8f','#f4ecd8','#4f8a4a'][(i+j)%5])}});
 for(let i=0;i<17;i++){const[x,y]=P(-10.7+i*.55,2.93+(i%2)*.06,25.15),o=.6+.4*Math.sin(t*2.4+i*2);g.fillStyle=`rgba(255,200,80,${o*.3})`;g.beginPath();g.arc(x,y,9,0,TAU);g.fill();g.fillStyle='#fff1b0';g.beginPath();g.arc(x,y,3,0,TAU);g.fill()}
 /* front yard: a table under an umbrella */
 const c=P(-12.3,0,22.9);
 line(c,P(-12.3,2,22.9),'#5a3416',3);g.fillStyle='#8a5a2b';g.fillRect(c[0]-18,c[1]-36,36,6);const u=P(-12.3,2,22.9);g.fillStyle='#e3b04a';g.beginPath();g.ellipse(u[0],u[1],52,26,0,Math.PI,TAU);g.fill();g.strokeStyle='#7a4a12';g.lineWidth=1.5;g.stroke();
 /* a cat on the store roof */
 const q=P(-11.9,2.45,24.6);g.fillStyle='#d98a3d';g.beginPath();g.ellipse(q[0],q[1]-9,15,10,0,0,TAU);g.arc(q[0]-13,q[1]-19,8,0,TAU);g.fill();poly([[q[0]-20,q[1]-23],[q[0]-18,q[1]-33],[q[0]-13,q[1]-26]],'#d98a3d');poly([[q[0]-13,q[1]-26],[q[0]-7,q[1]-32],[q[0]-6,q[1]-22]],'#d98a3d');
 g.beginPath();g.moveTo(q[0]+13,q[1]-8);g.quadraticCurveTo(q[0]+34,q[1]-8,q[0]+28+Math.sin(t*2)*9,q[1]-32);g.strokeStyle='#d98a3d';g.lineWidth=5;g.stroke();
}

/* clouds are tiny to draw, so they are still made here */
let seed=23;const rnd=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=seed/2147483647;return b===undefined?r*a:a+r*(b-a)};
function cloud(w){const c=document.createElement('canvas');c.width=w;c.height=w*.5;const q=c.getContext('2d'),puffs=[];
 for(let i=0;i<46;i++){const t=rnd(.12,.88),r=w*rnd(.04,.1)*Math.sin(t*Math.PI);puffs.push([t*w,w*.36-rnd(Math.sin(t*Math.PI))*w*.16,r])}
 [['#dfae90',0,8],['#f6d5a8',0,0],['#fff1cf',w*.012,-w*.022]].forEach(([f,dx,dy],n)=>{q.fillStyle=f;puffs.forEach(([x,y,r])=>{q.beginPath();q.arc(x+dx,y+dy,r*(n==2?.72:1),0,TAU);q.fill()})});return c}
const clouds=[[.02,40,460,5],[.3,150,300,8],[.62,70,520,4],[.85,170,360,6]].map(([x,y,w,v])=>({x,y,v,w,el:view.querySelector('.clouds').appendChild(cloud(w))}));

let ox=0,oy=0,s=1,q=1,W=0,H=0,dist=0,spin=0,last=0,n=0,wheels;
const town=window.town={v:1,roll:1,ready:Promise.all(jobs).then(()=>view.classList.add('ready'))};
const move=(e,x)=>e.style.transform=`translate3d(${x}px,0,0)`;
function place(t){const a=-ox/s,b=(W-ox)/s;
 for(const l of[art.town,art.back,art.street,art.front]){let x=(((l.x0||0)-dist*l.v)%l.P+l.P)%l.P;while(x>a)x-=l.P;move(l.el,ox+x*s)}
 /* Iskafe's block sits at one spot along the road; the plain loop fills both sides of it */
 const hx=HERO_START+HERO_AT-dist*art.hero.v,end=hx+art.hero.P,{before,after}=art,P0=after.P;
 move(art.hero.el,ox+hx*s);const seen=hx<b&&end>a;art.hero.el.style.visibility=seen?'':'hidden';
 move(after.el,ox+(end+P0*Math.max(0,Math.floor((a-end)/P0)))*s);after.el.style.visibility=end<b?'':'hidden';
 move(before.el,ox+(hx-P0*Math.max(0,Math.floor((hx-b)/P0))-before.n*P0)*s);before.el.style.visibility=hx>a?'':'hidden';
 clouds.forEach(c=>{const w=c.w*s,span=W+w;move(c.el,((c.x*W+t*c.v*s*3-dist*3)%span+span)%span-w)});
 if(seen&&n%2==0){g.setTransform(q,0,0,q,-HERO_AT*q,-art.hero.top*q);g.clearRect(HERO_AT,art.hero.top,art.hero.P,art.hero.h);g.lineCap='round';g.lineJoin='round';live(t)}}
function frame(ms){const t=ms/1000,dt=Math.min(.05,last?t-last:0);last=t;n++;dist+=dt*town.v;spin+=dt*town.roll;place(t);
 wheels??=document.querySelectorAll('.wheel');const turn=`rotate(${-spin*620%360})`;wheels.forEach(w=>w.setAttribute('transform',turn));
 requestAnimationFrame(frame)}
function fit(){W=view.clientWidth;H=view.clientHeight;const wide=W>900;s=H*(wide?.5:.36)/770;oy=H-1000*s;ox=W/2-780*s;
 for(const l of Object.values(art)){l.n=l===art.hero?1:Math.ceil(W/s/l.P)+1;const e=l.el.style;e.top=oy+l.top*s+'px';e.width=l.n*l.P*s+'px';e.height=l.h*s+'px';e.backgroundSize=`${l.P*s}px ${l.h*s}px`}
 q=Math.min(s*Math.min(devicePixelRatio||1,2),1.2);cv.width=art.hero.P*q;cv.height=art.hero.h*q;
 clouds.forEach(c=>{c.el.style.cssText=`top:${oy+c.y*s}px;width:${c.w*s}px;height:${c.w*s/2}px`});
 const jw=Math.max(470*s,wide?230:170),root=document.documentElement.style;
 view.style.setProperty('--jw',jw+'px');view.style.setProperty('--jx',(W-jw)/2+'px');view.style.setProperty('--jy',Math.max(2,14*s)+'px');
 view.style.setProperty('--hz',oy+HZ*s+'px');root.setProperty('--sky',oy+(wide?215:200)*s+'px');n=0;place(last);dispatchEvent(new Event('sky'))}
addEventListener('resize',fit);fit();if(!RM)requestAnimationFrame(frame);else town.ready.then(()=>place(0));
})();
