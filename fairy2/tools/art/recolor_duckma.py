import cv2,numpy as np
from scipy import ndimage as nd
r=cv2.imread('/tmp/t/new5/b_duckma.webp',-1);b=r[...,:3].astype(np.float32);a=r[...,3];H,W=a.shape
hsv=cv2.cvtColor(r[...,:3],cv2.COLOR_BGR2HSV);h,s,v=[hsv[...,i].astype(int) for i in range(3)]
# 外圈白邊：從透明處沿著白色往內淹
wh=(a<250)|((s<22)&(v>225));l,n=nd.label(wh);e=np.unique(l[a<10]);brd=np.isin(l,e[e>0])
Y,X=np.mgrid[:H,:W]
white=(s<75)&(v>120)&~brd
hatfl=((X-352/680*W*1.0)**2<0)  # 佔位
fl=np.zeros_like(white)
for cx,cy,rd in ((686,247,62),(640,312,54)):   # 帽子上的花（原圖座標 1254）→ 裁切後座標
    k=680/1236;fl|=((X-(cx-12)*k)**2+(Y-(cy-52)*k)**2)<(rd*k)**2
big=(X>.34*W)&white&~fl
big=nd.binary_opening(big,iterations=1)
m=cv2.GaussianBlur(big.astype(np.float32),(0,0),.9)[...,None]
brown=np.array([88,142,196],np.float32)/255   # BGR
nb=np.clip(b*brown*1.02,0,255)
out=b*(1-m)+nb*m
yel=(h>=21)&(h<=33)&(s>60)&(v>150)&(Y>.6*H)&(X<.66*W)
lab,n=nd.label(nd.binary_dilation(yel,iterations=2))
two=(X>.225*W)&(X<.435*W)
my=cv2.GaussianBlur((yel).astype(np.float32),(0,0),.9)[...,None]
g=(b.max(2,keepdims=True))
br=np.clip(g*np.array([92,146,200],np.float32)/255*1.0,0,255);wt=np.clip(g*np.array([238,246,252],np.float32)/255,0,255)
t=np.where(two[...,None],wt,br);out=out*(1-my)+t*my
r[...,:3]=out.astype(np.uint8);cv2.imwrite('/tmp/t/dm.webp',r,[cv2.IMWRITE_WEBP_QUALITY,90])
bg=np.full((H,W,3),(120,170,110),np.float32);A=a[...,None]/255.;cv2.imwrite('/tmp/t/dm.png',np.hstack([bg*(1-A)+r[...,:3]*A,bg*(1-A)+b*A]))
