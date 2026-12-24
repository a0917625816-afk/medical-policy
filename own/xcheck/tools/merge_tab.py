# 用法: merge_tab.py 保單編號 起始標題 結束標題 [起始標題2 結束標題2 ...]  -> 將條款附表中網站缺漏的項目補進 s/{n}.json
import sys,json,re
sys.path.insert(0,'/tmp/xc/tools'); from ptab import parse
i=int(sys.argv[1]); secs=sys.argv[2:]; dry='--dry' in secs; secs=[s for s in secs if s!='--dry']
P=f'/home/claude/mp-own/s/{i//200}.json'; S=json.load(open(P)); T=S[str(i)]
norm=lambda n:re.sub(r'[\s（）()、，,－\-:：;；。]','',n)
have={norm(r[0]) for r in T['t']}; add=[]
for a,b in zip(secs[0::2],secs[1::2]):
  for k,(n,v) in sorted(parse(f'/home/claude/mp-own/clauses/{i}.txt',a,b if b!='-' else None).items()):
    n=n.replace(' － ','－').replace(' - ','－').strip()
    if len(re.sub(r'[\d\s.]','',n))<2: continue
    if norm(n) in have: continue
    have.add(norm(n)); add.append([n,int(v) if v==int(v) else v])
print(i,'補',len(add),'項',add[:8])
if not dry:
  T['t'].extend(add); json.dump(S,open(P,'w'),ensure_ascii=False,separators=(',',':'))
