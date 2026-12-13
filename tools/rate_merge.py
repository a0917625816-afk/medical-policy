# 費率整理驗收＋合併：讀 ratework/out/<i>.json → 自動檢查 → 通過的寫進 r/<n>.json、policies.json 標記有費率、更新工單
# 用法：python3 tools/rate_merge.py <ratework 資料夾> [--apply]
import json,sys,os,re,random,glob,datetime
W=sys.argv[1]; APPLY='--apply' in sys.argv
ACC={int(x) for a in sys.argv if a.startswith('--accept=') for x in a[9:].split(',') if x}  # 人工覆核後接受
items={m['i']:m for k in range(1,9) if os.path.exists(f'{W}/batch{k}.json') for m in json.load(open(f'{W}/batch{k}.json'))}
P=json.load(open('policies.json'))
def num_in_txt(v,txt):
    s=('%f'%v).rstrip('0').rstrip('.')
    cands={s}
    if v==int(v):
        n=int(v); cands|={str(n),f'{n:,}'}
    for c in cands:
        if re.search(r'(?<![\d.,])'+re.escape(c)+r'(?![\d])',txt): return True
    return False
res={}; random.seed(7)
for i,m in items.items():
    f=f'{W}/out/{i}.json'
    if not os.path.exists(f): res[i]=('missing','沒有輸出檔'); continue
    try: R=json.load(open(f))
    except Exception as e: res[i]=('bad','JSON 格式錯誤'); continue
    if R.get('status')!='ok': res[i]=('fail',R.get('why','')); continue
    iss=[]; b=R.get('b'); c=R.get('c') or []; o=R.get('o')
    if not isinstance(b,(int,float)) or b<0: iss.append('b 不是數字')
    if not c and not (o and o.get('t')): iss.append('沒有費率')
    cells=[]
    for row in c:
        if m['plans'] and row.get('p') and row['p'] not in m['plans']: iss.append(f"計劃名「{row['p']}」不在清單")
        if b==0 and not row.get('p') and m['plans']: iss.append('b=0 但沒有計劃名')
        a=row.get('a') or {}
        for k,v in a.items():
            if not re.match(r'^\d{1,3}(-\d{1,3})?$',k): iss.append(f'年齡格式 {k}'); break
            if not isinstance(v,(int,float)) or v<=0: iss.append(f'保費不合理 {k}:{v}'); break
            cells.append(v)
        ks=sorted(a.items(),key=lambda kv:int(kv[0].split('-')[0]))
        vals=[v for _,v in ks]
        drops=sum(1 for x,y in zip(vals,vals[1:]) if y<x*0.6)
        if drops>=2 and m['type'] not in ('意外','傷害','旅平'): iss.append(f"{row.get('s','')}{row.get('y','')}{row.get('p','')} 保費多次大降")
    if o and o.get('t'):
        for r in o['t']:
            for k,v in (r.get('v') or {}).items():
                if k not in list('123456') or not isinstance(v,(int,float)) or v<=0: iss.append('職業費率格式'); break
                cells.append(v)
    # 抽查：數字要能在原文找到（掃描檔除外）
    if not m['scan'] and cells:
        txt=open(m['txt']).read()
        samp=random.sample(cells,min(12,len(cells)))
        miss=[v for v in samp if not num_in_txt(v,txt)]
        if len(miss)>len(samp)*0.25: iss.append(f'抽查 {len(samp)} 格有 {len(miss)} 格在原文找不到，例 {miss[:3]}')
    if iss and i in ACC: iss=[]
    res[i]=('ok' if not iss else 'qa',('；'.join(dict.fromkeys(iss)))[:300])
from collections import Counter
print(Counter(v[0] for v in res.values()))
for i,(k,w) in sorted(res.items()):
    if k!='ok': print(k,i,items[i]['name'][:30],'|',w[:160])
json.dump({str(i):v for i,v in res.items()},open(f'{W}/qa.json','w'),ensure_ascii=False,indent=1)
if APPLY:
    today=datetime.date.today().isoformat(); shards={}
    for i,(k,w) in res.items():
        if k!='ok': continue
        R=json.load(open(f'{W}/out/{i}.json')); n=i//200
        if n not in shards: shards[n]=json.load(open(f'r/{n}.json')) if os.path.exists(f'r/{n}.json') else {}
        rec={'u':R.get('u',''),'b':R['b'],'c':[{'s':r.get('s',''),'y':r.get('y',''),'p':r.get('p',''),'g':'','k':'','h':'保發中心費率表','a':r['a']} for r in R.get('c') or []],'ok':True,'src':'tii'}
        if R.get('o'): rec['o']=R['o']
        if R.get('note'): rec['n']=R['note']
        shards[n][str(i)]=rec
        P[i][10]=1
    for n,d in shards.items(): json.dump(d,open(f'r/{n}.json','w'),ensure_ascii=False,separators=(',',':'))
    json.dump(P,open('policies.json','w'),ensure_ascii=False,separators=(',',':'))
    T=json.load(open('ops/tickets.json'))
    for t in T['tickets']:
        r=res.get(t['i'])
        if not r: continue
        if r[0]=='ok':
            t['need']=[x for x in t['need'] if x!='費率']; t['stage']='已上線' if not t['need'] else '待整理'
            t['log'].append({'d':today,'by':'費率整理員','msg':'費率表已依保發中心官方 PDF 整理上線'})
        else:
            t['stage']='待覆核'; t['log'].append({'d':today,'by':'資料驗收員','msg':('整理失敗：' if r[0]=='fail' else '驗收未通過：')+r[1][:120]})
    json.dump(T,open('ops/tickets.json','w'),ensure_ascii=False,indent=0)
    print('已合併',sum(1 for v in res.values() if v[0]=='ok'))
