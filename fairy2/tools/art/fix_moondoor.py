# 月相大門：外圈 16 個月亮照正確順序重畫（上面滿月，順時針 → 下弦 → 新月 → 上弦 → 滿月；北半球看，上弦右邊亮）
import sys,cv2,numpy as np
im=cv2.imread(sys.argv[1],-1);k=im.shape[1]/1932;b=im[...,:3].astype(np.float32);H,W=b.shape[:2]
cx,cy,R,r=965.5*k,976*k,547*k,47.5*k;n=int(r*1.25);Y,X=np.mgrid[-n:n+1,-n:n+1].astype(np.float32);d=np.hypot(X,Y)
ty,tx=int(round(cy-R)),int(round(cx));tex=b[ty-n:ty+n+1,tx-n:tx+n+1].copy()
rng=np.random.default_rng(5);dark=np.empty_like(tex);dark[:]=(116,96,80);dark-=np.clip(-X-Y,0,None)[...,None]*0;dark+=(d/r*10)[...,None]
for i in range(16):
    a=i*22.5;e=np.radians((180+a)%360);px,py=int(round(cx+R*np.sin(np.radians(a)))),int(round(cy-R*np.cos(np.radians(a))))
    s=np.sqrt(np.clip(r*r-Y*Y,0,None));c=np.cos(e);wax=0<=np.degrees(e)<180
    lit=np.clip((X-c*s if wax else -X-c*s)/1.6+.5,0,1)       # 盈：右邊亮；虧：左邊亮
    if i==0:lit[:]=1
    if i==8:lit[:]=0
    m=np.clip(r-d+.5,0,1)[...,None];o=tex*lit[...,None]+dark*(1-lit[...,None]);q=b[py-n:py+n+1,px-n:px+n+1];q[:]=q*(1-m)+o*m
im[...,:3]=b.clip(0,255).astype(np.uint8);cv2.imwrite(sys.argv[2],im)
