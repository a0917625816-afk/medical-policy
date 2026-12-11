# 品質把關：掃描 r/*.json 費率，找出不合理數字，輸出 ops/qa_rates.json
import json,glob,re,collections,datetime,sys
GATE='--gate' in sys.argv
P=json.load(open('policies.json'))
def ages(k):
    m=re.match(r'^(\d+)(?:-(\d+))?$',str(k)); return (int(m.group(1)),int(m.group(2) or m.group(1))) if m else None
out=[];cnt=collections.Counter()
for f in sorted(glob.glob('r/*.json')):
    for pid,v in json.load(open(f)).items():
        i=int(pid); nm=P[i][1] if i<len(P) else '?'; issues=[]
        rows=v.get('c',[])
        by={}
        for e in rows:
            a=e.get('a')
            if not isinstance(a,dict): continue
            pts=sorted((ages(k)[0],x) for k,x in a.items() if ages(k) and isinstance(x,(int,float)))
            if not pts: continue
            tag=f"{e.get('s','')}|{e.get('y','')}|{e.get('p','')}|{e.get('g','')}|{e.get('k','')}"
            by[tag]=dict(pts)
            for ag,x in pts:
                if x<=0: issues.append(('保費為0或負數',tag,ag,x))
            for (a1,x1),(a2,x2) in zip(pts,pts[1:]):
                if x1>0 and x2>0:
                    r=x2/x1
                    if r>4 and a2-a1<=5: issues.append(('相鄰年齡暴增',tag,f'{a1}→{a2}',f'{x1}→{x2}'))
                    if r<0.6 and a1>=20 and a2-a1<=5: issues.append(('年齡越大反而變便宜',tag,f'{a1}→{a2}',f'{x1}→{x2}'))
        # 男女比較
        for tag,d in by.items():
            if tag.startswith('男|'):
                o=by.get('女|'+tag[2:])
                if o:
                    com=[a for a in d if a in o and d[a]>0 and o[a]>0 and 20<=a<=60]
                    if com:
                        rs=sorted(d[a]/o[a] for a in com); med=rs[len(rs)//2]
                        if med>4 or med<0.25: issues.append(('男女保費差太多',tag[2:],'男/女中位數',round(med,2)))
        seen=set();iss=[]
        for x in issues:
            k=(x[0],x[1])
            if k in seen: continue
            seen.add(k); iss.append(x)
        if iss:
            for x in {x[0] for x in iss}: cnt[x]+=1
            out.append({'i':i,'name':nm,'unit':v.get('u'),'issues':iss[:6]})
out.sort(key=lambda o:-len(o['issues']))
if GATE:
    base=set(json.load(open('ops/qa_baseline.json')))
    new=[o for o in out if o['i'] not in base or any(x[0]=='保費為0或負數' for x in o['issues'])]
    if new:
        print('品質把關未通過：出現新的可疑費率，請先修正或確認後加入 ops/qa_baseline.json')
        for o in new[:20]: print(o['i'],o['name'],o['issues'][:3])
        sys.exit(1)
    print('品質把關通過：費率沒有新的可疑數字（已知待覆核',len(base),'張）'); sys.exit(0)
json.dump({'date':datetime.date.today().isoformat(),'checked':sum(len(json.load(open(f))) for f in glob.glob('r/*.json')),'flagged':len(out),'by_type':cnt,'items':out},open('ops/qa_rates.json','w'),ensure_ascii=False,indent=0)
print('檢查',sum(len(json.load(open(f))) for f in glob.glob('r/*.json)')) if False else '', '有疑點',len(out),dict(cnt))
for o in out[:12]: print(o['i'],o['name'][:28],o['issues'][:2])
