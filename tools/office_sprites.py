# 用法：python3 tools/office_sprites.py 名稱1,名稱2 圖塊1 圖塊2 圖塊3 圖塊4
# 把 2 列 x 3 格（前進A、前進B、背影）的綠幕動作表切成 office/c_<名稱>_{a,b,k}.png
import sys, numpy as np
from PIL import Image
names=sys.argv[1].split(','); fs=sys.argv[2:6]
SEAT=len(sys.argv)>6 and sys.argv[6]=='seat'  # 坐姿表：腰部以上，存成 s1/s2/sk，高度約為站姿的 0.55
big=Image.new('RGB',(1600,900))
for k,(x,y) in enumerate([(0,0),(800,0),(0,450),(800,450)]): big.paste(Image.open(fs[k]).convert('RGB'),(x,y))
a=np.asarray(big).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
gd=g-np.maximum(r,b)
alpha=np.clip(255-(gd-30)*255/50,0,255); alpha[g<120]=255
g2=np.minimum(g,np.maximum(r,b)+10)
im=Image.fromarray(np.dstack([r,g2,b,alpha]).astype('uint8'),'RGBA')
H=260
for row,nm in enumerate(names):
    cells=[]
    for col in range(3):
        t=im.crop((col*533+4,row*450,col*533+529,row*450+450))
        bb=t.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox(); cells.append(t.crop(bb))
    s=(H*0.5 if SEAT else H)/max(c.size[1] for c in cells)
    for c,suf in zip(cells,['s1','s2','sk'] if SEAT else 'abk'):
        c=c.resize((max(1,round(c.size[0]*s)),max(1,round(c.size[1]*s))),Image.LANCZOS)
        out=Image.new('RGBA',(170,H),(0,0,0,0)); out.alpha_composite(c,((170-c.size[0])//2,H-c.size[1]))
        out.save(f'office/c_{nm}_{suf}.png',optimize=True)
    print(nm,[c.size for c in cells])
