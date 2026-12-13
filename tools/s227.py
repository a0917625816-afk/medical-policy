# 2-2-7 手術條款：掃描條款全文，找出「手術」定義限定健保支付標準第二部第二章第七節的商品 → s227.json
# 值：1＝手術定義為第七節所列手術；2＝有自己的手術表，表外才比照第七節；x 欄＝條款另外視為手術的處置（例如 Port-A）
import os,re,json
P=json.load(open('policies.json')); out={}
d7=re.compile(r'(?:所稱|本(?:附約|契約|保險)所稱)?「?手術」?(?:係)?指[^。]{0,80}第二部第二章第七節')
any7=re.compile(r'第二部第二章第七節|第二章第七節')
tab=re.compile(r'手術(?:項目及給付倍數表|名稱及給付倍數表|費用表|項目表|倍數表)')
ex6=re.compile(r'第二部第二章第六節[^。]{0,40}?([一-鿿A-Za-z\-（）()]{2,30}?(?:術|植入|導管))')
for f in os.listdir('clauses'):
    if not f.endswith('.txt'): continue
    i=int(f[:-4])
    if i>=len(P): continue
    t=re.sub(r'\s+','',open('clauses/'+f,errors='ignore').read())
    if not any7.search(t): continue
    v={'m':1 if d7.search(t) else (2 if tab.search(t) else 1)}
    m=ex6.search(t)
    if m: v['x']=m.group(1)[:24]
    out[str(i)]=v
json.dump(out,open('s227.json','w'),ensure_ascii=False,separators=(',',':'))
from collections import Counter
print(len(out),Counter(v['m'] for v in out.values()),[v['x'] for v in out.values() if 'x' in v][:8])
