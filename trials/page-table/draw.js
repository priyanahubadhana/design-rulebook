// Everything that looks cut or printed is drawn here, behind the real element and in its real size.
const TONE={day:{line:'#443a2c',soft:'rgba(59,53,46,.5)',card:'card-day',flat:'#faf6e7',red:'#cd6f5c',seal:'#bf4a37',worn:'rgba(250,246,231,.9)',sh:'rgba(70,52,30,.28)',sel:'#c9d8c4',dim:0},
night:{line:'#8b7f6b',soft:'rgba(170,156,130,.32)',card:'card-night',flat:'#2d2a26',red:'#96584b',seal:'#d9705a',worn:'rgba(45,42,38,.9)',sh:'rgba(0,0,0,.45)',sel:'#3d4c43',dim:.34}};
let T=TONE.day;const PIC={};
let _s=7;const seed=n=>_s=(n*7919+13)%2147483647,rnd=(a=0,b=1)=>{_s=(_s*16807)%2147483647;return a+(b-a)*_s/2147483647};
const load=(k,u)=>new Promise(r=>{const i=new Image();i.onload=i.onerror=()=>{PIC[k]=i;r()};i.src=u});
const DPR=()=>Math.min(3,Math.max(2,devicePixelRatio||1));
// a drawing behind an element (or in front of it), as big as the element plus a margin
// what was drawn once is kept and used again: a page that comes back does not have to be printed again
const KEPT=new Map();let keptPx=0;
function layer(e,m,f,front,key){const w=e.offsetWidth,h=e.offsetHeight;if(!w||!h)return;const S=(w+2*m)*(h+2*m)>9e5?Math.min(2,DPR()):DPR(),K=key&&[key,w,h,m,S,_s,T.dim].join('|');let c=K&&KEPT.get(K);if(c&&!c.isConnected){KEPT.delete(K);KEPT.set(K,c);c.className='ly';c.style.cssText=`left:${-m}px;top:${-m}px;width:${w+2*m}px;height:${h+2*m}px;z-index:${front?1:-1}`;e.prepend(c);_s=(_s*48271)%2147483647;return c}
 c=document.createElement('canvas');c.width=(w+2*m)*S;c.height=(h+2*m)*S;if(K&&!KEPT.has(K)){KEPT.set(K,c);keptPx+=c.width*c.height;for(const[k,o]of KEPT){if(keptPx<36e6)break;if(o.isConnected||o===c)continue;keptPx-=o.width*o.height;KEPT.delete(k);o.width=o.height=0}}c.className='ly';c.setAttribute('aria-hidden','true');c.style.cssText=`left:${-m}px;top:${-m}px;width:${w+2*m}px;height:${h+2*m}px;z-index:${front?1:-1}`;e.prepend(c);const x=c.getContext('2d');x.scale(S,S);x.translate(m,m);const s0=_s;f(x,w,h);if(K)_s=(s0*48271)%2147483647;return c}
const cut=(x,pts,close,j=.5,step=16)=>{x.beginPath();const Q=close?[...pts,pts[0]]:pts;let f=1;for(let k=0;k<Q.length-1;k++){const[a,b]=[Q[k],Q[k+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=Math.max(1,Math.round(L/step)),nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L;for(let i=0;i<n;i++){const t=i/n,o=i?rnd(-j,j):0;x[f?'moveTo':'lineTo'](a[0]+(b[0]-a[0])*t+nx*o,a[1]+(b[1]-a[1])*t+ny*o);f=0}}if(close)x.closePath();else x.lineTo(...Q[Q.length-1])};
// a line cut in wood: it swells and thins out, and here and there the ink did not take
const line=(x,pts,close,w=1,c=T.line,j=.35)=>{const Q=close?[...pts,pts[0]]:pts,P=[];for(let k=0;k<Q.length-1;k++){const[a,b]=[Q[k],Q[k+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=Math.max(1,Math.round(L/7)),nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L;let o=0;for(let i=0;i<n;i++){o=i?o*.72+rnd(-j,j)*.6:0;const t=i/n;P.push([a[0]+(b[0]-a[0])*t+nx*o,a[1]+(b[1]-a[1])*t+ny*o])}}P.push(Q[Q.length-1]);
 x.save();x.strokeStyle=c;x.lineCap=x.lineJoin='round';const g=x.globalAlpha;let v=.8,gap=0;for(let i=0;i<P.length-1;i++){v=Math.max(.42,Math.min(1.12,v+rnd(-.17,.17)));if(!gap&&rnd()<.016)gap=1;x.globalAlpha=g*(gap?.18:.74+.26*v);gap=0;x.lineWidth=w*v;x.beginPath();x.moveTo(...P[i]);x.lineTo(...P[i+1]);x.stroke()}x.restore()};
const worn=(x,a,b,w,h,n,c)=>{x.save();x.globalCompositeOperation='source-atop';x.fillStyle=c;for(let i=0;i<n;i++)x.fillRect(a+rnd(0,w),b+rnd(0,h),rnd(.5,3.2),rnd(.3,.6));x.restore()};
const tex=(x,k,w,h,s=.5)=>{const i=PIC[k];if(!i||!i.width)return;const a=i.width*s,b=i.height*s;for(let y=0;y<h;y+=b)for(let X=0;X<w;X+=a)x.drawImage(i,X,y,a+.6,b+.6)};
const shade=(x,w,h)=>{if(T.dim){x.fillStyle=`rgba(24,20,18,${T.dim})`;x.fillRect(-20,-20,w+40,h+40)}};
const quad=(w,h,j=1)=>[[rnd(0,j),rnd(0,j)],[w-rnd(0,j),rnd(0,j)],[w-rnd(0,j),h-rnd(0,j)],[rnd(0,j),h-rnd(0,j)]];
const drop=(x,o,blur,y,fill)=>{x.save();x.shadowColor=T.sh;x.shadowBlur=blur*DPR()*.16;x.shadowOffsetX=y*DPR()*.6;x.shadowOffsetY=y*DPR();cut(x,o,1,.4);x.fillStyle=fill;x.fill();x.restore()};
// the card with the printed border of the old game
function karuta(x,w,h,b=10){const o=quad(w,h),n=[[b,b],[w-b,b+.4],[w-b-.3,h-b],[b+.3,h-b-.3]];drop(x,o,5,2.4,T.flat);x.save();cut(x,o,1,.3);x.clip();tex(x,T.card,w,h);
 const c=document.createElement('canvas'),S=2.5;c.width=w*S;c.height=h*S;const y=c.getContext('2d');y.scale(S,S);y.strokeStyle=y.fillStyle=T.red;
 const m=(px,py,v,k)=>{const q=[.1,.5,.1,.7][k%4];y.save();y.translate(px,py);if(v)y.rotate(Math.PI/2);y.lineWidth=1;if(q<.42)for(let i=0;i<4;i++){y.beginPath();y.moveTo(i*2.2-5,b*.32);y.lineTo(i*2.2-1.8,-b*.32);y.lineWidth=rnd(.75,1.05);y.stroke()}else if(q<.62){y.beginPath();y.ellipse(0,0,4.6,2.1,rnd(-.4,.4),0,7);y.fill();y.globalCompositeOperation='destination-out';y.beginPath();y.moveTo(-4,0);y.lineTo(4,.3);y.lineWidth=.7;y.stroke()}else for(const k of[-3.4,0,3.4]){y.beginPath();y.arc(k,1.3,2.9,3.5,5.9);y.lineWidth=.85;y.stroke();y.beginPath();y.arc(k,1.5,1.5,3.5,5.9);y.lineWidth=.6;y.stroke()}y.restore()};
 const run=(a,z,f)=>{const N=Math.max(1,Math.round((z-a)/14.5)),d=(z-a)/N;for(let i=0;i<=N;i++)f(a+i*d,i)};run(b+9,w-b-9,(q,i)=>{m(q,b/2,0,i);m(q,h-b/2,0,i+2)});run(b+9,h-b-9,(q,i)=>{m(b/2,q,1,i+1);m(w-b/2,q,1,i+3)});worn(y,0,0,w,b,w*b/9,T.worn);worn(y,0,h-b,w,b,w*b/9,T.worn);worn(y,0,0,b,h,h*b/9,T.worn);worn(y,w-b,0,b,h,h*b/9,T.worn);x.drawImage(c,0,0,w,h);x.restore();line(x,o,1,.95,T.line,.2);line(x,n,1,.7,T.line,.18)}
// the back of the cards, newly cut: only ink, printed on the paper of the day or of the night
function shells(x,w,h,k){tex(x,T.card,w,h);const i=PIC.ink;if(!i?.width)return;const a=i.width/3*k,b=i.height/3*k,n=Math.max(1,Math.ceil(w/a)),o=(w-n*a)/2;x.save();x.globalAlpha=T.dim?.62:.86;for(let r=0;r*b<h;r++)for(let q=-1;q<=n;q++)x.drawImage(i,o+q*a-(r%2)*a*.5,r*b,a,b);x.restore()}
// blind pressed: no ink, only light on the upper edge and shade on the lower one
function press(x,f,k=1){for(const[d,c]of[[.75,T.dim?`rgba(255,240,210,${.10*k})`:`rgba(255,255,255,${.95*k})`],[-.55,T.dim?`rgba(0,0,0,${.5*k})`:`rgba(122,98,60,${.34*k})`]]){x.save();x.translate(d,d);x.strokeStyle=c;x.lineCap=x.lineJoin='round';f(x);x.restore()}}
const mum=(X,Y,r,n=16)=>x=>{x.lineWidth=.95;for(let i=0;i<n;i++){const a=i/n*6.283,b=a+3.1416/n,q=a-3.1416/n;x.beginPath();x.moveTo(X+Math.cos(q)*r*.3,Y+Math.sin(q)*r*.3);x.quadraticCurveTo(X+Math.cos(q)*r*.95,Y+Math.sin(q)*r*.95,X+Math.cos(a)*r,Y+Math.sin(a)*r);x.quadraticCurveTo(X+Math.cos(b)*r*.95,Y+Math.sin(b)*r*.95,X+Math.cos(b)*r*.3,Y+Math.sin(b)*r*.3);x.stroke()}x.beginPath();x.arc(X,Y,r*.2,0,7);x.stroke()};
const slip=(x,w,h)=>{const o=quad(w,h);drop(x,o,3.5,1.7,T.flat);x.save();cut(x,o,1,.3);x.clip();tex(x,T.card,w,h);x.restore();line(x,o,1,1.15)};
// a plain sheet with one ink line inside, for what is not a card
function sheet(x,w,h){slip(x,w,h);x.globalAlpha=.55;line(x,[[7,7],[w-7,7.4],[w-7.3,h-7],[7.3,h-7.3]],1,.9);x.globalAlpha=1}
const face4=(w,h)=>[[.7,.5],[w-.5,.2],[w-.2,h-.7],[.3,h-.3]];
function green(x,w,h){const o=face4(w,h);x.save();cut(x,o,1,.22,13);x.clip();let g=x.createLinearGradient(0,0,0,h);(T.dim?['#48665d','#385049']:['#49695f','#365149']).forEach((c,i)=>g.addColorStop(i,c));x.fillStyle=g;x.fillRect(0,0,w,h);x.globalAlpha=.2;x.drawImage(PIC.green,0,0,Math.min(1080,w*3),180,-4,-4,w+8,h+8);x.globalAlpha=1;for(let i=0;i<w*h/900;i++){x.fillStyle=`rgba(236,240,222,${rnd(.05,.2)})`;x.fillRect(rnd(0,w),rnd(0,h),rnd(2,11),.42)}for(let i=0;i<w*h/420;i++){x.fillStyle=`rgba(12,28,24,${rnd(.05,.16)})`;x.fillRect(rnd(0,w),rnd(0,h),rnd(3,18),.42)}x.restore();line(x,o,1,1.05,T.dim?'#7f958c':'#1f2d2a',.25);
 // a thin gold thread laid by hand: folded in at the corners, never quite the same thickness
 const c=T.dim?'#b3975a':'#d8bd7e',q=4.6,k=5,j=()=>rnd(-.25,.25),A=q+k+j(),B=w-q-k+j(),C=q+k+j(),D=h-q-k+j();x.save();x.globalAlpha=.85;
 for(const P of[[[A,q],[B,q]],[[B,q],[B,C],[w-q,C]],[[w-q,C],[w-q,D]],[[w-q,D],[B,D],[B,h-q]],[[B,h-q],[A,h-q]],[[A,h-q],[A,D],[q,D]],[[q,D],[q,C]],[[q,C],[A,C],[A,q]]])line(x,P,0,rnd(.5,.74),c,.1);x.restore()}
function ring(x,w,h,full){const c=document.createElement('canvas');c.width=c.height=(w+4)*3;const y=c.getContext('2d');y.scale(3,3);y.translate(w/2+2,h/2+2);y.strokeStyle=y.fillStyle=T.seal;y.beginPath();for(let a=0;a<=40;a++){const t=a/40*6.283,r=w/2-1.4+rnd(-.35,.35);y[a?'lineTo':'moveTo'](Math.cos(t)*r,Math.sin(t)*r*1.01)}y.closePath();y.lineWidth=w>30?2.4:1.9;y.stroke();if(full){y.beginPath();y.moveTo(-w*.2,w*.02);y.lineTo(-w*.05,w*.17);y.lineTo(w*.22,-w*.17);y.lineWidth=2.6;y.lineCap='round';y.lineJoin='round';y.stroke()}y.globalCompositeOperation='destination-out';for(let i=0;i<26;i++){y.beginPath();y.arc(rnd(-w/2,w/2),rnd(-w/2,w/2),rnd(.15,.5),0,7);y.fill()}x.drawImage(c,-2,-2,w+4,h+4)}
const curve=P=>{const L=[];for(let k=0;k<P.length-1;k++){const p0=P[k-1]||P[k],p1=P[k],p2=P[k+1],p3=P[k+2]||p2;for(let i=0;i<24;i++){const t=i/24,f=j=>.5*(2*p1[j]+(p2[j]-p0[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t*t+(3*p1[j]-p0[j]-3*p2[j]+p3[j])*t*t*t);L.push([f(0),f(1)])}}L.push(P[P.length-1]);return L};
function cord(x,P,th=3.2){const L=curve(P),n=T.dim,go=(w,c)=>{x.beginPath();L.forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));x.lineWidth=w;x.strokeStyle=c;x.lineCap=x.lineJoin='round';x.stroke()};go(th+1.5,n?'#26302b':'#4c5a52');go(th,n?'#8fa597':'#b4c7b9');let d=0;x.strokeStyle=n?'#4a5c53':'#5f7268';x.lineWidth=.8;for(let i=1;i<L.length;i++){d+=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);if(d>3.1){d=0;const a=Math.atan2(L[i][1]-L[i-1][1],L[i][0]-L[i-1][0])+1.05,c=Math.cos(a)*th*.55,s=Math.sin(a)*th*.55;x.beginPath();x.moveTo(L[i][0]-c,L[i][1]-s);x.lineTo(L[i][0]+c,L[i][1]+s);x.stroke()}}}
function tassel(x,X,Y,l=24,down){x.save();x.translate(X,Y);if(down)x.rotate(Math.PI/2);for(let i=0;i<13;i++){const k=(i-6)/6;x.beginPath();x.moveTo(0,k*1.7);x.bezierCurveTo(l*.35,k*3.6,l*.7,k*4.6+rnd(-1,1),l+rnd(-3,2),k*6+rnd(-1,1));x.lineWidth=1.7;x.strokeStyle=i%2?(T.dim?'#8fa597':'#a9bcae'):(T.dim?'#4a5c53':'#66776d');x.stroke()}x.lineWidth=2.4;x.strokeStyle='#4c5a52';x.beginPath();x.moveTo(2,-3);x.lineTo(2,3);x.stroke();x.restore()}
// the wood goes on without a seam: every second piece is turned over
function planks(x,x0,y0,w,h,W=418,H=100){for(let j=0;j*H<h;j++)for(let k=0;k*W<w;k++){x.save();x.translate(x0+(k+k%2)*W,y0+(j+j%2)*H);x.scale(k%2?-1:1,j%2?-1:1);x.drawImage(PIC.wood,0,0,1200,260,0,0,W+.5,H+.5);x.restore()}}
// the plum brown table: bar below on a phone, bar at the side on a computer
function table(x,w,h,side){const L=side?h:w,D=side?w:h,f=X=>-1+3.2*Math.sin(X/61+.6)+1.8*Math.sin(X/27)-(side?0:7*Math.exp(-(((X-L+38)/26)**2))-5*Math.exp(-(((X-L+90)/20)**2)));x.save();if(side){x.translate(w,0);x.rotate(Math.PI/2)}const path=()=>{for(let X=-20;X<=L+20;X+=3)x[X>-20?'lineTo':'moveTo'](X,f(X)+rnd(-.2,.2))};x.beginPath();path();x.lineTo(L+20,D+20);x.lineTo(-20,D+20);x.closePath();x.save();x.clip();planks(x,-14,-14,L+34,D+34,side?690:418,side?150:100);if(T.dim){x.fillStyle='rgba(22,17,17,.5)';x.fillRect(-20,-20,L+40,D+40)}x.restore();x.beginPath();path();x.strokeStyle=T.dim?'#6d5250':'#3a2526';x.lineWidth=1.3;x.stroke();x.restore()}
function cover(x,w,h,c){const o=[[1,1],[w-1,0],[w,h-1],[0,h]];drop(x,o,5,2.6,'#6c4544');x.save();cut(x,o,1,.5);x.clip();if(c==='green')x.drawImage(PIC.green,0,0,1080,180,0,0,w*2.2,h);else if(c==='plum'){planks(x,0,0,w,h)}else if(c==='back')shells(x,w,h,.62);else tex(x,c,w,h,.4);if(c!=='back')shade(x,w,h);x.restore();const l=c==='green'||c==='plum'?'#e6dcc2':T.dim?'#cbbf9f':'#3b352e';x.globalAlpha=.85;line(x,[[13,1],[13.4,h-1]],0,1.4,l,.3);for(let k=0;k<5;k++){const y=h*(.08+.21*k);line(x,[[0,y],[13,y+.4]],0,1.4,l,.2)}x.globalAlpha=1;line(x,o,1,1.2)}
// the wood of the hanging roller lies in its own strip, so that it can turn (see set in app.js)
function grain(x,w,h){planks(x,0,0,w,h,210,50)}
function roller(x,w,h,bare){x.save();cut(x,[[8,1],[w-8,0],[w-8,h],[8,h-1]],1,.3);if(!bare){x.fillStyle='#79514f';x.fill()}x.clip();if(!bare)planks(x,0,-2,w,h+4,210,50);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,240,220,.22)');g.addColorStop(.45,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,8,8,.45)');x.fillStyle=g;x.fillRect(0,0,w,h);shade(x,w,h);x.restore();line(x,[[8,1],[w-8,0],[w-8,h],[8,h-1]],1,1.2,'#33211f');for(const X of[0,w-8]){x.beginPath();x.rect(X,h*.14,8,h*.72);x.fillStyle=T.dim?'#8a7c58':'#dcc682';x.fill();x.strokeStyle='#33211f';x.lineWidth=1.1;x.stroke()}}
// icons: one key line, one flat colour printed a little beside it, like the old print
const IC={
home:['M4 10.500 12 7l8.500 3-8 4zM4 10.500v8l8.500 3v-7.500z','M4 10.500 12.500 14v7.500L4 18.500zM12.500 14l8-4v7.500l-8 4zM3.500 8.500 11.500 5l9 2.500-8 3.800z'],
notes:['M8 4h12v16.500H8z','M4.500 4h15.500v16.500H4.500zM8 4v16.500M4.500 7.500H8M4.500 12.200H8M4.500 17H8M11.500 7.500h5.500v3.500h-5.500z'],
review:['M9.500 3.500l9.500 2-2.500 12.500-3-.6V7.500H8.700z','M4.500 7.500h9v13h-9zM8.700 7.300l.8-3.800 9.500 2-2.500 12.500-3-.6M7 12.500h4M7 15.500h2.500'],
more:['M6 9.200a2.800 2.800 0 1 1 0 5.600 2.800 2.800 0 0 1 0-5.600zM12.200 9.200a2.800 2.800 0 1 1 0 5.600 2.800 2.800 0 0 1 0-5.600zM18.400 9.200a2.800 2.800 0 1 1 0 5.600 2.800 2.800 0 0 1 0-5.600z','M5.600 9.200a2.800 2.800 0 1 1 0 5.600 2.800 2.800 0 0 1 0-5.600zM12 9.200a2.800 2.800 0 1 1 0 5.600 2.800 2.800 0 0 1 0-5.600zM18.400 9.200a2.800 2.800 0 1 1 0 5.600 2.800 2.800 0 0 1 0-5.600zM.8 12.600l2-.4M8.400 12h.8M14.800 12h.8M21.200 11.800l2-.6'],
search:['M10.500 4.500a6 6 0 1 1 0 12 6 6 0 0 1 0-12z','M10.500 4.500a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM15 15l5 5.200'],
map:['M8.500 3.500h7v5.500h-7zM3 15h6.500v5.500H3zM14.500 15H21v5.500h-6.500z','M8.500 3.500h7v5.500h-7zM3 15h6.500v5.500H3zM14.500 15H21v5.500h-6.500zM12 9v3M6.200 15c0-3 11.500-3 11.500 0'],
page:['M5.500 3.500h13v17h-13z','M5.500 3.500h13v17h-13zM12 8.500v7M8.500 12h7'],
play:['M7 4.500v15l12-7.500z','M7 4.500v15l12-7.500z'],
top:['M4 4.500h16v4H4z','M4 4.500h16v4H4zM4 11h12v3.800H4zM4 17.300h8v3.200H4z'],
task:['M4.500 4.500h15v15h-15z','M4.500 4.500h15v15h-15z'],
habit:['M12 6.500a5.500 5.500 0 1 1 0 11 5.500 5.500 0 0 1 0-11z','M15.800 4.900C11 2.600 4.600 5.600 4 11.300c-.6 5.500 4.300 9.300 9 8.700 5-.6 8-5.500 6.800-10M15.800 4.900l-3.600.9M15.800 4.900 14.400 8.200'],
late:['M7 18.500c0-9 .4-13 5-13s5 4 5 13z','M6 18.500h12M7 18.500c0-9 .4-13 5-13s5 4 5 13M12 5.500V3M10.200 3h3.600M7.300 11.500h9.400M12 11.500v7M10.300 21.200h3.400'],
all:['M4 13h16v7.500H4z','M4 13h16v7.500H4zM4 13l2-4.500h12l2 4.500M7.200 8.500V4.500h4v4M12.800 8.500V6h4v2.500'],
cards:['M4 8h11v12H4z','M4 8h11v12H4zM7.500 8V4.500H20v12h-5M7 12.500h5M7 15.500h3'],
focus:['M7 20c0-4 3.500-5 5-8 1.500 3 5 4 5 8z','M6 3.500h12M6 20.500h12M7.200 3.500c0 5 4.800 5.500 4.800 8.500s-4.800 3.500-4.800 8.500M16.800 3.500c0 5-4.800 5.500-4.800 8.500s4.800 3.500 4.800 8.500'],
stats:['M4 13h4v7H4zM10 8.500h4V20h-4z','M3 20.500h18M4.500 20.500v-7H8v7M10.300 20.500v-12h3.500v12M16 20.500v-16h3.500v16'],
library:['M4 4h4.500v16H4zM8.500 6.500h4V20h-4z','M4 4h4.500v16H4zM8.500 6.500h4V20h-4zM14 6.300l3.800-1 3.700 14.400-3.800 1zM4 8h4.500M14.900 9.800l3.700-1'],
journal:['M12 6.500C9.500 4.800 6.500 4.500 3.500 5v13.500c3-.5 6-.2 8.500 1.500z','M12 6.500C9.500 4.800 6.500 4.500 3.500 5v13.500c3-.5 6-.2 8.500 1.500 2.500-1.700 5.500-2 8.500-1.500V5c-3-.5-6-.2-8.500 1.500zM12 6.500V20'],
cal:['M4 5.500h16v4.500H4z','M4 5.500h16v15H4zM4 10h16M8 3.500v4M16 3.500v4M8 13.700h.5M12 13.700h.5M16 13.700h.5M8 17h.5M12 17h.5'],
projects:['M3.500 9h17v10.500h-17z','M3.500 19.500V5.500h6l1.800 2.500h9.200v11.500zM3.500 11h17'],
ai:['M12 4c4.700 0 8.500 2.900 8.500 6.700s-3.800 6.800-8.500 6.800c-.9 0-1.800-.1-2.600-.3L5 20l.7-4.300C4.300 14.400 3.500 12.700 3.500 10.700 3.500 6.900 7.300 4 12 4z','M12 4c4.700 0 8.500 2.900 8.500 6.700s-3.800 6.800-8.500 6.800c-.9 0-1.800-.1-2.600-.3L5 20l.7-4.300C4.300 14.400 3.500 12.700 3.500 10.700 3.500 6.900 7.300 4 12 4zM8.300 10.700h.4M11.800 10.700h.4M15.300 10.700h.4'],
template:['M8 8h12v12.500H8z','M8 8h12v12.500H8zM4 16.500V4h12M11 12h6M11 15.500h4'],
tag:['M4 4.500h8l8.500 8.500-7.500 7.500L4 12z','M4 4.500h8l8.500 8.500-7.500 7.500L4 12zM8 8.500h.4'],
bin:['M6 8h12l-1 12.500H7z','M6 8h12l-1 12.500H7zM4 8h16M9.500 8V4.500h5V8M10.200 11.500l.3 5.500M13.800 11.500l-.3 5.500'],
set:['M9 5.200a2.600 2.600 0 1 1 0 5.200 2.600 2.600 0 0 1 0-5.200zM15 13.600a2.600 2.600 0 1 1 0 5.200 2.600 2.600 0 0 1 0-5.200z','M9 5.200a2.600 2.600 0 1 1 0 5.200 2.600 2.600 0 0 1 0-5.200zM15 13.600a2.600 2.600 0 1 1 0 5.200 2.600 2.600 0 0 1 0-5.200zM3.500 7.800h2.900M11.600 7.800h8.900M3.500 16.200h8.900M17.600 16.200h2.900'],
pic:['M4 5h16v14H4z','M4 5h16v14H4zM4 16l5-5 4 4 2.500-2.500L20 17M15.500 8.800h.4'],
table:['M4 5h16v4.500H4z','M4 5h16v14H4zM4 9.500h16M4 14.200h16M9.500 5v14'],
draw:['M5 19l1-4L16.500 4.500l3 3L9 18z','M5 19l1-4L16.500 4.500l3 3L9 18zM14.500 6.500l3 3M4 21h9'],
audio:['M9 4h6v10H9z','M12 3.500a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3zM6 11.500c0 7 12 7 12 0M12 17v3.500M9 20.500h6'],
link:['','M10 14c-2-2-2-4 0-6l2.500-2.500c4-4 9 1.500 5.500 5.500L16.500 12.500M14 10c2 2 2 4 0 6l-2.500 2.500c-4 4-9-1.500-5.500-5.500L7.500 11.500'],
list:['M4 5h4v4H4zM4 14h4v4H4z','M4 5h4v4H4zM4 14.500h4v4H4zM11 7h9M11 16.500h9'],
rule:['','M4 12h16M7 6h10M7 18h10'],
dots:['','M5.500 12h.5M11.800 12h.5M18 12h.5'],
next:['','M9.500 6l5.500 6-5.500 6'],back:['','M14.500 5l-7 7 7 7'],
sun:['M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8z','M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM12 2.500v2.500M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300l1.700 1.700M17 17l1.700 1.700M18.700 5.300 17 7M7 17l-1.700 1.700'],
moon:['M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z','M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z'],
head:['','M6 5v14M17.500 5v14M6 12h11.500M4 5h4M4 19h4M15.500 5h4M15.500 19h4'],
mark:['M4 13.500h16v5H4z','M4 18.500h16M8 13.500l7-9 3.500 2.800-7 8.700H8z'],
quote:['M4 5h16v14H4z','M4 5h16v14H4zM7.500 9.500h9M7.500 13h6'],
make:['M4.500 6.500h10v14h-10z','M4.500 6.500h10v14h-10zM9.500 10.500v6M6.500 13.500h6M18.500 3v6M15.500 6h6'],
undo:['','M8.500 5 4.500 9.300l4.300 4M4.800 9.300h9.700a5 5 0 0 1 0 10H9']};
const ico=(k,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[k][0]?`<path class="f" d="${IC[k][0]}"/>`:''}<path class="l" d="${IC[k][1]}"/></svg>`;
