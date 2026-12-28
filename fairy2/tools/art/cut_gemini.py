import sys,cv2,numpy as np
from scipy import ndimage as nd
sys.path.insert(0,'/home/claude/battle-monsters/fairy2/tools/art')
from cut import flood
U='/mnt/user-data/uploads/'
L='3362c4ae=c_egg a82af3ce=c_ship f0673917=c_jar b6657597=c_door 34c94c6a=c_jars 35a4c48c=c_cliff f76757de=c_cave 22d86b4b=c_mirr 5f7953bd=c_lamps 48573b14=c_sundial 1b347b86=c_stage 8165e671=c_oven 1d17615a=c_iceb 6fad2f1a=c_kit adebc473=c_gear5 4bc08557=c_gate6 6f471583=c_tile6 3fa46643=c_mol6 9c5ee786=c_atom6 42a8240e=c_bell6'.split()
HOLE={'c_mol6','c_ship','c_mirr','c_lamps','c_gear5','c_atom6','c_bell6','c_kit','c_jars','c_jar','c_stage'}
for a in L:
    f,c=a.split('=');im=cv2.imread('/tmp/t/mol.png' if c=='c_mol6' else U+f+'-image.png',cv2.IMREAD_UNCHANGED);A0=im[...,3:].astype(np.float32)/255;b=(im[...,:3]*A0+255*(1-A0)).astype(np.uint8)
    k=1100/max(b.shape[:2]);b=cv2.resize(b,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
    mx=b.max(2).astype(int);mn=b.min(2).astype(int);ok=(mx-mn<12)&(mn>168);bg,l,n=flood(ok)
    near=(mx-mn<7)&(mn>246);l2,n2=nd.label(near&~bg);ho=[]
    if c in HOLE:
        for i,s in enumerate(nd.find_objects(l2),1):
            m=l2[s]==i;A=int(m.sum())
            if A>(60 if c in('c_gear5','c_mirr','c_bell6','c_atom6','c_ship') else 1200 if c=='c_mol6' else 260):
                ho.append((A,s[1].start,s[0].start));bg[s]|=m
        # 洞裡的淡灰陰影一起清掉
        g=ok&~bg;lb,_=nd.label(g|(bg&near));t=np.unique(lb[bg&near&~flood(ok)[0]]);bg|=np.isin(lb,t[t>0])&g
    fg=nd.binary_opening(~bg,iterations=1);l,n=nd.label(fg);sz=nd.sum(fg,l,range(1,n+1));fg=np.isin(l,1+np.where(sz>300)[0])
    R=7;d=nd.distance_transform_edt(~fg);out=np.clip(R+.5-d,0,1)
    f_=cv2.GaussianBlur(nd.binary_erosion(fg,iterations=1).astype(np.float32),(0,0),.7)[...,None]
    r=np.dstack([(b*f_+255*(1-f_)),out*255]).astype(np.float32)
    ys,xs=np.where(out>.05);r=r[ys.min():ys.max()+1,xs.min():xs.max()+1]
    s=min(1,680/max(r.shape[:2]));A=r[...,3:]/255;P=cv2.resize(np.dstack([r[...,:3]*A,r[...,3:]]),None,fx=s,fy=s,interpolation=cv2.INTER_AREA);A=P[...,3:]/255
    q=np.dstack([np.clip(P[...,:3]/np.maximum(A,.004),0,255),P[...,3:]]).astype(np.uint8)
    cv2.imwrite(f'/tmp/t/n/{c}.webp',q,[cv2.IMWRITE_WEBP_QUALITY,88]);print(c,q.shape[:2],'原圖佔高',round((ys.max()-ys.min())/b.shape[0],2),ho[:12])
