# writes everything the page needs into trials/page-table/table
import cv2,numpy as np,json,os,sys
from PIL import Image
O='/home/user/sorter/trials/page-table/table/'; os.makedirs(O,exist_ok=True)
def w(name,a,q=86,scale=1):
    if isinstance(a,str): a=cv2.imread(a,-1)
    if scale!=1: a=cv2.resize(a,None,fx=scale,fy=scale,interpolation=cv2.INTER_AREA)
    im=Image.fromarray(cv2.cvtColor(a,cv2.COLOR_BGRA2RGBA if a.shape[2]==4 else cv2.COLOR_BGR2RGB)); im.save(O+name+'.webp',quality=q,method=5,alpha_quality=90); print(name,im.size,os.path.getsize(O+name+'.webp')//1024,'KB')
S=['notes','books','nature','science','ideas','history','doubts']
if __name__=='__main__':
    w('wide','n/land2.png',84); w('side-l','n/side-l.png',74); w('side-r','n/side-r.png',74); w('cord','n/cord.png'); w('tall','n/tall-land.png',84)
    for s in S:
        w('st-'+s,f'n/st-{s}.png'); w('cl-wide-'+s,f'n/cl-{s}.png',80); w('cl-tall-'+s,f'n/clt-{s}.png',80)
        for j in range(5):
            f=f'n/sm-{s}-{j}.png'
            w(f'sm-{s}-{j}',f if os.path.exists(f) else f'n/sm-nature-{j}.png',84)
    # light on the table: warm, rough, streaked like the lacquer
    H,W=360,560; y,x=np.mgrid[0:H,0:W].astype('float32'); d=np.hypot((x-W/2)/(W/2),(y-H/2)/(H/2)); r=np.random.default_rng(3)
    n=cv2.GaussianBlur(r.normal(size=(H,W)).astype('float32'),(0,0),18,sigmaY=2.2); n/=n.std(); m=cv2.GaussianBlur(r.normal(size=(H,W)).astype('float32'),(0,0),40,sigmaY=14); m/=m.std()
    a=np.clip(1-d,0,1)**1.25*(.62+.13*n+.12*m).clip(.1,1)*.62; a*=1+.10*r.normal(size=(H,W)); g=np.zeros((H,W,4),'uint8'); g[...,:3]=(118,178,232); g[...,3]=(a.clip(0,1)*255*.62); w('glow',g,80)
    J={'stand':json.load(open('n/stand.json')),'small':json.load(open('n/small.json')),'cord':json.load(open('n/cord.json'))['cord']}
    open('/home/user/sorter/trials/page-table/t-art.js','w').write('// Where each cut-out lay in the wide painting, 2336 x 1752: [x, y, width, height]. Written by table/make-art.\nconst ART = '+json.dumps(J)+';\n')
    # a piece of the cord, for tying
    c=cv2.imread('n/cord.png',-1); cv2.imwrite('/tmp/draw/z.png',cv2.resize(c[:80,150:420],None,fx=4,fy=4))
    r=c[8:44,172:398].copy()[::-1]; k=r[...,3]>0; b=r[...,:3].astype('float32').max(2); r[...,3]=np.where(b<70,0,r[...,3]); w('rope',r,90)
    p=cv2.imread('one-hand/grain.png'); p=p.astype('float32')-128; q=np.array([207,229,239],'float32')+p*.3; w('paper',q.clip(0,255).astype('uint8'),70,.5)
