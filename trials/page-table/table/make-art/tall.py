# the upright table with the loved valley in its window, and its cloth in seven colours
import sys; sys.path.insert(0,'one-hand')
import cv2,numpy as np,json
from cut import soft_lines,el; from hand import hand
import cut
rng=np.random.default_rng(5)
cut.N1=cut.noise(2720,1530,3); cut.N2=cut.noise(2720,1530,9)
B=cv2.imread('n/tall.png'); H,W=B.shape[:2]
def table_mask(d):   # inside the silver lines
    m=np.zeros((H,W),'uint8')
    top=[(0,1410),(110,1340),(240,1290),(420,1245),(600,1215),(767,1207),(940,1215),(1110,1240),(1290,1285),(1420,1335),(1530,1400)]
    bot=[(1530,2440),(1400,2520),(1250,2580),(1100,2615),(950,2630),(800,2636),(640,2630),(480,2610),(330,2580),(180,2530),(80,2480),(0,2440)]
    cv2.fillPoly(m,[np.array(top+bot,'int32')],255); return cv2.erode(cv2.copyMakeBorder(m,d,d,d,d,cv2.BORDER_REPLICATE),el(d))[d:-d,d:-d]
def clean(a,m,k=6):  # thin light scratches go
    o=cv2.morphologyEx(a,cv2.MORPH_OPEN,el(k)); t=(a.astype('float32')-o).max(2); q=np.clip((t-7)/8,0,1)*(cv2.GaussianBlur(m,(0,0),6)/255.); q=cv2.GaussianBlur(cv2.dilate(q,el(2)),(0,0),1.5)[...,None]
    s=cv2.GaussianBlur(cv2.medianBlur(a,31),(0,0),3); n=rng.normal(0,2.2,a.shape[:2]).astype('float32'); n=cv2.GaussianBlur(n,(0,0),1.1)[...,None]*1.6
    return a*(1-q)+(s+n)*q
if __name__=='__main__':
    m=table_mask(8); lam=np.zeros((H,W),'uint8'); cv2.ellipse(lam,(1030,1560),(118,330),0,0,360,255,-1); m[lam>0]=0
    A=clean(B,m)
    win=np.zeros((H,W),'uint8'); cv2.ellipse(win,tuple(json.loads(sys.argv[1])[:2]) if len(sys.argv)>1 else (766,626),tuple(json.loads(sys.argv[1])[2:]) if len(sys.argv)>1 else (619,672),0,0,360,255,-1)
    edge=[(200,1230),(400,1172),(560,1155),(700,1148),(800,1147),(900,1150),(1000,1156),(1130,1172),(1300,1215)]
    cv2.fillPoly(win,[np.array(edge+[(1530,H),(0,H)],'int32')],0)
    x0,y0,x1,y1=925,930,1140,1360; d=B[y0:y1,x0:x1]; g=np.full((y1-y0,x1-x0),cv2.GC_BGD,'uint8')
    lamp=[(1012,960),(1020,944),(1042,944),(1050,962),(1080,975),(1078,1000),(1072,1030),(1095,1035),(1112,1028),(1112,1060),(1108,1085),(1122,1240),(1105,1270),(1108,1320),(1080,1342),(980,1342),(953,1318),(955,1275),(940,1245),(955,1080),(950,1035),(965,1030),(985,1045),(988,1000),(985,978)]
    q=np.zeros((H,W),'uint8'); cv2.fillPoly(q,[np.array(lamp,'int32')],255); q=q[y0:y1,x0:x1]; g[cv2.dilate(q,el(5))>0]=3; g[cv2.erode(q,el(9))>0]=1
    cv2.grabCut(d,g,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK); r=((g==1)|(g==3)).astype('uint8')*255; r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,el(3)); r=cv2.morphologyEx(r,cv2.MORPH_OPEN,el(1))
    fg=np.zeros((H,W),'uint8'); fg[y0:y1,x0:x1]=r; win[fg>0]=0
    V=cv2.imread('p/valley-full.png'); k=.86; v=cv2.resize(V,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); o=np.zeros_like(B); x=100; o[:, x:x+v.shape[1]]=v[:H][:, :W-x] if v.shape[0]>=H else np.vstack([v,np.zeros((H-v.shape[0],v.shape[1],3),'uint8')])[:, :W-x]
    a=o.astype('float32'); q=a.mean(2,keepdims=True); a=q+(a-q)*.86; a=a*.86+np.array([62,38,26])*.14
    a*=(.55+.45*np.clip(cv2.GaussianBlur(win,(0,0),24).astype('float32')/255*1.15,0,1))[...,None]
    M=(cv2.GaussianBlur(win,(0,0),1.1).astype('float32')/255)[...,None]
    b=soft_lines(A.astype('float32'),.4)
    # the lacquer as blue as in the wide painting
    t=np.zeros((H,W),'uint8'); cv2.fillPoly(t,[np.array([(0,1330),(200,1230),(400,1172),(560,1155),(767,1147),(1000,1156),(1130,1172),(1300,1215),(1530,1310),(1530,H),(0,H)],'int32')],255); t=(cv2.GaussianBlur(t,(0,0),3)/255.)[...,None]
    y=np.mgrid[0:H,0:W][0][...,None]; g=1+t*(np.clip((y-1250)/900,0,1)*.30+.04)*(1-np.clip((b.max(2,keepdims=True)-78)/50,0,1)); warm=np.clip((b[...,2:]-b[...,:1])/40,0,1); b=b*(1+(g-1)*(1-.6*warm))*(1+t*(1-warm)*((np.array([1.14,1.0,.95])-1)*(1-np.clip((b.max(2,keepdims=True)-95)/50,0,1))))
    b=b*(1-M)+a*M
    np.save('n/tall.npy',b.astype('float32')); h=hand(b.clip(0,255).astype('uint8'),1.,1.3); cv2.imwrite('n/tall-land.png',h); cv2.imwrite('/tmp/draw/s.png',cv2.resize(h,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)); cv2.imwrite('/tmp/draw/z.png',np.hstack([h[0:1000:2,::2],h[900:1400,765:1530]]))
