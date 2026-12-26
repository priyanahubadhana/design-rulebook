"""One hand for all our drawings: the paper of the loved night valley.
hand(img)            matt, grainy, slightly uneven lines; img = BGR uint8
python hand.py in.png out.png [strength] [unit]     unit = size of the grain in px of this picture (1 for about 1500 px wide)
Measured on the valley: darkest ink 18 to 21 (never 0), grain 3 in the darks, 7 in the middle tones."""
import cv2,numpy as np,sys,os
H=os.path.dirname(os.path.abspath(__file__))
def tile(n=1024):
    f=H+'/grain.png'
    if os.path.exists(f):return (cv2.imread(f,0).astype(np.float32)-128)/32
    v=cv2.imread('/home/user/drawn/board/src/valley.png',0).astype(np.float32);P=0;k=0
    for y in range(20,300,64):                       # sky: only paper, no drawing
        for x in range(20,500,64):
            p=v[y:y+128,x:x+128];p=p-cv2.GaussianBlur(p,(0,0),14)
            if p.std()<9:P=P+np.abs(np.fft.fft2(p*np.outer(np.hanning(128),np.hanning(128))));k+=1
    A=cv2.resize(np.fft.fftshift(P/k).astype(np.float32),(n,n),interpolation=cv2.INTER_LINEAR)
    r=np.random.default_rng(7);t=np.fft.ifft2(np.fft.ifftshift(A)*np.exp(1j*np.angle(np.fft.fft2(r.normal(size=(n,n)))))).real
    t=(t-t.mean())/t.std();t=np.clip(t,-3.9,3.9);cv2.imwrite(f,(t*32+128).astype(np.uint8));print('tiles used',k);return t.astype(np.float32)
def cover(t,h,w,u=1.):
    if u!=1:t=cv2.resize(t,None,fx=u,fy=u,interpolation=cv2.INTER_CUBIC)
    return np.tile(t,(h//t.shape[0]+1,w//t.shape[1]+1))[:h,:w]
def soft(t,s):
    b=np.pad(t,64,mode='wrap');b=cv2.GaussianBlur(b,(0,0),s)[64:-64,64:-64];return b/b.std()
def hand(a,s=1.,u=1.,light=1.,lines=.8):
    t=tile();h,w=a.shape[:2];G=cover(t,h,w,u)
    # 1 lines a little uneven: each point moves up to about a pixel, slowly changing
    X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
    d1=cover(soft(t,3.2),h,w,u)*.55+cover(soft(np.roll(t,300,0),9),h,w,u)*.75;d2=cover(soft(t.T,3.2),h,w,u)*.55+cover(soft(np.roll(t.T,300,1),9),h,w,u)*.75
    a=cv2.remap(a,X+d1*u*lines,Y+d2*u*lines,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    f=a.astype(np.float32)/255;L=(f@np.float32([.114,.587,.299]))
    # 2 no lacquer: small bright shines on dark or coloured ground come down, black becomes indigo ink
    S=cv2.GaussianBlur(L,(0,0),14*u);sh=np.clip(L-S-.16,0,1)*np.clip(L-.72,0,1)*1.1*s;f*=(1-sh/np.maximum(L,.05))[...,None]
    f=np.float32([.112,.066,.052])*s+f*(1-np.float32([.112,.066,.052])*s)
    # 3 the light catches on the paper: strongest where lamp light fades out
    warm=np.clip((f[...,2]-f[...,0])*2.6-.12,0,1);warm=cv2.GaussianBlur(warm,(0,0),3*u);mid=np.clip(L*3.2,0,1)*np.clip((.86-L)*3,0,1)
    c=cover(soft(t,1.6),h,w,u*1.5)*.6+cover(soft(np.roll(t,111,1),5),h,w,u)*.5
    f*=(1+np.clip(c,-2,2)*warm*mid*.17*light)[...,None]
    # 4 the grain itself, as strong as in the valley
    L=f@np.float32([.114,.587,.299]);g=np.interp(L,[0,.08,.2,.4,.7,.9,1],[1.8,2.6,4.4,6.6,6.2,3.6,2.2]).astype(np.float32)/255
    f+=(G*g*s)[...,None]*np.float32([1.04,1,.96])
    return np.clip(f*255+.5,0,255).astype(np.uint8)
if __name__=='__main__':
    a=cv2.imread(sys.argv[1]);cv2.imwrite(sys.argv[2],hand(a,*[float(x) for x in sys.argv[3:]]))
