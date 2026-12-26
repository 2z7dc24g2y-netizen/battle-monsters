# 笑臉貓：尾巴末端的灰白格子抹平，改成真的慢慢變透明。python3 fix_cheshire.py 原圖 輸出.png（再交給 cut.py）
import sys,cv2,numpy as np
from cut import cut
r,_=cut(sys.argv[1]);b=cv2.imread(sys.argv[1])[...,:3];H,W=b.shape[:2];y,x=np.mgrid[:H,:W].astype(np.float32)
cx,cy=1080,510;R=np.hypot(x-cx,y-cy);A=np.degrees(np.arctan2(x-cx,cy-y))
z=(R<205)&(A>-25)&(A<140)&(y<570)
f=b.astype(np.float32);mx=f.max(2);mn=f.min(2)
# 尾巴裡面：外框黑線內側、內框黑線外側
inn=z&(R>62)&(R<137)
m=inn.astype(np.float32);B=cv2.blur(f*m[...,None],(27,27))/np.maximum(cv2.blur(m,(27,27)),1e-3)[...,None]
w=np.clip((A+24)/12,0,1)*inn;w=cv2.GaussianBlur(w.astype(np.float32),(0,0),2)[...,None]
c=r[...,:3].astype(np.float32);al=r[...,3].astype(np.float32)/255
ring=z&(A>15)&(R<=165)&(R>40);al=np.where(ring,1,al)
c=np.where(inn[...,None],f*(1-w)+B*w,np.where((ring)[...,None],f,c))
fade=np.where(z&(A>0),np.clip(1-(A-8)/68,0,1)**1.1,1)
al=al*fade
al[(x>1040)&(y>505)&(y<575)&(x>1120)&(R>50)&(A>87)]=0
cv2.imwrite(sys.argv[2],np.dstack([c,al*255]).clip(0,255).astype(np.uint8))
