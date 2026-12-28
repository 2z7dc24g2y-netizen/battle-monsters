import librosa,numpy as np,soundfile as sf
for i,Ls in ((1,[110.93]),(2,[40.1,80.28,99.69,60.2,70.2,90.3,100.3])):
    z,s=sf.read(f'm{i}.wav');m=z.mean(1);y=librosa.resample(m,orig_sr=s,target_sr=11025);sr=11025
    _,b=librosa.beat.beat_track(y=y,sr=sr,hop_length=256);bt=librosa.frames_to_time(b,sr=sr,hop_length=256);C=librosa.feature.chroma_cens(y=y,sr=sr);ct=sr/512
    if i==2:
        # 自動找最佳週期：整首和聲自相關
        n=C.shape[1];S=[(float((C[:,:n-k]*C[:,k:]).sum(0).mean()),k/ct) for k in range(int(38*ct),int(112*ct))];S.sort(reverse=True);print('和聲週期',[(round(a,3),round(b,2)) for a,b in S[:12]])
        Ls=sorted({round(b,1) for _,b in S[:30]})
    out=[]
    for L in Ls:
        for t in bt:
            if t<8 or t+L>157 or t>70:continue
            q=int(1.5*sr);A=int(t*sr);E=int((t+L)*sr);r=y[A-q:A+q];seg=y[E-q-1300:E+q+1300];c=np.correlate(seg,r,'valid');n=np.sqrt(np.convolve(seg**2,np.ones(len(r)),'valid')*(r**2).sum());c=c/n;k=int(np.argmax(c));out.append((round(float(c[k]),3),round(float(t),2),round(L+(k-1300)/sr,3)))
    out.sort(reverse=True);print(i,out[:14])

# ===== 找到週期後，用下面這段剪（檔名、起點、週期） =====
import numpy as np,soundfile as sf,subprocess,json,sys
OUT='/home/claude/battle-monsters/fairy2/a/'
def go(i,name,A,L):
    z,s=sf.read(f'm{i}.wav');m=z.mean(1);a=int(A*s);e=int((A+L)*s);q=int(1.0*s);r=m[a-q:a+q];pad=900;seg=m[e-q-pad:e+q+pad]
    c=np.correlate(seg[::1],r,'valid') if False else np.fft.irfft(np.fft.rfft(seg,2**18)*np.conj(np.fft.rfft(r,2**18)))[:2*pad+1];e+=int(np.argmax(c))-pad
    loop=z[a:e].copy();f=int(.09*s);t=np.linspace(0,1,f)[:,None];loop[-f:]=z[e-f:e]*np.cos(t*np.pi/2)+z[a-f:a]*np.sin(t*np.pi/2)
    p=int(.5*s);full=np.vstack([loop[-p:],loop,loop[:p]]);sf.write(f'l{i}.wav',full,s);sf.write(f'seam{i}.wav',np.vstack([loop[-5*s:],loop[:5*s]]),s)
    o=subprocess.run(['ffmpeg','-hide_banner','-i',f'l{i}.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr.split('Summary')[-1];g=-13.8-float([x for x in o.split('\n') if 'I:' in x][0].split()[1])
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'l{i}.wav','-af',f'volume={g:.2f}dB','-c:a','libmp3lame','-b:a','112k','-map_metadata','-1',OUT+name],check=True)
    rr=lambda x:round(float(np.sqrt((x**2).mean())),3);print(name,'循環',len(loop)/s,'接點前後音量',rr(loop[-s:]),rr(loop[:s]),'最大跳動',round(float(abs(np.diff(np.vstack([loop[-50:],loop[:50]]),axis=0)).max()),3))
go(1,'bgm_b2.mp3',13.84,110.928);go(2,'bgm_b3.mp3',41.7,100.0)
import librosa
for i in(1,2):
    y,sr=librosa.load(f'seam{i}.wav',sr=22050);_,b=librosa.beat.beat_track(y=y,sr=sr);print('接點附近拍子間隔',np.round(np.diff(librosa.frames_to_time(b,sr=sr)),2))
