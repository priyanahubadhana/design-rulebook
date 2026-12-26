import sys,glob; sys.path.insert(0,'one-hand')
from tall import *

T={'nature':(60,.60,.44),'notes':(14,.1,.72),'books':(174,.62,.43),'science':(110,.80,.45),'ideas':(11,.95,.54),'history':(80,.70,.52),'doubts':(130,.60,.43)}
D='/tmp/claude-tool-results/cd0a5ed2-d3ad-59d0-8519-3c585c7dc49f/*'
im=[cv2.imread(glob.glob(D+i+'.jpg')[0]) for i in ('8e7a94ec','f509d6cd','139bac9e','2be81b67')]
C=cv2.imread('n/tall.png'); C[1370:1930,160:]=im[2][:560,:1370]; C[1780:2340,160:]=im[3][:560,:1370]; C[1370:1930,:1300]=im[0][:560,:1300]; C[1780:2340,:1300]=im[1][:560,:1300]
z=np.zeros((H,W),'uint8'); cv2.fillPoly(z,[np.array([(318,1398),(1204,1396),(1530,2140),(1530,2230),(40,2230),(40,2140)],'int32')],255)
g=C.astype('float32'); r=((g.min(2)>62)&(g[...,2]-g[...,0]<120)&(z>0)).astype('uint8')*255
r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,el(6)); r=cv2.morphologyEx(r,cv2.MORPH_OPEN,el(16)); cs,_=cv2.findContours(r,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea); f=np.zeros_like(r); cv2.drawContours(f,[c],-1,255,-1)
S2=clean(C,cv2.erode(f,el(10)),5); S2=S2.clip(0,255).astype('uint8')
# deeper folds, as the wide cloth has them: the slow light and shade is made stronger
L=cv2.cvtColor(S2,cv2.COLOR_BGR2GRAY).astype('float32'); fm=f/255.; lo=cv2.GaussianBlur(L*fm,(0,0),7)/np.maximum(cv2.GaussianBlur(fm,(0,0),7),.2); wide=cv2.GaussianBlur(L*fm,(0,0),110)/np.maximum(cv2.GaussianBlur(fm,(0,0),110),.05)
S2=S2*np.clip(1+1.9*(lo-wide)/np.maximum(wide,30),.35,1.9)[...,None]
f=cv2.erode(f,el(2)); f&=np.roll(f,7,0); a=cv2.GaussianBlur(f,(0,0),.9).astype('float32')/255
sh=np.roll(cv2.GaussianBlur(f,(0,0),16).astype('float32')/255,(18,0),(0,1))*.62; sh=np.maximum(sh,np.roll(cv2.GaussianBlur(f,(0,0),5).astype('float32')/255,(7,0),(0,1))*.7)
Al=a+(1-a)*sh; col=(S2*a[...,None]+np.array([22,12,10])*((1-a)*sh)[...,None])/np.maximum(Al,.01)[...,None]
# a little narrower, so that both hems are seen on a phone
q=.885; Mx=np.float32([[q,0,767*(1-q)],[0,1,0]]); col=cv2.warpAffine(col.astype('float32'),Mx,(W,H),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE); Al=cv2.warpAffine(Al.astype('float32'),Mx,(W,H)); a=cv2.warpAffine(a,Mx,(W,H))
y,x=np.nonzero(a>.05); x0,x1,y0,y1=x.min()-40,x.max()+40,y.min()-10,y.max()+50; x0=max(0,x0); x1=min(W,x1); print(x0,y0,x1,y1,x1-x0,y1-y0)
json.dump({'cloth':[int(x0),int(y0),int(x1-x0),int(y1-y0)]},open('n/cloth-tall.json','w')); rows=[]; bg=cv2.imread('n/tall-land.png')
for n,t in T.items():
    b=col[y0:y1,x0:x1].clip(0,255); A=Al[y0:y1,x0:x1]; aa=a[y0:y1,x0:x1][...,None]
    L=(b@np.array([.114,.587,.299],'float32')).astype('float32')*t[2]; h=np.zeros((*L.shape,3),'uint8'); h[...,0]=t[0]; h[...,1]=int(255*t[1]*.62); h[...,2]=255; tint=cv2.cvtColor(h,cv2.COLOR_HSV2BGR).astype('float32'); tint/=(tint@np.array([.114,.587,.299],'float32'))[...,None]
    ch=(b[...,2]-b[...,0]-16)[...,None]; p=L[...,None]*tint+ch*np.array([-.3,.05,.4]); b=(p*aa+b*(1-aa)).clip(0,255).astype('uint8'); b=hand(b,.55,1.3,.3)
    cv2.imwrite(f'n/clt-{n}.png',np.dstack([b,(A*255).clip(0,255).astype('uint8')])); v=bg.copy(); al=A[...,None]; v[y0:y1,x0:x1]=b*al+v[y0:y1,x0:x1]*(1-al); rows.append(cv2.resize(v[1100:2500,130:1400],None,fx=.36,fy=.36,interpolation=cv2.INTER_AREA))
rows.append(rows[0]*0); cv2.imwrite('/tmp/draw/s.png',np.vstack([np.hstack(rows[:4]),np.hstack(rows[4:])]))
