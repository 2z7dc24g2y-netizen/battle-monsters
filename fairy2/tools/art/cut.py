# 去背：python3 cut.py 輸出資料夾 圖檔=代號 圖檔=代號 …   支援 透明底、黑底、白底、灰白格子假透明底；身上被誤挖小洞時，代號後面加 @最小洞面積（例 bailong@3500）
import sys,cv2,numpy as np
from scipy import ndimage as nd
def flood(ok):
    l,n=nd.label(ok);e=np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]);return np.isin(l,e[e>0]),l,n
def cut(path,hole=300):
    im=cv2.imread(path,cv2.IMREAD_UNCHANGED)
    if im.shape[2]==4 and (im[...,3]<10).mean()>.03:return im,'透明'
    b=im[...,:3];mx=b.max(2).astype(int);mn=b.min(2).astype(int)
    if np.median(np.r_[mx[0],mx[-1],mx[:,0],mx[:,-1]])<20:
        bg,l,n=flood(mx<26);
        for i,s in enumerate(nd.find_objects(l),1):   # 黑色的洞：四周是白邊
            m=l[s]==i;a=m.sum()
            if a>250 and not bg[s][m].any():
                r=nd.binary_dilation(m,iterations=6,)&~nd.binary_dilation(m,iterations=3) if min(m.shape)>12 else m
                S=tuple(slice(max(0,x.start-8),x.stop+8) for x in s);M=l[S]==i;R=nd.binary_dilation(M,iterations=7)&~nd.binary_dilation(M,iterations=4)
                if (mn[S][R]>225).mean()>.8:bg|=l==i
        fg=~bg;al=cv2.GaussianBlur(nd.binary_erosion(fg,iterations=1).astype(np.float32),(0,0),.9)
        c=b.copy();e=fg&~nd.binary_erosion(fg,iterations=4);c[e&(mn<235)]=(255,255,255)
        return np.dstack([c,(al*255).astype(np.uint8)]),'黑底'
    ok=(mx-mn<14)&(mn>188);bg,l,n=flood(ok);gray=(mn>200)&(mn<240)&(mx-mn<8)
    chk=gray[bg].mean()>.2;k=0
    if chk:
        for i,s in enumerate(nd.find_objects(l),1):
            m=l[s]==i;a=m.sum()
            if a>hole and not bg[s][m].any():
                g=gray[s][m].mean();w=(mn[s][m]>248).mean()
                if g>.12 and w>.12:print('   洞',a,round(g,2),round(w,2),s[1].start,s[0].start);bg|=l==i;k+=1
    fg=nd.binary_opening(~bg,iterations=2);l,n=nd.label(fg);sz=nd.sum(fg,l,range(1,n+1));fg=np.isin(l,1+np.where(sz>400)[0])
    R=max(8,b.shape[0]//115);d=nd.distance_transform_edt(~fg);out=np.clip(R+.5-d,0,1)      # 重新做一圈白邊
    f=cv2.GaussianBlur(nd.binary_erosion(fg,iterations=1).astype(np.float32),(0,0),.8)[...,None]
    c=(b*f+255*(1-f)).astype(np.uint8);return np.dstack([c,(out*255).astype(np.uint8)]),('格子' if chk else '白底')+f' 洞{k}'
if __name__=='__main__':
    o=sys.argv[1]
    for a in sys.argv[2:]:
        p,c=a.split('=');c,_,h=c.partition('@');r,t=cut(p,int(h or 300));ys,xs=np.where(r[...,3]>12);r=r[max(0,ys.min()-2):ys.max()+3,max(0,xs.min()-2):xs.max()+3]
        s=min(1,680/max(r.shape[:2]))
        if s<1:
            A=r[...,3:].astype(np.float32)/255;P=np.dstack([r[...,:3]*A,r[...,3:].astype(np.float32)]);P=cv2.resize(P,None,fx=s,fy=s,interpolation=cv2.INTER_AREA);A=P[...,3:]/255;r=np.dstack([np.clip(P[...,:3]/np.maximum(A,.004),0,255),P[...,3:]]).astype(np.uint8)
        cv2.imwrite(f'{o}/{c}.webp',r,[cv2.IMWRITE_WEBP_QUALITY,88]);print(c,t,r.shape)
