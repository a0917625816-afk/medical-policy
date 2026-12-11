# 依 office/layout.json 的 occPoly（多邊形，百分比座標）從背景切出家具前景圖層
# 產生 office/occ_<id>.png，並把 occ 清單（src/box/z）寫回 layout.json
import json
from PIL import Image, ImageDraw, ImageFilter
L=json.load(open('office/layout.json'))
bg=Image.open('office/'+L['bg']).convert('RGBA'); W,H=bg.size
occ=[]
for o in L.get('occPoly',[]):
    pts=[(x*W/100,y*H/100) for x,y in o['poly']]
    m=Image.new('L',(W,H),0); ImageDraw.Draw(m).polygon(pts,fill=255); m=m.filter(ImageFilter.GaussianBlur(.8))
    x0=int(min(p[0] for p in pts)); y0=int(min(p[1] for p in pts)); x1=int(max(p[0] for p in pts))+1; y1=int(max(p[1] for p in pts))+1
    c=bg.crop((x0,y0,x1,y1)); c.putalpha(m.crop((x0,y0,x1,y1)))
    c.save(f"office/occ_{o['id']}.png",optimize=True)
    occ.append({'src':f"occ_{o['id']}.png",'box':[round(x0*100/W,3),round(y0*100/H,3),round((x1-x0)*100/W,3),round((y1-y0)*100/H,3)],'z':o['z']})
L['occ']=occ
json.dump(L,open('office/layout.json','w'),ensure_ascii=False,indent=1)
print('前景圖層',len(occ))
