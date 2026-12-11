# 從條款全文整理建議書「啟動條件」要用的各家差異，輸出 sp_terms.json
# 長照：ADL 幾項、持續期、等待期、CDR 門檻；重大傷病：是否依健保重大傷病證明、排除項目；重大疾病：條款列的疾病
import json,re,os
P=json.load(open('policies.json'))
CN={'一':1,'二':2,'兩':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9,'十':10}
def num(s):
    if s.isdigit(): return int(s)
    if s in CN: return CN[s]
    n=0;cur=0
    for ch in s:
        if ch in CN and ch!='十': cur=CN[ch]
        elif ch=='十': n+=(cur or 1)*10; cur=0
        elif ch=='百': n+=(cur or 1)*100; cur=0
    return n+cur
D='[0-9一二三四五六七八九十百兩]+'
EXCL=['遺傳性凝血因子缺乏','先天性新陳代謝異常','先天性畸形','先天性免疫不全','職業病','先天性肌肉萎縮','外皮之先天畸形','早產兒','慢性精神病','罕見疾病','燒燙傷','漢生病']
MAJ7=['急性心肌梗塞','冠狀動脈繞道手術','末期腎病變','腦中風後障礙','癌症','癱瘓','重大器官移植']
out={}
for i,p in enumerate(P):
    if p[2] not in (5,6,7,8): continue
    f=f'clauses/{i}.txt'
    if not os.path.exists(f): continue
    t=re.sub(r'\s+','',open(f,errors='ignore').read())
    r={}
    m=re.search(r'(等待期間?|觀察期間?)[^。；]{0,50}?('+D+')日',t) or re.search(r'契約生效日起[^。；]{0,20}?持續有效('+D+')日',t)
    if m: r['wait']=num(m.groups()[-1])
    if p[2] in (7,8):
        m=re.search(r'(六項|6項)[^。]{0,80}?(?:其中|任)?('+D+')項[（(]?含[)）]?以上',t) or re.search(r'('+D+')項[（(]?含[)）]?以上[^。]{0,20}?(障礙|無法自理|需他人)',t)
        if m:
            v=num(m.groups()[-1] if m.lastindex==2 and not m.group(m.lastindex).startswith(('障','無','需')) else m.group(1)) if False else None
        m1=re.search(r'(六項|6項)[^。]{0,80}?(?:其中|任)?('+D+')項[（(]?含[)）]?以上',t)
        m2=re.search(r'('+D+')項[（(]?含[)）]?以上[^。]{0,20}?(障礙|無法自理|需他人)',t)
        a=num(m1.group(2)) if m1 else (num(m2.group(1)) if m2 else 0)
        if 1<=a<=6: r['adl']=a
        m=re.search(r'臨床失智評估量表[^。]{0,60}?('+D+r'(?:\.\d)?)分',t)
        if m:
            try: r['cdr']=float(m.group(1)) if re.match(r'[0-9.]+$',m.group(1)) else num(m.group(1))
            except: pass
        m=re.search(r'(?:長期照(?:顧|護)|長期看護)[^。]{0,120}?持續(?:達|超過|逾)?('+D+')日',t) or re.search(r'(?:免責期間?|觀察期間?)[^。；]{0,30}?('+D+')日',t)
        if m:
            c=num(m.group(1))
            if c in (30,60,90,120,180): r['cont']=c
        m=re.search(r'(?:長期照(?:顧|護)|長期看護|臨床失智|失能)[^。]{0,120}?持續(?:至少|達)?('+D+')個月',t)
        if m and 'cont' not in r:
            c=num(m.group(1))
            if 1<=c<=12: r['contM']=c
        if 'cdr' not in r:
            m=re.search(r'(?:臨床失智|CDR)[^。]{0,60}?(中度|重度|二分|2分)',t)
            if m: r['cdr']=3 if m.group(1)=='重度' else 2
        r['ltc']=1 if re.search(r'長期照(顧|護)狀態|長期看護狀態',t) else 0
        m=re.search(r'失能程度表[^。]{0,40}?第('+D+')級至第('+D+')級',t)
        if m: r['dis']=[num(m.group(1)),num(m.group(2))]
    if p[2] in (5,6):
        r['nhi']=1 if re.search(r'全民健康保險重大傷病範圍|重大傷病證明',t) else 0
        ex=[e for e in EXCL if re.search(e+r'[^。]{0,4}',t[t.find('不包括') if '不包括' in t else 0:][:3000]) ] if r['nhi'] and '不包括' in t else []
        if ex: r['ex']=ex
        L=[x for x in MAJ7 if x in t]
        if len(L)>=4: r['maj']=L
        m=re.search(r'特定傷病[^。]{0,30}?(?:共|計)?('+D+')項',t)
        if m and 5<=num(m.group(1))<=60: r['sp']=num(m.group(1))
    if len(r)>(1 if 'ltc' in r else 0): out[i]=r
json.dump(out,open('sp_terms.json','w'),ensure_ascii=False,separators=(',',':'))
import collections
print('件數',len(out))
for k in ['wait','adl','cont','cdr','nhi','maj','ex','dis','sp']:
    print(k,collections.Counter(str(v.get(k)) for v in out.values() if k in v).most_common(6))
