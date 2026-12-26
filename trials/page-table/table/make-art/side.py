# what lies left and right of the wide painting, for very wide windows: the wall goes on, the round table closes
import sys; sys.path.insert(0,'one-hand')
import cv2,numpy as np; from hand import hand
A=cv2.imread('n/land.png'); cv2.imwrite('n/land2.png',A); H,W0=A.shape[:2]; W=760; rng=np.random.default_rng(4)
def bez(p0,p1,p2,p3,n=160): t=np.linspace(0,1,n)[:,None]; return (1-t)**3*np.array(p0)+3*t*(1-t)**2*np.array(p1)+3*t*t*(1-t)*np.array(p2)+t**3*np.array(p3)
def side(a,name,edge):   # a: seen so that the painting's edge is at the left, going outward to the right
    o=a[:, :W].copy()
    D=np.arange(W); D=255-np.abs(D%510-255); o[:955]=a[:955][:,D]                 # the wall: its lattice again and again, without the window
    P=a[1200:1500,:W]; ys=np.abs((np.arange(955,H)-1200)); ys=np.where(ys%600<300,ys%600,599-ys%600); o[955:]=P[ys]; o=o.astype('float32')      # clean lacquer without its lines
    top,l1,l2,b1,b2,bot=edge; d=520.
    far=[bez((0,top),(330,top+185),(330,bot-215),(0,bot)),]
    E=lambda t,b,k:bez((0,t),(330*k,t+185*k),(330*k,b-215*k),(0,b))
    out=E(top,bot,1.); m=np.zeros((H,W),'uint8'); cv2.fillPoly(m,[np.round(np.vstack([out,[(-5,bot),(-5,top)]])).astype('int32')],255)
    yy=np.mgrid[0:H,0:W][0].astype('float32'); g=np.clip((yy-1035)/330,0,1)[...,None]; col=np.array(a[962:1000,2:40].mean((0,1)))*(1-g)+np.array([26,19,16.])*g
    n=cv2.GaussianBlur(rng.normal(size=(H,W)).astype('float32'),(0,0),16,sigmaY=6); n/=n.std(); col=col*(1+.045*n[...,None])
    wall=np.zeros((H,W),'float32'); wall[:955]=1; wall=cv2.GaussianBlur(wall,(0,0),2)[...,None]
    # the mirrored rim must not show in the wall
    s=a[850:955,:3].mean() if 0 else 0
    q=(cv2.GaussianBlur(m,(0,0),1.2)/255.)[...,None]
    x=o*wall+col*(1-wall); r=x*(1-q)+o*q
    sh=np.clip(cv2.GaussianBlur(m,(0,0),34)/255.,0,1)[...,None]*(1-q); r*=1-.55*sh*(yy[...,None]>955)
    def line(p,w,c,al):
        k=np.zeros((H,W),'uint8'); cv2.polylines(k,[np.round(p*8).astype('int32')],False,255,w,cv2.LINE_AA,3); j=cv2.GaussianBlur(rng.normal(size=(H,W)).astype('float32'),(0,0),3); j/=j.std(); return (cv2.GaussianBlur(k,(0,0),.8)/255.*np.clip(al*(1+.22*j),0,1))[...,None],np.array(c,'float32')
    for p,w,c,al in ((out,9,(16,12,12),.95),(E(l1,b1 if b1>b2 else b2,.90),4,(132,118,104),.8),(E(l2,min(b1,b2),.85),4,(132,118,104),.8)):
        k,c=line(p,w,c,al); r=r*(1-k)+c*k
    fade=1-np.clip((np.mgrid[0:H,0:W][1]-240)/520,0,1)[...,None]*.5; r=r*fade
    r=r.clip(0,255).astype('uint8'); r[:,:]=hand(r,.3,1.3); return r
L=side(A,'l',[1052,1099,1118,1567,1598,1672]); R=side(A[:,:-9][:,::-1],'r',[1041,1078,1100,1611,1638,1696])
cv2.imwrite('n/side-l.png',L[:,::-1]); cv2.imwrite('n/side-r.png',R)
t=np.hstack([L[:,::-1],A[:,:-9],R]); cv2.imwrite('/tmp/draw/z.png',cv2.resize(t[700:],None,fx=.5,fy=.5))
