import numpy as np
from PIL import Image
from pathlib import Path
out=Path('public/data/planets'); w,h=2048,1024
x,y=np.meshgrid(np.linspace(0,2*np.pi,w,endpoint=False,dtype=np.float32),np.linspace(-np.pi/2,np.pi/2,h,dtype=np.float32))
rng=np.random.default_rng(42)
def noise(seed):
 r=np.random.default_rng(seed); a=np.zeros((h,w),np.float32)
 for k,s in enumerate([8,16,32,64,128,256,512]):
  arr=r.integers(0,256,(s//2,s),dtype=np.uint8); im=Image.fromarray(arr).resize((w,h),Image.Resampling.BICUBIC); a+=(np.asarray(im,dtype=np.float32)/255-.5)*(.50**k)
 return a
for idx,(name,base,kind) in enumerate([('Mercury',(135,129,119),'rock'),('Venus',(205,168,108),'cloud'),('Mars',(165,80,44),'rock'),('Jupiter',(193,157,119),'gas'),('Saturn',(205,182,134),'gas'),('Uranus',(117,193,199),'ice'),('Neptune',(54,94,170),'ice'),('Moon',(139,139,139),'rock'),('Sun',(240,158,44),'sun')]):
 n=noise(idx+10); fine=noise(idx+100); f=n*.30+fine*.12
 if kind=='gas': f+=.17*np.sin(y*(35 if name=='Jupiter' else 48)+n*4)+.08*np.sin(y*95+fine*3)
 if kind=='ice': f*=.3; f+=.025*np.sin(y*32+n*2)
 if kind=='cloud': f+=.10*np.sin(y*12+x*3+n*7)
 if kind=='sun': f+=.18*np.sin(n*22)+.1*np.sin(fine*40)
 if kind=='rock':
  for _ in range(85):
   cx=rng.uniform(0,2*np.pi);cy=rng.uniform(-1.4,1.4); rad=rng.uniform(.012,.095); dx=np.arctan2(np.sin(x-cx),np.cos(x-cx))*np.cos(cy); d=np.sqrt(dx*dx+(y-cy)**2)/rad; f+=.14*np.exp(-((d-1)/.12)**2)-.17*np.exp(-d*d*2)
  if name=='Mars':f+=.25*np.maximum(0, (np.abs(y)-1.25)*4)
 rgb=np.clip(np.array(base)[None,None,:]*(1+f[:,:,None]*1.5),0,255).astype('uint8');Image.fromarray(rgb).save(out/(name.lower()+'.jpg'),quality=88,optimize=True)
