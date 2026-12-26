# the small pictures of the pages: lifted from their paper, five in a row for each subject
from assets import *
import sys
def lift(f):
    s=cv2.imread(f).astype('float32'); out=[]
    for cy in (358,880,1412):
        for cx in (377,905,1432,1960):
            c=s[cy-240:cy+240,max(cx-250,0):cx+250][:, :500]; h=c.shape[0]
            bd=np.concatenate([c[:10].reshape(-1,3),c[-10:].reshape(-1,3),c[:,:10].reshape(-1,3),c[:,-10:].reshape(-1,3)]); pap=np.median(bd,0)
            q=np.clip(c/pap/.97,0,1); g=1-q.min(2); m=np.clip(g/.09,0,1)[...,None]; q=1-(1-q)*m      # only the paint stays, the paper goes
            e=np.zeros(q.shape[:2],'float32'); e[14:-14,14:-14]=1; q=1-(1-q)*cv2.GaussianBlur(e,(0,0),6)[...,None]; out.append((cv2.resize(q,(500,480))*255).clip(0,255).astype('uint8'))
    return out
V=[]
for n in (1,2,3):
    if os.path.exists(f'n/vig-{n}.png'): V+=lift(f'n/vig-{n}.png')
for i,s in enumerate(S):
    r=V[i*5:i*5+5]
    if len(r)==5: w('v-'+s,np.hstack(r),80)
