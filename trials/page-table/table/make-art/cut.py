import numpy as np, cv2
E=cv2.imread('n/empty.png').astype('float32')
rng=np.random.default_rng(5)
def noise(h,w,s):
    a=rng.normal(0,1,(int(h/s)+3,int(w/s)+3)).astype('float32'); a=cv2.resize(a,(w,h),interpolation=cv2.INTER_CUBIC); return a/a.std()
N1=noise(1752,2336,3); N2=noise(1752,2336,9); N3=noise(1752,2336,40)
el=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
def soft_lines(i,k=.62,r=4):
    "thin dark pen lines become a darker tone of what lies beside them"
    c=cv2.morphologyEx(i,cv2.MORPH_CLOSE,el(r)); g=cv2.cvtColor(i.astype('uint8'),cv2.COLOR_BGR2GRAY).astype('float32'); gc=cv2.morphologyEx(g,cv2.MORPH_CLOSE,el(r))
    bh=np.clip((gc-g-10)/26,0,1)*np.clip((95-g)/40,0,1); bh=cv2.GaussianBlur(bh,(0,0),.8); dry=np.clip(.8+.28*N1[:i.shape[0],:i.shape[1]],.25,1.2)
    a=(bh*k*dry)[...,None]; return i*(1-a)+c*.86*a
def mask(S,poly,base=E,th=13,inner=4,op=3):
    m=np.zeros(S.shape[:2],'uint8'); cv2.fillPoly(m,[np.array(poly,'int32')],255)
    d=np.abs(S-base).max(2); d=cv2.GaussianBlur(d,(0,0),1.2); r=((d>th)&(m>0)).astype('uint8')*255
    r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,el(7)); r=cv2.morphologyEx(r,cv2.MORPH_OPEN,el(op))
    cs,_=cv2.findContours(r,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); c=max(cs,key=cv2.contourArea); f=np.zeros_like(r); cv2.drawContours(f,[c],-1,255,-1); f=cv2.morphologyEx(f,cv2.MORPH_OPEN,el(op+6))
    dist=cv2.distanceTransform(f,cv2.DIST_L2,5); h,w=f.shape
    return (f>0)*np.clip(dist-inner+.55*N1[:h,:w]+.5*N2[:h,:w],0,1.4)/1.4
def crop(S,a,pad=6):
    y,x=np.nonzero(a>.02); x0,x1,y0,y1=x.min()-pad,x.max()+pad,y.min()-pad,y.max()+pad; x0=max(x0,0);y0=max(y0,0)
    o=np.dstack([S[y0:y1,x0:x1].clip(0,255),a[y0:y1,x0:x1]*255]).astype('uint8'); return o,(int(x0),int(y0))
