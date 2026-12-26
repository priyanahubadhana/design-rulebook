# the wide empty table with the loved valley and its mountain keep in the window
import sys; sys.path.insert(0,'one-hand')
from cut import *; from hand import hand
B=cv2.imread('n/empty.png'); H,W=B.shape[:2]
win=np.zeros((H,W),'uint8'); cv2.ellipse(win,(1171,522),(700,662),0,0,360,255,-1)
edge=[(400,925),(530,878),(660,850),(780,834),(900,824),(1040,816),(1180,813),(1320,813),(1440,818),(1560,830),(1680,846),(1780,862),(1950,910)]
cv2.fillPoly(win,[np.array(edge+[(1950,H),(400,H)],'int32')],0)
x0,y0,x1,y1=1300,630,1520,960; d=B[y0:y1,x0:x1]; g=np.full((y1-y0,x1-x0),cv2.GC_BGD,'uint8')
lamp=[(1385,665),(1395,655),(1420,655),(1430,672),(1430,686),(1443,690),(1443,706),(1440,714),(1462,722),(1470,730),(1470,745),(1482,850),(1478,880),(1465,935),(1348,935),(1336,870),(1346,745),(1343,730),(1352,718),(1374,714),(1372,700),(1372,690),(1385,686)]
m=np.zeros((H,W),'uint8'); cv2.fillPoly(m,[np.array(lamp,'int32')],255); m=m[y0:y1,x0:x1]; g[cv2.dilate(m,el(5))>0]=3; g[cv2.erode(m,el(5))>0]=1
cv2.grabCut(d,g,None,np.zeros((1,65)),np.zeros((1,65)),5,cv2.GC_INIT_WITH_MASK); r=((g==1)|(g==3)).astype('uint8')*255; r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,el(3)); r=cv2.morphologyEx(r,cv2.MORPH_OPEN,el(1))
fg=np.zeros((H,W),'uint8'); fg[y0:y1,x0:x1]=r; win[fg>0]=0
V=cv2.imread('p/valley-full.png'); k=.94; v=cv2.resize(V,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); o=np.zeros_like(B); oy=int(100*k); x=1171-v.shape[1]//2; o[:, x:x+v.shape[1]]=v[oy:oy+H]
a=o.astype('float32'); q=a.mean(2,keepdims=True); a=q+(a-q)*.86; a=a*.86+np.array([62,38,26])*.14
a*=(.55+.45*np.clip(cv2.GaussianBlur(win,(0,0),26).astype('float32')/255*1.15,0,1))[...,None]
M=(cv2.GaussianBlur(win,(0,0),1.1).astype('float32')/255)[...,None]
b=soft_lines(B.astype('float32'),.4)*(1-M)+a*M
np.save('n/land.npy',b.astype('float32')); h=hand(b.clip(0,255).astype('uint8'),1.,1.3); cv2.imwrite('n/land.png',h); cv2.imwrite('/tmp/draw/s.png',cv2.resize(h,(1500,1125),interpolation=cv2.INTER_AREA)); cv2.imwrite('/tmp/draw/z.png',h[560:1160,900:1800])
