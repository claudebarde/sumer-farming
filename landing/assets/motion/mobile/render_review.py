"""Render the approved portrait review (OpenCV, NumPy and FFmpeg)."""
from pathlib import Path
import json
import math
import os
import subprocess
import sys
import zipfile

import cv2 as cv
import numpy as np

folder = Path(__file__).resolve().parent
art = folder.parents[1] / 'artwork' / 'mobile'
source = cv.imread(str(art / 'homecoming-portrait-study.png'))
proof = cv.imread(str(art / 'homecoming-mobile-mockup.png'))
fps, seconds = 30, 96
tau = math.tau
cv.setNumThreads(2)


def polygon(shape, points):
    result = np.zeros(shape, np.uint8)
    cv.fillPoly(result, [np.array(points, np.int32)], 255)
    return result


def disk(radius):
    return cv.getStructuringElement(cv.MORPH_ELLIPSE, (2*radius+1,)*2)


# Restore the landscape under the original painted hand only. The rest of the
# approved portrait, including the dog, farmhouse and horizon, stays registered.
shape = source.shape[:2]
footprint=polygon(shape,[(0,506),(100,704),(172,876),(230,935),(331,1056),
    (370,1151),(370,1278),(131,1284),(72,1192),(76,1075),(29,1010),(0,902)])
coverage=cv.GaussianBlur(footprint,(33,33),0).astype(np.float32)[:,:,None]/255
clean=cv.imread(str(folder/'portrait-clean-plate.png'))
bg=np.uint8(source*(1-coverage)+clean*coverage)
for x0,y0,w,ht in [(648,733,59,28),(866,749,72,32)]:
    tile=source[y0:y0+ht,x0:x0+w].copy()
    b,g,r=cv.split(tile.astype(float))
    mask=np.uint8(((r>b*1.20)&(g<180))*255)
    contours,_=cv.findContours(mask,cv.RETR_EXTERNAL,cv.CHAIN_APPROX_SIMPLE)
    mask[:]=0
    cv.drawContours(mask,[max(contours,key=cv.contourArea)],-1,255,cv.FILLED)
    mask=cv.dilate(mask,disk(1))
    replace=cv.GaussianBlur(cv.dilate(mask,disk(2)),(5,5),0)/255.
    # Inpaint boat against local water instead of sampling nearby palms.
    clean=cv.inpaint(tile,cv.dilate(mask,disk(2)),3,cv.INPAINT_TELEA)
    bg[y0:y0+ht,x0:x0+w]=(tile*(1-replace[:,:,None])+clean*replace[:,:,None]).astype('uint8')
# Water mask protects banks, palm fronds, farm and other stationary objects.
river=bg[693:822]
hue,sat,val=cv.split(cv.cvtColor(river,cv.COLOR_BGR2HSV))
water=cv.GaussianBlur(np.uint8(((hue>=75)&(hue<=104)&(sat>60))*255),(3,3),0)
# Use the 2,880 original desktop boat drawings (including their pole strokes).
boat_pass=zipfile.ZipFile(folder/'desktop-boat-pass.zip')
boat_pose=np.float32([[.77,0,544],[0,.77,19]])
# Broad waterline mask includes the painted pale reflections but excludes the palm.
waterline=cv.morphologyEx(water,cv.MORPH_CLOSE,disk(5))
def ease(v):
    v=np.clip(v,0,1)
    return v*v*(3-2*v)

# Desktop river.py reflection groups, with their positions registered on the
# portrait's existing painted highlights. Phase, cycle counts and gains match.
groups=[(81,25,20,48,3,.34),(384,30,30,63,4,.76),(680,24,43,67,3,.91),
        (838,36,44,84,4,.14),(922,35,49,91,3,.67),(998,34,47,93,5,.42)]
srgb=river.astype(np.float32)/255
linear=np.where(srgb<=.04045,srgb/12.92,((srgb+.055)/1.055)**2.4)
reflection=[]
for cx,rad,top,bottom,cycles,phase in groups:
    left,right=max(0,cx-rad),min(1024,cx+rad+1)
    sl=np.s_[top:bottom+1,left:right]
    yy,xx=np.mgrid[top:bottom+1,left:right]
    dx=(xx-cx)/rad
    strength=ease((srgb[sl][:,:,2]-.20)/.42)*ease((srgb[sl][:,:,1]-.52)/.21)
    strength*=ease((1-abs(dx))/.38)*ease((yy-top)/3)*ease((bottom-yy)/3)*waterline[sl]/255
    offset=phase+.30*dx+.026*(yy-top)+.002*(xx-cx)*np.sin(yy*.58)
    reflection.append((sl,cycles,offset,strength))
def render_river(scene,i):
    dest=scene[693:822]
    for sl,cycles,offset,strength in reflection:
        wave=np.sin(tau*(i/720*cycles+offset))
        gain=strength*np.maximum(-wave,0)**2*.69
        quiet=linear[sl]*(1-gain[:,:,None])+np.array([.42,.35,.008])*gain[:,:,None]
        gain=strength*np.maximum(wave,0)**2*.78
        lit=quiet*(1-gain[:,:,None])+np.array([.65,.92,1])*gain[:,:,None]
        dest[sl]=np.uint8(255*np.where(lit<=.0031308,12.92*lit,1.055*lit**(1/2.4)-.055)+.5)
    raw=boat_pass.read(f'f-{1+i%2880:04}.png')
    boats=cv.imdecode(np.frombuffer(raw,np.uint8),cv.IMREAD_UNCHANGED)
    placed=cv.warpAffine(boats,boat_pose,(1024,129))
    composite(dest,placed[:,:,:3],cv.multiply(placed[:,:,3],waterline,scale=1/255))


def composite(dst, rgb, alpha):
    a=alpha.astype(np.float32)[:,:,None]/255
    dst[:]=np.uint8(dst*(1-a)+rgb*a+.5)


# Reframe the actual desktop composite at its original frame rate. This keeps
# the ear meshes, their individual phase offsets and occlusion around the
# fingers identical to the Blender render. The rigid hand's alpha identifies
# its silhouette above the foreground band, where we keep the portrait scenery.
desktop_path=folder.parent/'homecoming'/'homecoming.mp4'
desktop=cv.VideoCapture(str(desktop_path))
assert desktop.isOpened() and desktop.get(cv.CAP_PROP_FRAME_COUNT)==720
poses=json.loads((folder/'desktop-hand-poses.json').read_text())
arm_png=cv.imread(str(folder.parent/'hand-only'/'arm.png'),cv.IMREAD_UNCHANGED)
arm_alpha=cv.resize(arm_png[:,:,3],(1920,1080),interpolation=cv.INTER_AREA)
registration=np.float64([[1.24,0,-320],[0,1.24,204]])
ys,xs=np.indices(shape,dtype=np.float32)
# Follow the inner crop edges, preserving the bare path in portrait space.
edges=[(920,475,620),(990,500,588),(1040,568,650),(1090,658,728),
       (1170,620,716),(1250,618,753),(1330,704,836),(1440,752,912),(1536,808,992)]
road_l=np.interp(ys[:,0],[p[0] for p in edges],[p[1] for p in edges])[:,None]
road_r=np.interp(ys[:,0],[p[0] for p in edges],[p[2] for p in edges])[:,None]
def ramp(d,width):
    v=np.clip(d/width,0,1)
    return v*v*(3-2*v)
left_wheat=np.uint8(255*ramp(road_l-xs-14,40)*ramp(ys-(949+0.15*xs),48))
right_wheat=np.uint8(255*ramp(xs-road_r-18,35)*ramp(ys-972,60))
right_registration=registration.copy()
right_registration[0,2]=-1340
def desktop_foreground(scene,i):
    idx=i%720
    if int(desktop.get(cv.CAP_PROP_POS_FRAMES))!=idx:
        desktop.set(cv.CAP_PROP_POS_FRAMES,idx)
    ok,render=desktop.read()
    if not ok: raise RuntimeError(f'Missing desktop frame {idx+1}')
    x,y,angle=poses[i%240]
    mat=cv.getRotationMatrix2D((960,540),math.degrees(angle),1)
    mat[:,2]+=[200*x-960,540-200*y]
    posed=registration @ np.vstack((mat,[0,0,1]))
    alpha=cv.warpAffine(arm_alpha,posed,(1024,1536))
    left=cv.warpAffine(render,registration,(1024,1536),flags=cv.INTER_CUBIC)
    composite(scene,left,np.maximum(alpha,left_wheat))
    right=cv.warpAffine(render,right_registration,(1024,1536),flags=cv.INTER_CUBIC)
    composite(scene,right,right_wheat)

def frame(t):
    scene=bg.copy()
    render_river(scene,round(t*fps))
    desktop_foreground(scene,round(t*fps))
    # Match the 65% horizontal registration of the approved 9:16 phone proof.
    out=cv.resize(scene[:,104:968],(720,1280),interpolation=cv.INTER_AREA)
    def fade(start,duration):
        v=min(1,max(0,(t-start)/duration))
        return 1-(1-v)**2
    for lo,hi,f in [(0,230,fade(2.4,2.2)),(230,381,fade(4.6,1.6))]:
        cv.addWeighted(out[lo:hi],1-f,header[lo:hi],f,0,dst=out[lo:hi])
    return out


header=cv.resize(proof,(720,1280),interpolation=cv.INTER_AREA)
if __name__=='__main__':
    if '--sample' in sys.argv:
        for t in [0,2,6,12,30]:
            cv.imwrite('/private/tmp/mobile-review-%s.png'%t,frame(t))
    else:
        cmd=[os.environ.get('FFMPEG','ffmpeg'),'-v','error','-y','-f','rawvideo','-pix_fmt','bgr24',
             '-s','720x1280','-r',str(fps),'-i','-','-an','-c:v','libx264','-preset','fast',
             '-crf','17','-vf','scale=out_color_matrix=bt709,format=yuv420p','-colorspace','bt709',
             '-color_primaries','bt709','-color_trc','iec61966-2-1','-movflags','+faststart',
             str(folder/'homecoming-mobile-review-v2.rendering.mp4')]
        with subprocess.Popen(cmd,stdin=subprocess.PIPE) as encoder:
            for i in range(seconds*fps):
                encoder.stdin.write(frame(i/fps).tobytes())
            encoder.stdin.close()
            if encoder.wait(): raise RuntimeError('Video encoding failed')
        (folder/'homecoming-mobile-review-v2.rendering.mp4').replace(folder/'homecoming-mobile-review-v2.mp4')
