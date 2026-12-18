"""Rebuild the original two instrumentals and two noise textures, optional."""
import numpy as np, subprocess
from scipy.signal import butter,sosfilt
rate=32000
rng=np.random.default_rng(32)
def save(i,y):
    n=int(.22*rate)
    y[:n]*=np.linspace(0,1,n)
    y[-n:]*=np.linspace(1,0,n)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','1','-i','-','-b:a','64k',str(i)+'.mp3'],input=(y*.78/np.max(abs(y))).astype('f').tobytes(),check=True)
for i,beat in enumerate([.46,.57]):
    y=np.zeros(int(rate*beat*96))
    def note(start,midi,gain,d,pad=False):
        offset=int(rate*start*beat)
        t=np.arange(min(int(d*rate),len(y)-offset))/rate
        w=np.pi*2*440*2**((midi-69)/12)*t
        v=(np.sin(w)+.32*np.sin(w*1.002)+.19*np.sin(w*2.002)+.06*np.sin(w*3.01))
        env=np.minimum(1,t/(.35 if pad else .014))*np.exp(-4*t/d)*np.minimum(1,(d-t)*6)
        y[offset:offset+len(t)]+=v*env*gain
    for b in range(12):
        chord=([[48,55,59,64],[43,50,57,62],[45,52,55,60],[41,48,55,57]],[[38,45,52,54],[40,47,50,55],[35,42,49,54],[43,50,54,59]])[i][b%4]
        for m in chord: note(b*8,m,.32,beat*11,True)
        for j,a in enumerate([0,1,2,3,2,1,3,1]):
            note(b*8+j,chord[a]+12,.29,2.3)
        melody=([[76,79,83,81],[79,74,71,69],[72,76,79,84],[81,79,76,72]],[[78,81,85,83],[79,76,74,71],[73,78,78,76],[74,71,69,78]])[i][b%4]
        for j,a in enumerate([0,2.5,4,5.5]):
            note(b*8+a,melody[(j+b//4)%4],.46,2.9)
    for s,g in [(.19,.12),(.36,.09),(.62,.075)]:
        y+=np.roll(y,int(rate*s))*g
    save(i,y)
t=np.arange(30*rate)/rate
def noise(f):
    return sosfilt(butter(2,f,fs=rate,output='sos'),rng.normal(size=len(t)))
y=noise(780)*.67+noise(7400)*.12
for _ in range(1800):
    a=rng.integers(len(t)-3000)
    u=t[:3000]
    y[a:a+3000]+=rng.uniform(.03,.27)*np.exp(-u*65)*np.sin(6.28*rng.uniform(650,3500)*u)
save(2,y)
save(3,(noise(500)+noise(4100)*.09)*(.66+.26*np.sin(2*np.pi*t/7.5)+.13*np.cos(2*np.pi*t/10)))
