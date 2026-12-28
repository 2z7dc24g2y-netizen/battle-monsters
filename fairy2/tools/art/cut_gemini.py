import sys,cv2,numpy as np
from scipy import ndimage as nd
sys.path.insert(0,'/home/claude/battle-monsters/fairy2/tools/art')
from cut import flood
U='/mnt/user-data/uploads/'
# 用法：python3 cut_gemini.py 輸出資料夾 檔名前八碼=代號[@洞的最小面積] …（要挖鏤空才寫 @；代號加 + 只留最大一塊，加 - 白邊細）　長邊存 960
OUT,L=sys.argv[1],sys.argv[2:]
for a in L:
    f,c=a.split('=');c,_,ha=c.partition('@');ha=int(ha or 0);im=cv2.imread(U+f+'-image.png',cv2.IMREAD_UNCHANGED);A0=im[...,3:].astype(np.float32)/255;b=(im[...,:3]*A0+255*(1-A0)).astype(np.uint8)
    k=1400/max(b.shape[:2]);b=cv2.resize(b,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
    mx=b.max(2).astype(int);mn=b.min(2).astype(int);ok=(mx-mn<12)&(mn>168);bg,l,n=flood(ok)
    near=(mx-mn<7)&(mn>246);l2,n2=nd.label(near&~bg);ho=[]
    if ha:
        for i,s in enumerate(nd.find_objects(l2),1):
            m=l2[s]==i;A=int(m.sum())
            if A>ha:
                ho.append((A,s[1].start,s[0].start));bg[s]|=m
        # 洞裡的淡灰陰影一起清掉
        g=ok&~bg;lb,_=nd.label(g|(bg&near));t=np.unique(lb[bg&near&~flood(ok)[0]]);bg|=np.isin(lb,t[t>0])&g
    fg=nd.binary_opening(~bg,iterations=1);l,n=nd.label(fg);sz=nd.sum(fg,l,range(1,n+1));fg=np.isin(l,1+np.where(sz>300)[0])
    if '+' in c:fg=l==1+int(np.argmax(sz))   # 代號後面加 +：只留最大的一塊；加 -：白邊細一點
    R0=4 if '-' in c else 9;c=c.strip('+-')
    R=R0;d=nd.distance_transform_edt(~fg);out=np.clip(R+.5-d,0,1)
    f_=cv2.GaussianBlur(nd.binary_erosion(fg,iterations=1).astype(np.float32),(0,0),.7)[...,None]
    r=np.dstack([(b*f_+255*(1-f_)),out*255]).astype(np.float32)
    ys,xs=np.where(out>.05);r=r[ys.min():ys.max()+1,xs.min():xs.max()+1]
    s=min(1,960/max(r.shape[:2]));A=r[...,3:]/255;P=cv2.resize(np.dstack([r[...,:3]*A,r[...,3:]]),None,fx=s,fy=s,interpolation=cv2.INTER_AREA);A=P[...,3:]/255
    q=np.dstack([np.clip(P[...,:3]/np.maximum(A,.004),0,255),P[...,3:]]).astype(np.uint8)
    cv2.imwrite(f'{OUT}/{c}.webp',q,[cv2.IMWRITE_WEBP_QUALITY,88]);print(c,q.shape[:2],'原圖佔高',round((ys.max()-ys.min())/b.shape[0],2),ho[:12])
