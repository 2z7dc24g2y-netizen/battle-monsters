# 樹專用：python3 tree_clean.py 輸出資料夾 檔名前八碼=代號 …  枝葉縫隙不留白邊，免得縮小後整棵泛白；顏色加深一點
import sys,cv2,numpy as np
from scipy import ndimage as nd
from cut import flood
O=sys.argv[1]
for a in sys.argv[2:]:
    f,c=a.split('=');im=cv2.imread(f'/mnt/user-data/uploads/{f}-image.png',-1);A=im[...,3:].astype(np.float32)/255;b=(im[...,:3]*A+255*(1-A)).astype(np.uint8);b=cv2.resize(b,(1400,1400),interpolation=cv2.INTER_AREA)
    mx=b.max(2).astype(int);mn=b.min(2).astype(int);ok=(mx-mn<12)&(mn>168);bg,_,_=flood(ok)
    wh=(mx-mn<26)&(mn>214)&~bg                    # 樹裡面的白縫
    if c=='d_birch':                               # 白樺：樹幹本來就是白的，只處理樹葉間
        leaf=nd.gaussian_filter(((mx-mn)>70).astype(np.float32),14)>.16;X=np.arange(1400)[None];wh&=leaf&(abs(X-697)>62)
    if c=='x_taohua':wh&=(mx-mn<12)                # 桃花花瓣很淡，別當成縫
    if c=='d_fern':wh[900:]=False
    wh=nd.binary_dilation(wh,iterations=1)&~bg
    l,n=nd.label(wh);sz=np.r_[0,nd.sum(wh,l,range(1,n+1))];hole=(sz>700)[l]
    fg=~bg&~hole;fg=nd.binary_opening(fg|(wh&~hole));l,n=nd.label(fg|hole);sz=nd.sum(fg,l,range(1,n+1));body=l==1+int(np.argmax(sz));fg&=body
    # 小縫：填旁邊葉子的顏色，再暗一點
    src=~(wh|bg);i=nd.distance_transform_edt(~src,return_distances=False,return_indices=True);F=cv2.GaussianBlur(b[i[0],i[1]],(0,0),3).astype(np.float32)*.72
    m=cv2.GaussianBlur((wh&~hole).astype(np.float32),(0,0),.8)[...,None];C=b*(1-m)+F*m
    h=cv2.cvtColor(np.clip(C,0,255).astype(np.uint8),cv2.COLOR_BGR2HSV).astype(np.float32);k=1.12 if c in('d_birch',) else 1.28;h[...,1]=np.clip(h[...,1]*k,0,255);h[...,2]=np.clip(255*(h[...,2]/255)**(.88 if c=='d_oak' else 1.05 if c=='d_apl' else 1.18),0,255);C=cv2.cvtColor(h.astype(np.uint8),cv2.COLOR_HSV2BGR).astype(np.float32)
    if c=='x_gui_tree':fg[930:1090,905:1000]=False;hole[930:1090,905:1000]=False   # 樹幹旁的光暈
    # 外圍白邊：先把洞補滿，再往外長；洞裡只到葉子邊
    sil=nd.binary_closing(np.pad(fg|(hole&body),30),iterations=9)[30:-30,30:-30];out=np.clip(9.5-nd.distance_transform_edt(~sil),0,1)
    inn=cv2.GaussianBlur(fg.astype(np.float32),(0,0),.8);gap=sil&~fg;al=np.where(gap,np.minimum(out,inn*1.6),out);al=np.where(sil&~gap,1,al)
    e=cv2.GaussianBlur(nd.binary_erosion(fg).astype(np.float32),(0,0),.7)[...,None];W=np.full_like(C,255);W[gap]=F[gap]*.8
    r=np.dstack([C*e+W*(1-e),np.clip(al,0,1)*255]).astype(np.float32);ys,xs=np.where(al>.05);r=r[ys.min():ys.max()+1,xs.min():xs.max()+1];s=960/max(r.shape[:2]);A=r[...,3:]/255
    P=cv2.resize(np.dstack([r[...,:3]*A,r[...,3:]]),None,fx=s,fy=s,interpolation=cv2.INTER_AREA);A=P[...,3:]/255;q=np.dstack([np.clip(P[...,:3]/np.maximum(A,.004),0,255),P[...,3:]]).astype(np.uint8)
    cv2.imwrite(f'{O}/{c}.webp',q,[cv2.IMWRITE_WEBP_QUALITY,88]);print(c,q.shape[:2],round(q.shape[0]/q.shape[1],2))
