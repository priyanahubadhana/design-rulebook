// The buttons, icons and the tick of the Mixed page (art-and-buttons/mixed-home), taken over as they were liked on 24 Dec.
const KIT=(()=>{
const kline=(x,pts,close,w=1,c=T.line,j=.35)=>{const Q=close?[...pts,pts[0]]:pts,P=[];for(let k=0;k<Q.length-1;k++){const[a,b]=[Q[k],Q[k+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=Math.max(1,Math.round(L/7)),nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L;let o=0;for(let i=0;i<n;i++){o=i?o*.74+rnd(-j,j)*.7:0;const t=i/n;P.push([a[0]+(b[0]-a[0])*t+nx*o,a[1]+(b[1]-a[1])*t+ny*o])}}P.push(Q[Q.length-1]);x.save();x.strokeStyle=c;x.lineCap=x.lineJoin='round';/* thick and thin in long swells, drawn as one filled shape so that no knots show */let L=0;const a=rnd(0,6),b=rnd(0,6),A=[],B=[];P.forEach((p,i)=>{const q=P[Math.max(0,i-1)],r=P[Math.min(P.length-1,i+1)],d=Math.hypot(r[0]-q[0],r[1]-q[1])||1;L+=i?Math.hypot(p[0]-q[0],p[1]-q[1]):0;const t=w*(.94+.3*Math.sin(L/31+a)+.2*Math.sin(L/12.7+b))/2,nx=-(r[1]-q[1])/d*t,ny=(r[0]-q[0])/d*t;A.push([p[0]+nx,p[1]+ny]);B.push([p[0]-nx,p[1]-ny])});x.fillStyle=c;x.beginPath();[...A,...B.reverse()].forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));x.closePath();x.fill();if(close){x.beginPath();x.arc(P[0][0],P[0][1],w*.5,0,7);x.fill()}x.restore()};
const trace=(x,p)=>{x.beginPath();p.forEach((a,i)=>x[i?'lineTo':'moveTo'](a[0],a[1]));x.closePath()};
// one flat printed colour; the paper shows through as fine speckle; no outline of its own
function colour(x,p,c,{speckle=1,dx=0,dy=0}={}){x.save();x.translate(dx,dy);trace(x,p);x.clip();x.fillStyle=c;const b=p.reduce((m,a)=>[Math.min(m[0],a[0]),Math.min(m[1],a[1]),Math.max(m[2],a[0]),Math.max(m[3],a[1])],[1e9,1e9,-1e9,-1e9]);x.fillRect(b[0]-2,b[1]-2,b[2]-b[0]+4,b[3]-b[1]+4);
 x.globalAlpha=speckle;for(let Y=b[1];Y<b[3];Y+=55)for(let X=b[0]-rnd(0,90);X<b[2];X+=110)x.drawImage(PIC.speckle,X,Y,110,55);x.restore()}
const curve=(a,b,c,d,n=14)=>Array.from({length:n+1},(_,i)=>{const t=i/n,m=1-t;return[0,1].map(k=>m*m*m*a[k]+3*m*m*t*b[k]+3*m*t*t*c[k]+t*t*t*d[k])});
const HUE={green:'#46625a',pale:'#9db3a2',plum:'#7d5a55',straw:'#e9d493',red:'#c8775f',cream:'#fbf6e4',ink:'#2f2a25'};
const oval=(cx,cy,a,b=a,n=26,r=0)=>Array.from({length:n},(_,i)=>{const t=i/n*6.2832,u=a*Math.cos(t),v=b*Math.sin(t);return[cx+u*Math.cos(r)-v*Math.sin(r),cy+u*Math.sin(r)+v*Math.cos(r)]});
const ribbon=(p,w)=>{const A=[],B=[];p.forEach((a,i)=>{const q=p[Math.max(0,i-1)],r=p[Math.min(p.length-1,i+1)],d=Math.hypot(r[0]-q[0],r[1]-q[1])||1,h=(typeof w=='function'?w(i/(p.length-1)):w)/2,n=[-(r[1]-q[1])/d*h,(r[0]-q[0])/d*h];A.push([a[0]+n[0],a[1]+n[1]]);B.push([a[0]-n[0],a[1]-n[1]])});return{A,B,all:[...A,...B.slice().reverse()]}};
const fillc=(x,p,c,s=.3)=>colour(x,p,c,{speckle:s}),key=(x,p,z=1.35,close)=>kline(x,p,close,z*.86,T.dim?'#1d1814':'#4a4030',.12),cv=curve;
const flat=(x,p,c)=>{x.beginPath();p.forEach((a,i)=>x[i?'lineTo':'moveTo'](...a));x.closePath();x.fillStyle=c;x.fill()};
// every icon is drawn in a field of 28 by 28
const KI={
 search(x){const h=ribbon([[17.2,17.2],[25.4,25.6]],4.4);fillc(x,h.all,HUE.plum);key(x,h.all,1.2,1);const wob=(R,k,dx)=>Array.from({length:30},(_,i)=>{const t=i/30*6.2832;return[11.4+dx+(R+k*(Math.sin(t*2+.6)*.6+Math.sin(t*3+2)*.45))*Math.cos(t),11.4+dx+(R+k*(Math.sin(t*2+.6)*.6+Math.sin(t*3+2)*.45))*Math.sin(t)]}),o=wob(9.8,.42,0);flat(x,o,HUE.cream);key(x,o,1.4,1);const g=wob(6.9,.5,-.55);fillc(x,g,HUE.pale,.45);key(x,g,1,1)},
 settings(x){const o=[[1.4,2.4],[26.6,2],[26.8,25.6],[1.6,26]],i=[[4.6,5.6],[23.4,5.3],[23.5,22.4],[4.8,22.7]];fillc(x,o,HUE.straw);key(x,o,1.35,1);flat(x,i,HUE.cream);key(x,i,1.05,1);key(x,[[4.6,10],[23.5,9.9]],1.2);key(x,[[4.6,18],[23.5,17.9]],1.2);for(const[a,b,c]of[[8,10,'green'],[12.8,10,'green'],[19.8,17.9,'plum']]){const e=oval(a,b,2.3,3.3,18);fillc(x,e,HUE[c],.2);key(x,e,1,1)}},
 finished(x){const n=60,p=Array.from({length:n+1},(_,i)=>{const t=-1.75+i/n*6.08;return[14+12*Math.cos(t),14+12*Math.sin(t)]});fillc(x,ribbon(p,t=>2.6+.5*Math.sin(t*17)+.35*Math.sin(t*41)).all,T.dim?'#d9745d':'#bf5641');const t=[...cv([7.6,14.4],[9.4,15.4],[11,17.4],[12,19.6],8),...cv([12,19.6],[13.6,15],[16.6,11],[21,7.6],14).slice(1)];fillc(x,ribbon(t,k=>k<.36?2.2+k*4:3.6-(k-.36)*3.9).all,T.dim?'#d9745d':'#b54a36',.15)},
 bell(x){const d=oval(14,25.4,2.6,2.2);fillc(x,d,HUE.straw,.1);key(x,d,1.1,1);const k=ribbon([...cv([14,8],[9.6,6],[10.6,.6],[14,.8]),...cv([14,.8],[17.4,.6],[18.4,6],[14,8]).slice(1)],2.1);fillc(x,k.all,HUE.green,.2);const l=cv([14,6.4],[7.4,6.4],[7,10.4],[6.8,14.4]).concat(cv([6.8,14.4],[6.6,19],[5.8,22],[4.4,25]).slice(1)),r=l.map(([a,b])=>[28-a,b]).reverse(),b=[...l,...r];fillc(x,b,HUE.pale,.45);key(x,b,1.4,1);key(x,[[6.8,12.4],[21.2,12.2]],1.1);key(x,[[5.9,20.4],[22.2,20.2]],1.15);},
 // a thread-bound book lying a little turned, its pages seen at the open side and below
 notebook(x){x.translate(14,14);x.rotate(-.09);x.translate(-14,-14);const p=[[5,4.6],[24.6,4.4],[24.8,26],[5.2,26.2]],c=[[2.6,1.8],[22,1.6],[22.2,23.4],[2.8,23.6]];flat(x,p,HUE.cream);key(x,p,1.2,1);key(x,[[23.4,5],[23.5,24.6],[5.4,24.9]],.8);fillc(x,c,HUE.green,.3);key(x,c,1.4,1);const t=[[11.4,5],[18.6,4.9],[18.7,11.6],[11.5,11.7]];flat(x,t,HUE.cream);key(x,t,1,1);x.strokeStyle=HUE.cream;x.lineWidth=1.25;x.lineCap='round';x.beginPath();x.moveTo(7,2.6);x.lineTo(7.2,22.8);for(const y of[6,12.4,18.8]){x.moveTo(3.4,y);x.lineTo(7,y-.1)}x.stroke()},
 // a small house with a straw roof
 chest(x){const w=[[5.6,13],[22.6,12.8],[22.8,25.6],[5.8,25.8]],r=[[1.6,14.2],[8.4,3.6],[19.8,3.4],[26.6,14]],d=[[11.4,16.4],[17.2,16.3],[17.3,25.6],[11.5,25.7]];flat(x,w,HUE.cream);key(x,w,1.3,1);fillc(x,d,HUE.green,.15);key(x,d,1.05,1);fillc(x,r,HUE.straw,.3);key(x,r,1.4,1);for(const[a,b]of[[[10.6,4],[7.6,13.4]],[[14.1,4],[14,13.4]],[[17.6,4],[20.6,13.4]]])key(x,[a,b],.7);const t=[[7.4,2],[20.8,1.8],[21,4.6],[7.6,4.8]];fillc(x,t,'#cfae5c',.2);key(x,t,1.15,1)},
 // a small chest of drawers: more things inside
 drawers(x){const o=[[2.6,3.4],[25.4,3],[25.6,24.4],[2.8,24.8]];for(const k of[[5,24.6],[20.4,24.4]]){const f=[[k[0],k[1]],[k[0]+3,k[1]],[k[0]+2.6,k[1]+2.8],[k[0]+.3,k[1]+2.8]];fillc(x,f,HUE.straw,.1);key(x,f,1,1)}fillc(x,o,HUE.straw,.3);key(x,o,1.4,1);for(const[y,h]of[[6,'cream'],[12.2,'pale'],[18.4,'cream']]){const d=[[5.2,y],[22.9,y-.2],[23,y+4.2],[5.3,y+4.4]];fillc(x,d,HUE[h],.1);key(x,d,1,1);flat(x,oval(14,y+2.1,1.5),'#bf5641')}},
 // three slips on one cord
 map(x){const k=[...cv([14,10],[14,15],[7,13],[6.8,19])],m=cv([14,10],[14,15],[21,13],[21.2,19]);for(const q of[k,m]){x.beginPath();q.forEach((a,i)=>x[i?'lineTo':'moveTo'](...a));x.strokeStyle='#5f7268';x.lineWidth=2;x.stroke()}for(const[a,b,w,h,c]of[[8.4,2,11.4,8.4,'straw'],[1.6,17.4,10.6,8.2,'pale'],[15.8,17.2,10.6,8.4,'pale']]){const o=[[a,b+.3],[a+w,b],[a+w+.2,b+h],[a+.2,b+h+.2]];fillc(x,o,HUE[c],.4);key(x,o,1.35,1)}},
 // a clean sheet, its corner turned over
 page(x){const o=[[4.6,2],[17,1.8],[23.4,8.4],[23.6,26],[4.8,26.2]],f=[[17,1.8],[17.2,8.6],[23.4,8.4]];flat(x,o,HUE.cream);key(x,o,1.4,1);fillc(x,f,HUE.straw);key(x,f,1.15,1);for(const q of[[[14,11.6],[14.2,21.6]],[[9,16.7],[19.2,16.5]]])fillc(x,ribbon(cv(q[0],q[0],q[1],q[1],6),t=>2.6-Math.abs(t-.4)*.9).all,HUE.green,.12)},
 top(x){for(const[y,w,c]of[[3,24,'green'],[11,17.4,'pale'],[19,11,'straw']]){const o=[[2,y+.2],[2+w,y],[2+w,y+5.8],[2.2,y+6]];fillc(x,o,HUE[c],.3);key(x,o,1.3,1)}},
 play(x){const p=[[7,4],[24,14.2],[6.4,24]];for(const[a,b,f]of[[p[0],p[1],t=>2.9-t*1.3],[p[1],p[2],t=>1.7+t*1],[p[2],p[0],t=>2.2+.7*Math.sin(t*3)]])flat(x,ribbon(cv(a,[a[0]+(b[0]-a[0])*.35+.4,a[1]+(b[1]-a[1])*.35-.3],[a[0]+(b[0]-a[0])*.7,a[1]+(b[1]-a[1])*.7+.3],b,12),f).all,'#f8f2de');for(const[a,q]of[[p[0],1.35],[p[1],.95],[p[2],1.25]])flat(x,oval(a[0],a[1],q),'#f8f2de')},
 // a list with its first line ticked
 task(x){const o=[[4.4,2],[23.8,1.8],[24,26],[4.6,26.2]];flat(x,o,HUE.cream);key(x,o,1.4,1);for(const y of[7.4,14,20.6]){const q=[[7.6,y-1.9],[11.4,y-2],[11.5,y+1.9],[7.7,y+2]];fillc(x,q,y<8?HUE.green:HUE.pale,.1);key(x,q,.85,1);key(x,[[14,y],[20.6,y-.1]],1.15)}},
 habit(x){const p=Array.from({length:44},(_,i)=>{const t=-.9+i/43*5.35;return[13.6+9.4*Math.cos(t),14.4+9.4*Math.sin(t)]}),r=ribbon(p,3.8);fillc(x,r.all,HUE.pale,.3);key(x,r.all,1.15,1);for(let i=3;i<41;i+=4)key(x,[r.A[i],r.B[i+2]],.85);const e=p[43],a=[[e[0]-4.6,e[1]-1.4],[e[0]+3.8,e[1]-5.2],[e[0]+3.4,e[1]+4.6]];fillc(x,a,HUE.green,.2);key(x,a,1.1,1)},
 // a slip that was left lying, with a red brush mark
 late(x){x.translate(14,14);x.rotate(.1);x.translate(-14,-14);const o=[[4.6,2],[23.4,1.8],[23.6,26],[4.8,26.2]];flat(x,o,HUE.cream);key(x,o,1.4,1);fillc(x,ribbon(cv([15.6,5],[14.9,8.4],[13.6,12],[13.4,17],16),t=>1.6+3*Math.sin(Math.min(1,t*2.4+.25)*1.57)*(1-t*.72)+.3*Math.sin(t*23)).all,'#bf5641',.35);fillc(x,ribbon(cv([11.6,21.4],[12.6,20],[14.4,20.2],[15.8,21.8],10),t=>1.5+1.9*Math.sin(t*2.6+.3)).all,'#bf5641',.35)},
 review(x){const b=[[10,2.6],[23.6,5],[20.6,22.6],[8,20]],f=[[3,7],[16.6,6.8],[16.8,25.6],[3.2,25.8]];fillc(x,b,HUE.pale,.4);key(x,b,1.35,1);flat(x,f,HUE.cream);key(x,f,1.4,1);key(x,[[6.4,12.2],[13.4,12]],1.1);key(x,[[6.4,16.6],[11.6,16.5]],1.1)}};

// the place that holds everything: an open box, its cards standing up
KI.all=x=>{for(const[a,b,c,r]of[[5.4,2.6,'cream',-.05],[14.8,1.6,'pale',.05]]){x.save();x.translate(a+3.9,b+7);x.rotate(r);x.translate(-a-3.9,-b-7);const o=[[a,b],[a+7.8,b],[a+7.8,b+15],[a,b+15]];fillc(x,o,HUE[c],.2);key(x,o,1.2,1);key(x,[[a+2,b+3.4],[a+5.8,b+3.3]],.9);x.restore()}const f=[[1.8,11.8],[26.2,11.6],[25.4,25.6],[2.6,25.8]];fillc(x,f,HUE.straw,.3);key(x,f,1.4,1);const l=[[1,10.6],[27,10.4],[27,13.6],[1,13.8]];fillc(x,l,HUE.plum,.2);key(x,l,1.1,1);const s=[[10.4,17.4],[17.6,17.3],[17.7,21.6],[10.5,21.7]];flat(x,s,HUE.cream);key(x,s,.9,1)};
// the icons of the box, by the same hand (kit-more.js)
// More icons in the same hand as KI in kit.js (field 28 by 28). Load after kit.js. Uses only fillc, key, flat, ribbon, oval, cv, HUE.
const KI2=(()=>{
 const F=(x,p,h,w=1.35,s=.25)=>{h==='cream'?flat(x,p,HUE.cream):fillc(x,p,HUE[h]||h,s);if(w)key(x,p,w,1)},
 box=(a,b,c,d,j=.2)=>[[a,b+j],[c,b],[c+j,d-j],[a+j,d]],
 turn=(x,a,f,u=14,v=14)=>{x.save();x.translate(u,v);x.rotate(a);x.translate(-u,-v);f();x.restore()},
// a line that stands free on the card: lighter at night, or it would vanish
 free=(x,p,z)=>flat(x,ribbon(p,t=>z*(1+.18*Math.sin(t*5+1))).all,T.dim?'#b5a88c':'#4a4030'),
 brush=(x,p,w,h='#bf5641')=>fillc(x,ribbon(p,w).all,h,.2);
 return{
 // three review cards held like a hand of cards
 cards(x){for(const[a,h]of[[-.36,'pale'],[0,'straw'],[.36,'cream']])turn(x,a,()=>F(x,box(8.2,4,19.4,20.6),h),14,27);turn(x,.36,()=>brush(x,cv([11.4,10.6],[12.8,10],[15,10.9],[16.4,10.2],6),2),14,27)},
 // a candle that burns down past its marks
 focus(x){F(x,box(3.6,22.6,24.6,26.2),'green');F(x,box(9.2,10.4,18.8,22.8),'cream');for(const y of[14.4,18.4])key(x,[[9.2,y],[18.8,y-.1]],.95);free(x,[[14,10.2],[14,7.8]],1.3);const f=[...cv([14,.8],[17.4,3.8],[17.6,8.4],[14,8.6],8),...cv([14,8.6],[10.4,8.4],[10.8,4.4],[14,.8],8).slice(1)];F(x,f,'#d98a52',1.15,.1)},
 stats(x){F(x,box(3,16,9,24.8),'pale');F(x,box(11,10,17,24.8),'straw');F(x,box(19,3,25,24.8),'green');free(x,cv([1,25.2],[9,25],[18,25.3],[27,25],8),1.6)},
 // books standing, the last one leaning
 library(x){F(x,box(2.4,4.4,8.2,25),'green');F(x,box(8.4,7.4,13.6,25),'straw');turn(x,-.24,()=>F(x,box(16.4,5.4,22,25.6),'plum'),16,26);for(const[a,b,y]of[[2.6,8.2,8.6],[2.6,8.2,20.8]])key(x,[[a,y],[b,y-.1]],1);key(x,[[8.6,11.4],[13.6,11.3]],1);free(x,cv([1,25.5],[9,25.3],[18,25.6],[27.2,25.3],8),1.6)},
 // an open book, a brush line on its right page
 journal(x){F(x,box(1.2,6.4,26.8,25.2),'green');const l=[...cv([14,7.6],[11,4.4],[6,4],[2.8,5.2],8),[2.9,22.4],...cv([2.9,22.4],[6,21.2],[11,21.4],[14,24],8)],r=l.map(([a,b])=>[28-a,b]);F(x,l,'cream',1.25);F(x,r,'cream',1.25);for(const y of[9.8,13.8])key(x,[[5.6,y],[11,y+.8]],1);brush(x,cv([17.2,15.4],[18.6,10.4],[20.6,17.4],[23,11.6],12),1.9)},
 // a calendar sheet with one day ringed
 cal(x){F(x,box(2.8,4.4,25,25.8),'cream');F(x,box(2.8,4.4,25,10.8),'green');for(const a of[8.4,19.4])free(x,[[a,1.4],[a+.1,4.6]],1.9),key(x,[[a,4.4],[a+.1,7]],2);for(const[a,b]of[[7.6,15.2],[13.8,15.2],[7.6,21],[13.8,21],[20,15.2]])flat(x,oval(a,b,1.25),'#4a4030');const p=Array.from({length:24},(_,i)=>{const t=-1.2+i/23*5.9;return[20+3.1*Math.cos(t),20.9+2.9*Math.sin(t)]});brush(x,p,1.7)},
 // a folder with a sheet looking out
 projects(x){F(x,[[2.2,4.6],[10.6,4.4],[13,7.4],[25.4,7.2],[25.6,24.4],[2.4,24.8]],'#cfae5c');turn(x,.05,()=>F(x,box(6,6,22.4,20),'cream',1.1));F(x,[[1.4,12.2],[26.6,11.8],[25.4,25],[2.6,25.2]],'straw')},
 // a spoken answer on paper
 ai(x){F(x,[[2.4,3],[25.4,2.6],[25.6,19.6],[13.6,19.8],[7.4,26],[7.8,20],[2.6,20.2]],'cream');brush(x,cv([10.4,8.4],[11.4,3.6],[18.6,4.8],[16.6,9.2],12).concat(cv([16.6,9.2],[15.8,10.8],[14,10.6],[14,13],6).slice(1)),2.3,HUE.green);fillc(x,oval(13.9,16.2,1.5),HUE.green,.1)},
 // a page with empty places to fill
 template(x){F(x,box(4,1.8,24,26.2),'cream');F(x,box(7.2,5.2,20.8,10),'straw',1.05);F(x,box(7.2,13,12.8,22.6),'pale',1.05);F(x,box(15.4,13,20.8,22.6),'pale',1.05)},
 // a paper label on a cord
 tag(x){x.save();x.translate(1.6,1);x.scale(.88,.88);turn(x,.62,()=>{free(x,cv([14,6.4],[11.6,1.4],[17.6,-1.4],[16.6,-4.4],10),1.6);F(x,[[10.4,2.4],[17.8,2.2],[21.8,7],[22,26.4],[6.4,26.6],[6.2,7.2]],'straw');F(x,oval(14.1,7.6,2),'cream',1.1);key(x,[[10,15.4],[18.4,15.3]],1.15);key(x,[[10,19.8],[15.6,19.7]],1.15)});x.restore()},
 // a woven waste basket with a crumpled sheet
 bin(x){F(x,[[8,9],[9.4,3.4],[13.4,4.6],[17.4,1.8],[20.4,5.6],[19.8,9.4]],'cream',1.2);key(x,[[13.4,4.6],[14.6,8]],.9);F(x,[[4.6,10.4],[23.6,10.2],[21,26],[7.2,26.2]],'pale');for(const[a,b]of[[9.6,10.8],[14.1,14.1],[18.6,17.5]])key(x,[[a,12.4],[b,25.8]],.95);key(x,[[6,18.2],[22.4,18]],1);F(x,box(3.2,8.2,25,12.2),'green')},
 // a picture in a frame: sun and hills
 pic(x){F(x,box(1.8,3.6,26.2,24.6),'straw');const i=box(5,6.8,23,21.4);F(x,i,'cream',0);F(x,oval(18.4,11,2.2),'#d9745d',0,.1);flat(x,[[5.1,21.3],[5.1,17.6],[10.6,11.4],[14.6,16.6],[17.4,14.4],[22.9,19],[22.9,21.3]],HUE.green);key(x,i,1.05,1)},
 // a brush with its stroke
 draw(x){brush(x,cv([2.6,24.4],[8,20.6],[13,27.4],[21,23.4],14),t=>3-t*1.7);turn(x,.68,()=>{F(x,box(12.2,-1.6,15.9,14.6),'straw',1.2);F(x,box(11.8,13.4,16.3,16.8),'green',1.1);F(x,[...cv([11.9,16.8],[11,20.4],[13.4,21.6],[14.1,24.4],8),...cv([14.1,24.4],[14.8,21.6],[17.2,20.4],[16.2,16.7],8).slice(1)],'#4a4030',.9,.1)},14,14)},
 table(x){F(x,box(2,4,26,24.4),'cream');F(x,box(2,4,26,10),'pale');key(x,[[2,17.2],[26,17]],1.1);for(const a of[10,18.2])key(x,[[a,4],[a+.1,24.2]],1.1)},
 // a hanging bell of sound: a microphone in the print's shapes
 audio(x){free(x,cv([6,12.6],[6,22.6],[22,22.6],[22.2,12.4],16),1.7);free(x,[[14,20],[14.1,25.6]],1.7);free(x,cv([8.6,25.8],[12,25.6],[16,25.8],[19.6,25.6],6),1.7);const p=oval(14,9.8,4.9,8.4,30);F(x,p,'plum',1.35);for(const y of[6.6,10,13.4])key(x,[[9.8,y],[18.2,y-.1]],.95)},
 // two lines done, one to go
 list(x){for(const[y,d]of[[5,1],[14,1],[23,0]]){F(x,box(2.4,y-3.2,8.8,y+3.2),d?'pale':'cream',1.15);if(d)brush(x,[...cv([3.8,y-.6],[4.6,y],[5.2,y+.8],[5.6,y+1.6],4),...cv([5.6,y+1.6],[6.6,y-1],[8.6,y-3.4],[10.6,y-4.6],7).slice(1)],1.9);free(x,cv([13,y],[17,y-.3],[21,y+.2],[25.6,y-.2],8),1.8)}},
 // two links of a chain
 link(x){const l=(a,h)=>{const o=oval(a,14,7.6,5,34),i=oval(a,14,4,1.9,26);x.beginPath();for(const q of[o,i]){q.forEach((p,k)=>x[k?'lineTo':'moveTo'](...p));x.closePath()}x.fillStyle=HUE[h];x.fill('evenodd');key(x,o,1.3,1);key(x,i,1.05,1)};turn(x,-.62,()=>{l(8.4,'pale');l(19.6,'straw');x.save();x.beginPath();x.rect(8,13.4,8.8,8);x.clip();l(8.4,'pale');x.restore()})}
 }})();

Object.assign(KI,KI2);
// everything else: the older icon, cut again with the same line and the same flat colours
const COL={cards:'pale',focus:'straw',stats:'green',library:'plum',journal:'pale',cal:'red',projects:'straw',habit:'pale',ai:'pale',template:'straw',tag:'red',bin:'pale',pic:'pale',draw:'straw',table:'straw',audio:'red',list:'pale',link:'pale',rule:'pale'};
const subs={};const pts=k=>subs[k]||(subs[k]=IC[k].map(d=>d.split(/(?=M)/).filter(Boolean).map(s=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',s);const L=p.getTotalLength(),n=Math.max(1,Math.round(L/.55)),r=Array.from({length:n+1},(_,i)=>{const q=p.getPointAtLength(L*i/n);return[q.x*28/24,q.y*28/24]});r.z=/z/i.test(s);return r})));
const auto=(x,k)=>{const[f,l]=pts(k);l.filter(p=>p.z).forEach(p=>flat(x,p,HUE.cream));f.forEach(p=>fillc(x,p,HUE[COL[k]||'pale'],.3));l.forEach(p=>key(x,p,1.4,p.z))};
const paint=(x,w,h,k)=>{x.save();x.scale(w/28,w/28);KI[k]?KI[k](x):auto(x,k);x.restore()};
const tick=(x,w)=>paint(x,w,w,'finished');
return{KI,paint,tick,oval}})();
const kico=(k,c='')=>`<i class="ki ${c}" data-i="${k}" aria-hidden="true"></i>`;
// one thing that can be pressed: its face lies on a yellow side, a press pushes it down onto the paper
function slab(e,s){const go=e.classList.contains('go');let f=e.querySelector(':scope>.face');if(!f){f=document.createElement('span');f.className='face';f.append(...e.childNodes);e.append(f);e.classList.add('slab')}
 for(const c of[...e.children,...f.children])if(c.classList.contains('ly'))c.replaceWith();const d=go?4:3.5;
 seed(s);layer(e,8,(x,w,h)=>{const o=[[2.4,h-12],[w-1.4,h-12.4],[w-.8,h+d-.8],[1.6,h+d]];x.save();if(go){x.shadowColor=T.sh;x.shadowBlur=5*DPR()/2;x.shadowOffsetX=1.4*DPR();x.shadowOffsetY=2.4*DPR();cut(x,o,1,.4);x.fillStyle='#8a744a';x.fill();x.shadowColor='transparent'}cut(x,o,1,.4);x.clip();x.fillStyle=T.dim?'#a08a4c':'#ecd38a';x.fillRect(-4,h-16,w+8,d+20);x.globalAlpha=T.dim?.25:.5;x.drawImage(PIC.straw,0,0,900,60,-2,h-3,w+4,d+3);x.restore();line(x,o,1,1,T.dim?'#c0ad7c':'#33291c')},0,'side'+go);
 seed(s);layer(f,8,go?green:(x,w,h)=>{const o=quad(w,h,1.6);x.save();cut(x,o,1,.5);x.clip();tex(x,T.card,w,h);x.restore();line(x,o,1,1.35)},0,'face'+go)}
