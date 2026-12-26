# 滿版背景與地面：python3 bg.py 輸出夾 圖檔=代號 …   mg_→900×1350、bg→1350×900、tx→取一個循環縮成 384×384
import sys,cv2,numpy as np
def per(b):   # 找重複的週期（取得到就只留一格循環，接縫才不會露出來）
    g=cv2.cvtColor(cv2.resize(b,(512,512),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY).astype(np.float32);g-=g.mean();v=(g*g).mean()
    return b.shape[1]//2 if (g*np.roll(g,256,1)).mean()/v>.5 else b.shape[1]
o=sys.argv[1]
for a in sys.argv[2:]:
    p,c=a.split('=');b=cv2.imread(p)
    if c.startswith('tx'):
        n=per(b);t=cv2.resize(b[:n,:n],(384,384),interpolation=cv2.INTER_AREA);d=[float(np.abs(t[:,0].astype(int)-t[:,-1]).mean()),float(np.abs(t[0].astype(int)-t[-1]).mean()),float(np.abs(t[:,100].astype(int)-t[:,101]).mean())];print(c,b.shape,'週期',n,'接縫/一般',[round(x,1) for x in d])
    else:
        s=(900,1350) if b.shape[0]>b.shape[1] else (1350,900);t=cv2.resize(b,s,interpolation=cv2.INTER_AREA);print(c,b.shape,s)
    cv2.imwrite(f'{o}/{c}.webp',t,[cv2.IMWRITE_WEBP_QUALITY,82])
