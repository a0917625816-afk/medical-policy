"""依檔案內容產生版本號：大型常數抽到 data/big.js；policies.json、d/、r/、s/、f/ 的讀取網址改用內容雜湊，
資料沒變就不會因為網站更新而重新下載。每次資料或 index.html 有變動後執行：python3 tools/stamp.py"""
import hashlib,json,os,re,glob
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(H)
s=open('index.html',encoding='utf-8').read()
# 1) 抽出大型常數（只在第一次時搬）
if 'data/big.js' not in s:
  L=s.split('\n'); keep=[]; big=[]
  for l in L:
    if re.match(r'^const (CAR|PROJ|TRAVEL)=',l): big.append(l)
    else: keep.append(l)
  assert len(big)==3, len(big)
  open('data/big.js','w',encoding='utf-8').write('\n'.join(big).replace('const ','var ')+'\n')
  s='\n'.join(keep)
  i=s.index('<script>\n'); s=s[:i]+'<script src="data/big.js?h=0"></script>\n'+s[i:]
h8=lambda p:hashlib.md5(open(p,'rb').read()).hexdigest()[:8]
s=re.sub(r'data/big\.js\?h=\w+','data/big.js?h='+h8('data/big.js'),s)
s=re.sub(r'policies\.json\?v=\w+" as="fetch"','policies.json?v='+h8('policies.json')+'" as="fetch"',s)
s=re.sub(r'snap\.js\?b=\w+','snap.js?b='+h8('snap.js'),s)
s=re.sub(r'sp\.js\?b=\w+','sp.js?b='+h8('sp.js'),s)
s=re.sub(r'asset\.js\?b=\w+','asset.js?b='+h8('asset.js'),s)
HV={'p':h8('policies.json')}
for d in ['d','r','s','f']:
  for f in glob.glob(d+'/*.json'): HV[f[:-5]]=h8(f)
js='const HV='+json.dumps(HV,separators=(',',':'))+';'
if re.search(r'^const HV=.*;$',s,re.M): s=re.sub(r'^const HV=.*;$',js.replace('\\','\\\\'),s,count=1,flags=re.M)
else:
  i=s.index('const BUILD='); s=s[:i]+js+'\n'+s[i:]
rep=[('fetch("policies.json?v="+BUILD)','fetch("policies.json?v="+HV.p)'),
 ('fetch(`r/${n}.json?v=${BUILD}`)','fetch(`r/${n}.json?v=${HV["r/"+n]||BUILD}`)'),
 ('fetch(`d/${n}.json?v=${BUILD}`)','fetch(`d/${n}.json?v=${HV["d/"+n]||BUILD}`)'),
 ('fetch(`s/${n}.json?v=${BUILD}`)','fetch(`s/${n}.json?v=${HV["s/"+n]||BUILD}`)'),
 ('fetch(`f/${n}.json?v=${BUILD}`)','fetch(`f/${n}.json?v=${HV["f/"+n]||BUILD}`)'),
 ('fetch(`s/std.json?v=${typeof BUILD!=="undefined"?BUILD:""}`)','fetch(`s/std.json?v=${HV["s/std"]||BUILD}`)')]
for a,b in rep: s=s.replace(a,b)
open('index.html','w',encoding='utf-8').write(s)
print('HV',len(HV),'index',len(s.encode()))
