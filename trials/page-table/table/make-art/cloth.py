# the silk cloth, cut out, in the seven colours; and the cord
import sys; sys.path.insert(0,'one-hand')
from stand import *; from hand import hand
C=cv2.imread('n/cloth.png').astype('float32'); S=cv2.imread('n/stand.png').astype('float32')
g=C[...,1]-C[...,0]*.6-C[...,2]*.4; r=(g>7).astype('uint8')*255; r[:985]=0
z=np.zeros_like(r); cv2.fillPoly(z,[np.array([(560,980),(1760,980),(1800,1090),(2150,1500),(2150,1570),(200,1570),(200,1500),(560,1090)],'int32')],255); r&=z
r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,el(9)); r=cv2.morphologyEx(r,cv2.MORPH_OPEN,el(1)); cs,_=cv2.findContours(r,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea); f=np.zeros_like(r); cv2.drawContours(f,[c],-1,255,-1)
fo=cv2.morphologyEx(f,cv2.MORPH_OPEN,el(16)); fo[1440:]|=f[1440:]&cv2.dilate(fo,el(12))[1440:]; f=fo; f=cv2.erode(f,el(1)); a=cv2.GaussianBlur(f,(0,0),.9).astype('float32')/255
S2=soft_lines(C); y,x=np.nonzero(a>.05); x0,x1,y0,y1=x.min()-40,x.max()+40,y.min()-10,y.max()+46; print(x0,y0,x1,y1)
# its shadow on the lacquer goes with it
sh=np.roll(cv2.GaussianBlur(f,(0,0),14).astype('float32')/255,(16,0),(0,1))*.62; sh=np.maximum(sh,np.roll(cv2.GaussianBlur(f,(0,0),4).astype('float32')/255,(6,0),(0,1))*.7)
Al=a+(1-a)*sh; col=(S2*a[...,None]+np.array([22,12,10])*((1-a)*sh)[...,None])/np.maximum(Al,.01)[...,None]
T={'nature':None,'notes':(14,.1,1.7),'books':(174,.58,.95),'science':(110,.72,.86),'ideas':(11,.95,1.12),'history':(80,.62,1.1),'doubts':(130,.5,.92)}
json.dump({'cloth':[int(x0),int(y0),int(x1-x0),int(y1-y0)]},open('n/cloth.json','w'))
rows=[]
for n,t in T.items():
    b=col[y0:y1,x0:x1].clip(0,255).astype('uint8'); A=Al[y0:y1,x0:x1]; aa=a[y0:y1,x0:x1][...,None]
    if t:
        L=cv2.cvtColor(b,cv2.COLOR_BGR2GRAY).astype('float32')*t[2]; h=np.full_like(b,0); h[...,0]=t[0]; h[...,1]=int(255*t[1]*.62); h[...,2]=255; tint=cv2.cvtColor(h,cv2.COLOR_HSV2BGR).astype('float32'); tint/=tint@np.array([.114,.587,.299],'float32')[...,None] if False else (tint@np.array([.114,.587,.299],'float32'))[...,None]
        k=b.astype('float32'); chroma=(k[...,2]-k[...,0])[...,None]   # the lamp's warmth stays in it
        q=L[...,None]*tint+chroma*np.array([-.25,.02,.3]); b=(q*aa+k*(1-aa)).clip(0,255).astype('uint8')
    b=hand(b,.55,1.3); o=np.dstack([b,(A*255).clip(0,255).astype('uint8')]); cv2.imwrite(f'n/cl-{n}.png',o); al=(A*(A>.02))[...,None]; rows.append(cv2.resize((b*al+np.array([60,52,45])*(1-al)).astype('uint8'),None,fx=.45,fy=.45,interpolation=cv2.INTER_AREA))
rows.append(rows[0]*0); cv2.imwrite('/tmp/draw/s.png',np.vstack([np.hstack(rows[i:i+2]) for i in (0,2,4,6)]))
# the cord: what is warm and light on the lacquer
E2=E; R=S[...,2]; q=np.clip((R-52)/40,0,1)*(S[...,2]>S[...,0]-4); q[:1545]=0; q[1700:]=0; q[:,:445]=0; q[:,1800:]=0
n_,lab,st,_=cv2.connectedComponentsWithStats((q>.3).astype('uint8')); keep=np.isin(lab,[j for j in range(1,n_) if st[j,4]>400]); q*=cv2.dilate(keep.astype('uint8'),el(2)); q=cv2.GaussianBlur(q.astype('float32'),(0,0),.7)
s2=np.roll(cv2.GaussianBlur(q,(0,0),5),(8,5),(0,1))*.75; Al=q+(1-q)*s2; col=(soft_lines(S,.4)*q[...,None]+np.array([18,10,8])*((1-q)*s2)[...,None])/np.maximum(Al,.01)[...,None]
o,p=crop(col,Al,4); cv2.imwrite('n/cord.png',o); print(p,o.shape); json.dump({'cord':[*p,o.shape[1],o.shape[0]]},open('n/cord.json','w'))
al=o[...,3:]/255.; cv2.imwrite('/tmp/draw/z.png',(o[...,:3]*al+np.array([60,52,45])*(1-al)).astype('uint8'))
