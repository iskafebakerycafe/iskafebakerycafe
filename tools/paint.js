/* Paints the town behind dev.html and saves it as images, so visitors never wait for it.
   To change the scene: edit this file, serve the site (python3 -m http.server), open tools/paint.html
   and download the new images into img/town/.
   World is 2000x1000. Buildings are real 3D boxes seen from a rooftop (x across, y up, z away). */
const F=1000,HZ=230,CAM=14,TAU=Math.PI*2,k=1.2;
let g,seed=7;
const rnd=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=seed/2147483647;return b===undefined?r*a:a+r*(b-a)};
const pick=a=>a[Math.floor(rnd(a.length))],P=(x,y,z)=>[1000+F*x/z,HZ+F*(CAM-y)/z];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),HAZE=rgb('#efd7ae'),haze=z=>Math.max(0,Math.min(.82,(z-30)/190));
const col=(h,z=20,l=1)=>{const t=haze(z);return`rgb(${rgb(h).map((c,i)=>Math.round(Math.min(255,c*l)*(1-t)+HAZE[i]*t))})`};
const ink=z=>`rgba(52,30,18,${.6*(1-haze(z))})`;
function path(p){g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath()}
function poly(p,f,s,lw=1.1){path(p);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=lw;g.stroke()}}
function line(a,b,s,lw=1){g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=s;g.lineWidth=lw;g.stroke()}
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
/* a rectangle on a wall that faces us (front) or runs away from us (side) */
const FR=(x,y,w,h,z)=>[P(x,y,z),P(x+w,y,z),P(x+w,y+h,z),P(x,y+h,z)];
const SD=(x,y,z,d,h)=>[P(x,y,z),P(x,y,z+d),P(x,y+h,z+d),P(x,y+h,z)];

/* stains and streaks, so nothing looks freshly filled */
function weather(p,z,n=10){if(z>70)return;const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 g.save();path(p);g.clip();
 for(let i=0;i<n;i++){g.fillStyle=rnd()<.6?`rgba(70,40,20,${rnd(.04,.11)})`:`rgba(255,238,200,${rnd(.06,.14)})`;const x=rnd(x0,x1),y=rnd(y0,y1);
  if(rnd()<.55)g.fillRect(x,y,rnd(1,3),rnd(8,40));else{g.beginPath();g.ellipse(x,y,rnd(4,22),rnd(2,10),rnd(-.4,.4),0,TAU);g.fill()}}
 const s=g.createLinearGradient(0,y0,0,y1);s.addColorStop(0,'rgba(255,220,150,.10)');s.addColorStop(1,'rgba(60,35,30,.20)');g.fillStyle=s;g.fillRect(x0,y0,x1-x0,y1-y0);g.restore()}
function wall(p,c,z,l=1){poly(p,col(c,z,l),ink(z));weather(p,z)}
function siding(p,z,vertical){if(z>60)return;const[a,b,c,d]=p,n=vertical?Math.abs(b[0]-a[0])/8:Math.abs(a[1]-d[1])/7;
 for(let i=1;i<n;i++){const t=i/n;vertical?line(mix(a,b,t),mix(d,c,t),'rgba(40,25,15,.22)'):line(mix(a,d,t),mix(b,c,t),'rgba(40,25,15,.2)')}}
/* a roof sheet: a,b are the eave, c,d the ridge. Ridges of corrugated iron run down the slope. */
function sheet(a,b,c,d,hex,z,l=1){const p=[a,b,c,d];poly(p,col(hex,z,l),ink(z));
 if(z<95){const n=Math.max(3,Math.min(46,Math.hypot(b[0]-a[0],b[1]-a[1])/7));g.save();path(p);g.clip();
  for(let i=1;i<n;i++){const t=i/n,u=mix(a,b,t),v=mix(d,c,t);line(u,v,'rgba(45,22,12,.28)',1.2);line([u[0]+2,u[1]],[v[0]+2,v[1]],'rgba(255,240,200,.22)',1)}
  for(let i=0;i<7;i++){const t=rnd(),u=mix(a,b,t),v=mix(d,c,t);line(mix(u,v,rnd(.5)),mix(u,v,rnd(.5,1)),`rgba(150,70,25,${rnd(.12,.3)})`,rnd(3,9))}
  g.restore()}
 line(a,b,col(hex,z,.62),Math.max(1,90/z))}
function win(x,y,w,h,z,lit,shutter){const p=FR(x,y,w,h,z);poly(FR(x-.12,y-.12,w+.24,h+.24,z),col('#e8d5ae',z),ink(z));
 poly(p,col(lit?'#ffd27a':'#4b3a38',z),ink(z));if(z>55)return;
 if(shutter){for(let i=1;i<6;i++)line(P(x,y+h*i/6,z),P(x+w,y+h*i/6,z),'rgba(30,15,8,.35)')}
 else{line(P(x+w/2,y,z),P(x+w/2,y+h,z),col('#6b4a2c',z),1.5);line(P(x,y+h/2,z),P(x+w,y+h/2,z),col('#6b4a2c',z),1.5);poly([p[0],p[3],mix(p[3],p[2],.45)],'rgba(255,255,255,.14)')}}
function rail(x,y,w,z,c='#efe0bd'){line(P(x,y+.95,z),P(x+w,y+.95,z),col(c,z),3);line(P(x,y,z),P(x+w,y,z),col(c,z),3);
 for(let u=0;u<=w;u+=.32)line(P(x+u,y,z),P(x+u,y+.95,z),col(c,z),1.6)}

const WALLS=['#e9cf9b','#d8a86f','#c98d72','#efe2c2','#b9c3a0','#d9b8a0','#a9bcb4','#e3b65c','#cfc4ae','#f0d8b4'];
const ROOFS=['#b5482c','#9c3b2a','#8d9490','#aeb0a4','#5d8a63','#c9a25a','#7c6a62','#c4622f','#6f8d86'];
function house(x,z,w,d,h,o={}){const c=o.c||pick(WALLS),rc=o.rc||pick(ROOFS),t=o.roof||pick(['side','side','gable','gable','flat']),r=o.r||rnd(.8,1.7),e=.3;
 if(x+w<0){const s=SD(x+w,0,z,d,h);wall(s,c,z,.74);siding(s,z)}
 if(x>0){const s=SD(x,0,z,d,h);wall(s,c,z,.68);siding(s,z)}
 const f=FR(x,0,w,h,z);wall(f,c,z);if(rnd()<.45)siding(f,z,rnd()<.5);
 if(!o.plain){const floors=Math.max(1,Math.floor(h/2.7)),n=Math.max(1,Math.floor(w/1.9));
  for(let j=0;j<floors;j++)for(let i=0;i<n;i++){if(rnd()<.14)continue;const wx=x+(w/n)*i+(w/n-1.1)/2;if(j==0&&rnd()<.35){poly(FR(wx,0,.95,2,z),col('#7a4c2c',z),ink(z));continue}win(wx,.9+j*2.7,1.1,1.05,z,rnd()<.22,rnd()<.3)}
  if(floors>1&&rnd()<.4){poly(FR(x-.1,2.55,w+.2,.2,z-.3),col('#9b7a58',z),ink(z));rail(x,2.75,w,z-.3,pick(['#efe0bd','#8a3b2a','#4f6b52']))}
  if(floors>1&&rnd()<.35&&z<70){const a=rnd()<.5;sheet(P(x-.2,2.3,z-1.1),P(x+w+.2,2.3,z-1.1),P(x+w+.2,2.75,z),P(x-.2,2.75,z),pick(ROOFS),z)}}
 if(t=='flat'){const q=[P(x,h,z),P(x+w,h,z),P(x+w,h,z+d),P(x,h,z+d)];poly(q,col('#b9ab92',z),ink(z));weather(q,z,14);
  wall(FR(x,h,w,.45,z),c,z,1.08);
  if(rnd()<.6){const tx=x+rnd(.4,w-2),tz=z+d*.55,a=P(tx,h+2,tz),b=P(tx+1.4,h+.3,tz);g.fillStyle=col(pick(['#8f9a9c','#a86b4a','#d8d3c4']),z);g.fillRect(a[0],a[1],b[0]-a[0],b[1]-a[1]);g.strokeStyle=ink(z);g.strokeRect(a[0],a[1],b[0]-a[0],b[1]-a[1]);
   g.beginPath();g.ellipse((a[0]+b[0])/2,a[1],(b[0]-a[0])/2,(b[0]-a[0])/8,0,0,TAU);g.fillStyle=col('#c9c6b8',z);g.fill();g.stroke()}}
 else if(t=='side'){const zm=z+d/2,rl=P(x-e,h+r,zm),rr=P(x+w+e,h+r,zm),bl=P(x-e,h,z+d),br=P(x+w+e,h,z+d);
  if(bl[1]<rl[1])sheet(bl,br,rr,rl,rc,z,.78);
  if(x>0)wall([P(x,h,z),P(x,h,z+d),P(x,h+r,zm)],c,z,.68);if(x+w<0)wall([P(x+w,h,z),P(x+w,h,z+d),P(x+w,h+r,zm)],c,z,.74);
  sheet(P(x-e,h,z-e),P(x+w+e,h,z-e),rr,rl,rc,z,1.08);line(rl,rr,col(rc,z,1.3),2)}
 else gableRoof(x,z,w,d,h,r,c,rc)}
function gableRoof(x,z,w,d,h,r,c,rc){const m=x+w/2,e=.35,a=P(m,h+r,z-e),b=P(m,h+r,z+d);
 const L=()=>sheet(P(x-e,h-.1,z-e),P(x-e,h-.1,z+d),b,a,rc,z,.9),R=()=>sheet(P(x+w+e,h-.1,z-e),P(x+w+e,h-.1,z+d),b,a,rc,z,1.1);
 m>0?(R(),L()):(L(),R());const t=[P(x,h,z),P(x+w,h,z),P(m,h+r-.08,z)];wall(t,c,z,1.03);
 line(P(x-e,h-.1,z-e),a,col('#f1e2bf',z),Math.max(1.5,100/z));line(a,P(x+w+e,h-.1,z-e),col('#f1e2bf',z),Math.max(1.5,100/z))}
function tree(x,y,z,r){const s=F/z;line(P(x,0,z),P(x,y,z),col('#6a4a30',z),Math.max(2,.25*s));
 [['#3f5a32',0,.2,1],['#5c7a39',-.15,-.1,.85],['#86994a',.2,-.35,.55]].forEach(([c,dx,dy,m])=>{for(let i=0;i<110*m;i++){const a=rnd(TAU),q=Math.sqrt(rnd())*r*m,p=P(x+dx*r+Math.cos(a)*q,y-dy*r+Math.sin(a)*q*.8,z);
  g.fillStyle=col(c,z,rnd(.88,1.15));g.beginPath();g.ellipse(p[0],p[1],rnd(.14,.3)*s,rnd(.1,.2)*s,rnd(3),0,TAU);g.fill()}})}
function label(t,x,y,z,size,fill,font="'Londrina Solid',Impact,sans-serif"){const p=P(x,y,z);g.font=`400 ${size*F/z}px ${font}`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=fill;g.fillText(t,...p)}
function awning(x,y,w,z,out){const n=Math.round(w/.45);for(let i=0;i<n;i++){const a=x+w*i/n,b=x+w*(i+1)/n,c=col(i%2?'#f6e3bd':'#a22227',z);
 poly([P(a,y,z-out),P(b,y,z-out),P(b,y+.55,z),P(a,y+.55,z)],c,ink(z),.7);const m=P((a+b)/2,y,z-out);g.beginPath();g.arc(m[0],m[1],(b-a)/2*F/(z-out),0,Math.PI);g.fillStyle=c;g.fill()}}
/* ---------- the Iskafe house: green iron, tower room, round window, open porch ---------- */
function iskafe(){const G='#6fa071',R='#2f8a62',T='#f1e2bf',z=26;
 /* tower room behind the main roof */
 const tx=-8.3,tz=29,tw=4.4,td=3.4,th=9.5;const s=SD(tx+tw,5,tz,td,th-5);wall(s,G,26,.72);siding(s,26,true);
 const tf=FR(tx,5,tw,th-5,tz);wall(tf,G,26);siding(tf,26,true);
 const o=P(tx+tw/2,8.45,tz),rr=.68*F/tz;g.beginPath();g.arc(...o,rr,0,TAU);g.fillStyle='#ffd784';g.fill();g.lineWidth=6;g.strokeStyle=T;g.stroke();line([o[0]-rr,o[1]],[o[0]+rr,o[1]],T,3);line([o[0],o[1]-rr],[o[0],o[1]+rr],T,3);
 gableRoof(tx,tz,tw,td,th,1.9,G,R);
 /* main two-storey body */
 const x=-10.6,w=8.8,side=SD(x+w,0,z,6,6);wall(side,G,z,.72);siding(side,z,true);
 const f=FR(x,0,w,6,z);wall(f,G,z);siding(f,z,true);
 sheet(P(x-.45,6,z-.6),P(x+w+.45,6,z-.6),P(x+w+.45,7.15,z+2.6),P(x-.45,7.15,z+2.6),R,z,1.06);
 /* upper floor */
 win(x+.45,3.9,1.25,1.4,z,1);win(x+1.95,3.9,1.25,1.4,z,1);win(x+w-1.7,3.9,1.25,1.4,z,1,1);
 poly(FR(x-.2,3.05,w+.4,.28,z-.8),col('#8a5a2b'),ink(z));rail(x-.1,3.33,w+.2,z-.8,T);
 poly(FR(x+3.35,3.95,3.75,1.85,z-.9),'#7a1a1a','#d9a21b',4);label('Iskafe',x+5.22,5.12,z-.9,1.25,'#ffe9c8');label('bakery at kape',x+5.22,4.3,z-.9,.42,'#ffd27a','Chewy,cursive');
 /* counter window with awning, door */
 poly(FR(x+.5,.95,3.5,1.6,z),'#ffcf72',col('#5a3416'),4);
 for(let i=0;i<9;i++){const p=P(x+.9+i*.34,1.95,z);g.fillStyle=pick(['#8a4a1c','#c5761f','#6b2f14']);g.beginPath();g.arc(...p,rnd(3,5),0,TAU);g.fill()}
 line(P(x+.5,1.82,z),P(x+4,1.82,z),'#5a3416',2.5);
 poly(FR(x+.35,.75,3.8,.22,z-.3),col('#8a5a2b'),ink(z));awning(x+.3,2.55,3.9,z,.8);
 poly(FR(x+4.55,0,1.15,2.45,z),'#5a3416',ink(z),2);poly(FR(x+4.72,1.2,.8,1,z),'#ffd27a',ink(z));
 /* gabled porch café */
 const px=x+5.95,pw=3.3,pz=23.7;poly([P(px,.35,pz),P(px+pw,.35,pz),P(px+pw,.35,z),P(px,.35,z)],col('#9a3f2c'),ink(z));wall(FR(px,0,pw,.35,pz),'#8a5a2b',pz);
 win(px+.5,.9,1.1,1.3,z,1);win(px+1.8,.9,1.1,1.3,z,1);
 poly(FR(px+1.15,.95,1,.12,24.5),'#5a3416',ink(z));
 [0,pw].forEach(u=>line(P(px+u,.35,pz),P(px+u,2.75,pz),col(T),7));rail(px,.35,pw,pz,T);
 gableRoof(px,pz,pw,2.3,2.75,1.05,T,R);
 const c=P(px+pw/2,3.2,pz);g.strokeStyle='#7a1a1a';g.lineWidth=3;g.beginPath();g.arc(c[0],c[1],10,0,Math.PI);g.lineTo(c[0]+10,c[1]-7);g.moveTo(c[0]-10,c[1]);g.lineTo(c[0]+10,c[1]);g.arc(c[0]+13,c[1]+4,5,-1.4,1.6);g.stroke();
 /* plants */
 for(const u of [.15,4.35,5.8]){const p=P(x+u,0,z-.5);g.fillStyle='#a9532f';g.fillRect(p[0]-9,p[1]-17,18,17);for(let i=0;i<34;i++){g.fillStyle=pick(['#4d6b34','#6f8b3f','#8aa04c','#c83f5c']);g.beginPath();g.ellipse(p[0]+rnd(-16,16),p[1]-rnd(16,44),6,3.5,rnd(3),0,TAU);g.fill()}}}

/* ---------- scrolling layers: each one is a seamless loop, the farther the slower ---------- */
let y0=0;
function layer(P0,top,bottom,v,fn,x0=0){const c=document.createElement('canvas');c.width=Math.ceil(P0*k);c.height=Math.ceil((bottom-top)*k);g=c.getContext('2d');g.setTransform(k,0,0,k,0,-top*k);g.lineJoin='round';fn(P0);
 g.globalCompositeOperation='source-atop';const l=g.createLinearGradient(0,top,0,bottom);l.addColorStop(0,'rgba(255,205,90,.16)');l.addColorStop(1,'rgba(80,55,85,.14)');g.fillStyle=l;g.fillRect(0,top,P0,bottom-top);
 for(let i=0;i<P0*(bottom-top)/1100;i++){g.fillStyle=rnd()<.5?'rgba(60,30,10,.09)':'rgba(255,240,200,.1)';g.fillRect(rnd(P0),rnd(top,bottom),rnd(1,3),rnd(1,3))}
 g.globalCompositeOperation='source-over';return{c,P:P0,top,h:bottom-top,v,x0}}
/* draw something three times so it wraps around the loop without a seam */
function loop(P0,fn){const s0=seed;for(const o of[-P0,0,P0]){seed=s0;g.save();g.translate(o,0);fn();g.restore()}}
/* stand a building at loop position sx, with a gentle perspective of its own */
function at(sx,z,P0,fn){const lean=Math.sin(sx/430)*230;loop(P0,()=>{g.translate(sx-1000-lean,0);fn(lean*z/F)})}
function row(z,P0){const start=rnd(80);for(let sx=start;sx<P0+start-60;){const w=rnd(3.6,8),h=rnd()<.25?rnd(5.6,7.6):rnd(2.8,5.6),px=w*F/z;
  if(sx+px>P0+start){tree2(sx+20,rnd(3,4),z,rnd(1.2,1.9),P0);break}
  if(rnd()<.12){tree2(sx+F/z,rnd(3,5),z,rnd(1.3,2.3),P0);sx+=2.4*F/z;continue}
  const dz=rnd(-1.5,1.5),d=rnd(4,z>60?11:5.5),mid=sx;at(mid,z,P0,x=>house(x,z+dz,w,d,h));sx+=px+rnd(.1,1.1)*F/z}}
function tree2(sx,y,z,r,P0){at(sx,z,P0,x=>tree(x,y,z,r))}
function paintFar(P0){seed=17;for(const z of[430,330,250,190]){for(let sx=rnd(40);sx<P0-20;){const tall=rnd()<.13,h=tall?rnd(38,z>300?62:46):rnd(7,20),w=rnd(8,17),c=pick(['#d9d3c6','#c9c0b4','#e6dcc4','#b8b4ae']),mast=tall&&rnd()<.6?rnd(4,11):0;
  at(sx,z,P0,x=>{wall(FR(x,0,w,h,z),c,z*.82);poly(SD(x<0?x+w:x,0,z,9,h),col(c,z*.82,.82));for(let y=2;y<h-1;y+=3.2)line(P(x+.8,y,z),P(x+w-.8,y,z),`rgba(80,70,75,${tall?.35:.2})`,1.4);if(mast)line(P(x+w/2,h,z),P(x+w/2,h+mast,z),'rgba(90,70,70,.6)',1.5)});
  sx+=rnd(11,26)*F/z}}}
function paintMid(P0){seed=41;for(const z of[150,122,100,82,68,56,47])row(z,P0)}
function paintBack(P0){seed=63;row(39,P0);
 loop(P0,()=>{house(10,44,5,6,8.5,{c:'#efe2c2',rc:'#9c3b2a',roof:'gable',r:2.4,plain:1});win(11.9,5.4,1.2,1.6,44,1)});
 row(32,P0);
 loop(P0,()=>{g.translate(620,0);for(const u of[13.2,15.6])line(P(u,0,33),P(u,7.4,33),col('#6a4a30',33),5);wall(FR(13,6,2.8,1.4,33),'#e3b04a',33);gableRoof(13,33,2.8,2.5,8.6,.9,'#e3b04a','#5d8a63');for(const u of[13,15.8])line(P(u,7.4,33),P(u,8.6,33),col('#6a4a30',33),4)});
 loop(P0,()=>{tree(-1.1,4.3,29.5,1.9);tree(-.2,3.1,28,1.3);tree(-19,4,29,2.2)})}
function yardWall(a,b){const p=FR(a,0,b-a,.85,22.4);wall(p,'#bcae93',22);for(let j=0;j<2;j++){line(P(a,.28*(j+1),22.4),P(b,.28*(j+1),22.4),'rgba(60,45,30,.35)');for(let x=a+j*.4;x<b;x+=.8)line(P(x,.28*j,22.4),P(x,.28*(j+1),22.4),'rgba(60,45,30,.35)')}}
/* the Iskafe block is painted once, as its own piece; the page shows it a single time */
function paintHero(){seed=88;g.translate(-90,0);
 house(-23.5,27,6,5,5.2,{c:'#d9b8a0',rc:'#b5482c',roof:'side'});
 house(-16.6,25.2,5.2,4.8,5.6,{c:'#cfc4ae',rc:'#c9a25a',roof:'flat',plain:1});win(-15.9,3.5,1.3,1.1,25.2,0,1);win(-13.6,3.5,1.3,1.1,25.2,1);
 poly(FR(-15.9,.9,3.8,1.45,25.2),'#4b3526',ink(25),2);for(let i=0;i<36;i++){const p=P(-15.7+(i%12)*.3,1.15+Math.floor(i/12)*.42,25.2);g.fillStyle=pick(['#c83f3f','#e3b04a','#4f8a6a','#e8e0cc','#41617a']);g.fillRect(p[0]-4,p[1]-6,8,12)}
 poly(FR(-15.4,2.55,3,.7,24.9),'#f7eeda',ink(25),2);label('Aling Nena Store',-13.9,2.9,24.9,.38,'#3a2214','Chewy,cursive');
 sheet(P(-16.9,2,23.6),P(-11.2,2,23.6),P(-11.2,2.55,25.2),P(-16.9,2.55,25.2),'#c9a25a',25,1.05);
 house(-.7,25.6,5.6,5,5.6,{c:'#e0bd85',rc:'#b5482c',roof:'side',r:1.6});
 sheet(P(-.9,2,23.8),P(5.2,2,23.8),P(5.2,2.6,25.6),P(-.9,2.6,25.6),'#6d8f4e',25);
 house(5.7,26,6,5,4.6,{c:'#cbbca6',rc:'#8d9490',roof:'gable'});house(12.4,25,6,5,6,{c:'#c98d72',rc:'#9c3b2a',roof:'side'});
 iskafe();
 for(const[a,b]of[[90,560],[620,780],[970,1240],[1310,1790]])yardWall((a-1000)*22.4/F,(b-1000)*22.4/F)}
/* everything else on this side of the road: a loop with no Iskafe in it */
function paintPlain(P0){seed=131;
 for(let sx=30;;){const w=rnd(4.6,6.6),h=rnd(3.8,6),z=rnd(25,27),px=w*F/z;if(sx+px>P0-30)break;at(sx,z,P0,x=>house(x,z,w,5,h));
  if(rnd()<.35&&sx+px+120<P0)tree2(sx+px+40,rnd(2.6,3.4),25,rnd(1,1.4),P0),sx+=90;sx+=px+rnd(10,40)}
 for(const[a,b]of[[0,640],[720,1500],[1570,2360],[2440,3000]])yardWall((a-1000)*22.4/F,(b-1000)*22.4/F)}
function paintStreet(P0){seed=5;const top=1000-F*CAM/22.4;
 g.fillStyle='#d5bd8c';g.fillRect(0,HZ+F*CAM/22.4,P0,F*CAM*(1/21-1/22.4));const y1=HZ+F*CAM/22.4,y2=HZ+F*CAM/21;
 for(let x=0;x<=P0+93;x+=93.5)line([x,y1],[x-14,y2],'rgba(90,60,30,.35)',1.5);
 const rd=g.createLinearGradient(0,y2,0,1000);rd.addColorStop(0,'#9b8968');rd.addColorStop(1,'#6f604a');g.fillStyle=rd;g.fillRect(0,y2,P0,1000-y2);line([0,y2],[P0,y2],'#ecd9ad',6);
 loop(P0,()=>{for(let x=0;x<P0;x+=187)poly([[x+26,972],[x+136,972],[x+126,990],[x+12,990]],'rgba(255,233,190,.8)');
  for(let i=0;i<150;i++){g.fillStyle=rnd()<.6?'rgba(60,40,25,.14)':'rgba(255,238,200,.12)';g.beginPath();g.ellipse(rnd(P0),rnd(y2+10,998),rnd(3,20),rnd(1,3),0,0,TAU);g.fill()}})}
/* passing utility poles and the wires strung between them */
const wire=(a,b,sag,w=2.2)=>{g.beginPath();g.moveTo(...a);g.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2+sag,...b);g.strokeStyle='#2e211d';g.lineWidth=w;g.stroke()};
function paintFront(P0){seed=99;loop(P0,()=>{g.lineCap='round';
 for(let i=0;i<4;i++){const y=452+i*(i<2?14:40);wire([270,y],[270+P0,y],130+i*22,i%2?1.6:2.4)}
 const p=g.createLinearGradient(245,0,290,0);p.addColorStop(0,'#8d7458');p.addColorStop(.45,'#c9ad84');p.addColorStop(1,'#6d5642');poly([[250,420],[272,418],[298,1010],[268,1010]],p,'#3a281c',2);
 for(const[y,a,b]of[[462,212,328],[524,218,324]]){line([a,y],[b,y],'#5d4a3a',10);for(let i=0;i<4;i++){const x=a+10+(b-a-20)*i/3;g.fillStyle='#e9e2d2';g.beginPath();g.roundRect(x-5,y-16,10,13,4);g.fill();g.strokeStyle='#3a281c';g.lineWidth=1.5;g.stroke()}}
 g.fillStyle='#79807c';g.beginPath();g.roundRect(282,570,38,62,8);g.fill();g.stroke()})}


window.paintAll=async()=>{await Promise.all(["40px 'Londrina Solid'","20px Chewy"].map(f=>document.fonts.load(f)));
 const all={town:layer(2400,0,730,0,P0=>{paintFar(P0);paintMid(P0)}),back:layer(2800,160,780,0,paintBack),hero:layer(1700,150,890,0,paintHero),plain:layer(3000,150,890,0,paintPlain),street:layer(935,820,1000,0,paintStreet),front:layer(1700,380,1000,0,paintFront)};
 return Object.fromEntries(Object.entries(all).map(([n,l])=>[n,l.c.toDataURL('image/webp',.8)]))};
