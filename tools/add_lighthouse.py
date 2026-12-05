# 從燈塔商品資料補進網站缺少的商品（不含投資型）。只新增到 policies.json 尾端，不動既有序號。
import json,re,sys,collections,unicodedata
MISS=sys.argv[1]
h=open('index.html').read(); CO=json.loads(re.search(r'const CO = (\{.*?\});',h).group(1))
inv={v:k for k,v in CO.items()}; inv.update({'凱基人壽':'205','國泰產物':'115','安達產物':'132','郵政簡易人壽':'220'})
P=json.load(open('policies.json')); V=json.load(open('v/list.json')); STOP=json.load(open('stop.json'))
m=json.load(open(MISS))
def roc(d):
    if not d or d.startswith('1961'): return ''
    y,mo,dd=d.split('-'); return '%03d%s%s'%(int(y)-1911,mo,dd)
def rocs(t):
    x=re.match(r'\s*(\d+)/(\d+)/(\d+)',t); return '%03d%02d%02d'%tuple(map(int,x.groups())) if x else ''
def typ(cat,n):
    if cat in('壽險','儲蓄險'): return 15
    if '旅平' in cat or '旅平' in n or '海外' in n or '登山' in n or '海域' in n: return 11
    if '豁免' in n: return 10
    if re.search('長期照顧|長照|長期看護|照護',n) and cat!='意外險': return 7
    if '癌' in n: return 4
    if '重大傷病' in n: return 5
    if re.search('重大疾病|特定傷病|特定疾病|重疾',n): return 6
    if re.search('失能|殘廢|殘障',n) and not re.search('醫療',n): return 8 if cat!='意外險' else 14
    if re.search('傷害醫療|意外醫療',n): return 9
    if cat=='意外險' or re.search('傷害保險|意外',n): return 14
    if re.search('傳染|疫苗|防疫|法定',n): return 12
    if re.search('實支|實際支出|限額',n): return 1
    if '手術' in n: return 2
    if '終身醫療' in n: return 3
    if re.search('日額|住院',n): return 0
    if cat=='其他':
        if re.search('壽險|年金|終身保險|養老|分紅|增額|還本|萬能',n): return 15
        if re.search('健康|醫療',n): return 13
        return None   # 批註條款等，不收
    return 13
def form(n): return 2 if re.search('附加條款|批註',n) else 1 if '附約' in n else 0
def term(n): return 1 if re.search('一年|1年期',n) else 3 if '終身' in n else 2 if '定期' in n else 0
def core(n):
    n=unicodedata.normalize('NFKC',n).replace('臺','台')
    n=re.sub(r'\((\d+|[0-9A-Z]+)\)','',n); n=re.sub(r'^(法商|統一)?.{2,6}?(人壽|產物|產險|保險)','',n,count=1)
    return re.sub(r'\s|保險|健康|\(.*?\)','',n)
OC=collections.defaultdict(set)
for p in P: OC[p[0]].add(core(p[1]))
cnt=collections.Counter(); newP=[]; newV=[]; skip=collections.Counter()
for cat,L in m.items():
    if cat=='投資型保險': continue
    for co,base,vers in L:
        c=inv.get(co)
        if not c: skip['co']+=1; continue
        n=unicodedata.normalize('NFC',vers[-1][1])
        if core(n) in OC[c]: skip['名稱近似已有']+=1; continue
        OC[c].add(core(n))
        t=typ(cat,n)
        if t is None: skip['批註等']+=1; continue
        vs=sorted(vers,key=lambda v:v[4]); vl=[]; codes=[]
        for k,v in enumerate(vs):
            s=roc(v[4]); e=rocs(v[7].split('～')[-1])
            if not e and '已停售' in v[7] and k+1<len(vs):
                ns=roc(vs[k+1][4])
                if ns:
                    import datetime
                    d=datetime.date(int(ns[:-4])+1911,int(ns[-4:-2]),int(ns[-2:]))-datetime.timedelta(days=1)
                    e='%03d%02d%02d'%(d.year-1911,d.month,d.day)
            code=(v[2] or '').replace(',','/').strip(); code='' if code=='n' else code
            for x in re.split(r'[/、\s]+',code):
                if x and x not in codes: codes.append(x)
            vl.append([code or '—',s,e])
        # 去掉完全重複
        out=[];seen=set()
        for a in vl:
            key=tuple(a)
            if key in seen: continue
            seen.add(key); out.append(a)
        last=vs[-1]; stopped=('已停售' in last[7]) or last[5] in ('停售',)
        if stopped and not out[-1][2]: out[-1][2]=''; nd=True
        else: nd=False
        i=len(P)+len(newP)
        row=[c,n,t,form(n),term(n),1 if '團體' in n else 0,';'.join(','.join(a) for a in out),' '.join(codes),0,1 if t==15 else 0,0,0,1,1 if nd else 0]
        newP.append(row); cnt[cat]+=1
        if cat=='儲蓄險' or (t==15 and re.search('利率變動|增額|還本|養老|年金|儲蓄',n)):
            cur='美元' if '美元' in n else '澳幣' if '澳幣' in n else '人民幣' if '人民幣' in n else '外幣' if '外幣' in n else '台幣'
            k='利變年金' if ('年金' in n and '利率變動' in n) else '年金' if '年金' in n else '生死合險／養老' if '養老' in n else ('利變還本終身' if '利率變動' in n else '還本終身') if '還本' in n else ('利變增額終身' if '利率變動' in n else '增額終身') if '增額' in n else '利變終身壽險' if '利率變動' in n else '終身壽險'
            def iso(r): return '%d-%s-%s'%(int(r[:-4])+1911,r[-4:-2],r[-2:]) if r else ''
            newV.append([co,n,cur,k,iso(out[0][1]),iso(out[-1][2]),'lh%d'%i,len(out),0,' '.join(codes),1 if '分紅' in n else 0])
print('新增',sum(cnt.values()),dict(cnt),'略過',dict(skip),'儲蓄清單',len(newV))
if '--write' in sys.argv:
    P.extend(newP); json.dump(P,open('policies.json','w'),ensure_ascii=False,separators=(',',':'))
    V['rows'].extend(newV); json.dump(V,open('v/list.json','w'),ensure_ascii=False,separators=(',',':'))
    print('written')
else:
    for r in newP[:5]+newP[-5:]: print(r)
    print(collections.Counter(r[2] for r in newP))
