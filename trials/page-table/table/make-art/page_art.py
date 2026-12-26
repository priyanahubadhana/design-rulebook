# the open page: paper with its silk edge (the silk's colour comes from the page), and the rod
import sys; sys.path.insert(0,'one-hand')
from cut import *; from hand import hand
from assets import w
P=cv2.imread('n/page.png'); q=P.copy()
for _ in range(3): q=cv2.bilateralFilter(q,9,26,7)
f=q.astype('float32'); r=np.random.default_rng(5); H,W=f.shape[:2]
# brush: tone in flat strokes, a little uneven
def strokes(sx,sy,k): n=cv2.GaussianBlur(r.normal(size=(H,W)).astype('float32'),(0,0),sx,sigmaY=sy); return n/n.std()*k
f+=(strokes(26,1.6,1.1)+strokes(9,1.1,.8))[...,None]
q=hand(f.clip(0,255).astype('uint8'),.9,1.25)
X0,X1,Y0,G0,G1=238,2098,266,378,1376      # page left, right, under the rod, paper from, to
k=.75
def tall(wide):                                # wide: pixels of paper+silk in the sheet; returns the page, long
    a=q[Y0:G1-6,X0:X1].astype('float32'); 
    if wide<a.shape[1]:
        l=wide//2+60; R=a[:,-(wide-l+120):]; L=a[:,:l]; t=np.linspace(0,1,120)[None,:,None]; m=L[:,-120:]*(1-t)+R[:,:120]*t; a=np.concatenate([L[:,:-120],m,R[:,120:]],1)
    top=a[:G0-Y0+200]; body=a[G0-Y0+200:]; b=body[::-1]; return np.concatenate([top,body,b,body],0)
def silk(a,W2):
    h,w2=a.shape[:2]; edge=X0+110-X0; o=np.dstack([a,np.full((h,w2),255,'float32')]); lum=a@np.array([.114,.587,.299],'float32'); base=cv2.GaussianBlur(lum,(0,0),50)
    M=np.zeros((h,w2),'float32'); M[:, 10:102]=1; M[:, w2-102:w2-10]=1; M[:103]=1; M[:103,:10]=0; M[:103,w2-10:]=0; M=cv2.GaussianBlur(M,(0,0),1.1)
    d=np.where(lum>158,lum-158,(lum-158)*.8)/255*2.1; al=np.clip(np.abs(d),0,.85); c=np.where(d>0,250,14).astype('float32')
    for i in range(3): o[...,i]=a[...,i]*(1-M)+c*M
    o[...,3]=255*(1-M)+al*255*M; return o.clip(0,255).astype('uint8')
for n,W0,Wd,L in (('wide',1860,900,1340),('tall',1323,640,1500)):
    a=tall(W0); a=silk(a,W0); s=Wd*1.5/a.shape[1]; a=cv2.resize(a,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)[:int(L*1.5)]; print(a.shape); cv2.imwrite(f'n/page-{n}.png',a); w('page-'+n,a,82)
# rod, with its end knobs
y0,y1,x0,x1=160,276,112,2222; b=q[y0:y1,x0:x1]; g=P[y0:y1,x0:x1].max(2); m=((g>42)*255).astype('uint8'); m[:,126:-126]=0; m[8:106,118:-118]=255; m[107:]=0; m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,el(5)); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,el(4)); a=cv2.GaussianBlur(m,(0,0),1.2)
b=b.astype('float32'); y=(b.mean(2,keepdims=True)); b=(b-60)*.9+62
o=np.dstack([b.clip(0,255).astype('uint8'),a]); 
for n,W0 in (('wide',2110),('tall',2110-537)):
    c=o if W0==2110 else np.concatenate([o[:,:W0//2],o[:,-(W0-W0//2):]],1); s=.7258; w('rod-'+n,cv2.resize(c,None,fx=s,fy=s,interpolation=cv2.INTER_AREA),86); cv2.imwrite(f'n/rod-{n}.png',c)
a=cv2.imread('n/page-wide.png',-1); bg=np.array([138,85,53]); al=a[...,3:]/255.; cv2.imwrite('/tmp/draw/z.png',(a[...,:3]*al+bg*(1-al)).astype('uint8')[:900])
c=o; al=c[...,3:]/255.; cv2.imwrite('/tmp/draw/y.png',(c[...,:3]*al+90*(1-al)).astype('uint8'))
