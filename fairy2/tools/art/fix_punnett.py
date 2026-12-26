# 遺傳棋盤格黑板：四格補成 AA／Aa／Aa／aa（藍＝A，粉＝a）。python3 fix_punnett.py 原圖 輸出.png
import sys,cv2,numpy as np
im=cv2.imread(sys.argv[1],-1);o=im.copy();k=im.shape[1]/1932;R=int(46*k);Y,X=np.mgrid[-R:R+1,-R:R+1];m=np.clip((R-np.hypot(X,Y))/(5*k),0,1)[...,None]
P=lambda x,y:(int(x*k),int(y*k));g=lambda a,x,y:a[y-R:y+R+1,x-R:x+R+1]
B=g(o,*P(1119,650)).astype(float);K=g(o,*P(1101,882)).astype(float)
for s,x,y in((B,916,757),(K,1192,704),(B,836,952),(K,960,1026)):
    q=g(im,*P(x,y));q[:]=q*(1-m)+s*m
cv2.imwrite(sys.argv[2],im)
