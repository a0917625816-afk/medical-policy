# 即期年金：解析保發中心「年金給付率表／費率表」(-C.pdf)，統一成「每萬元躉繳保費、每期可領多少」
# 用法：python3 tools/ann_parse.py <放 -C.pdf 的資料夾>  → 輸出 v/ann.json
import re,subprocess,sys,json,os
FQ={'年':1,'半年':2,'季':4,'月':12}
def txt(p): return subprocess.run(['pdftotext','-layout',p,'-'],capture_output=True,text=True).stdout
def num(s): return float(s.replace(',',''))
def put(out,opt,fq,sex,age,v):
    d=out.setdefault(opt,{}).setdefault(fq,{'m':{},'f':{}}); d[sex].setdefault(age,v)

def fubon(t):
    out={}
    for pg in t.split('\f'):
        if not pg.strip(): continue
        m=re.search(r'保險期間[:：]\s*(\d+)\s*年',pg); opt=f'保險期間{m.group(1)}年' if m else ''
        fq='年' if re.search(r'給付週期\s+年給付',pg) else '月'
        if '躉繳保費' in pg and '每萬' in pg: kind,per=('pay',10000)
        elif '每百元年金金額' in pg: kind,per=('cost',100)
        elif '每萬' in pg and '年金金額' in pg: kind,per=('cost',10000)
        else: continue
        for l in pg.split('\n'):
            r=re.match(r'^\s*(\d{1,3})\s+([\d,.]+)\s+([\d,.]+)\s*$',l)
            if not r: continue
            age=int(r.group(1))
            for sx,g in (('m',2),('f',3)):
                v=num(r.group(g)); pay=v if kind=='pay' else per*10000/v
                put(out,opt,fq,sx,age,pay)
    return out
def sanshang(t):
    out={}; T=None
    for l in t.split('\n'):
        if '投保年齡' in l:
            parts=re.split(r'\s*投保年齡\s*',l.strip()); T=[]
            for s in parts:
                m=re.search(r'保證(\d+)年(年|月)給付',s); T.append((f'保證{m.group(1)}年',m.group(2)) if m else None)
            continue
        r=re.match(r'^\s*([\d,]+)\s+([\d,]+)\s+(\d{1,3})\s+([\d,]+)\s+([\d,]+)\s*$',l)
        if r and T:
            age=int(r.group(3))
            for j,(a,b) in enumerate([(1,2),(4,5)]):
                if T[j]:
                    opt,fq=T[j]
                    put(out,opt,fq,'m',age,1000*10000/num(r.group(a))); put(out,opt,fq,'f',age,1000*10000/num(r.group(b)))
    return out
def farglory(t):
    out={}; mult={'年':1}
    for k,fq in (('半年','半年'),('季','季'),('月','月')):
        m=re.search(k+r'\s*給付型年金給付率\s*=\s*年給付型年金給付率\s*[×x]\s*([\d.]+)',t)
        if m: mult[fq]=float(m.group(1))
    per=1000 if '每千' in t else 10000
    for l in t.split('\n'):
        nums=re.findall(r'(\d{1,3})\s+([\d.]+)\s+([\d.]+)',l)
        for age,a,b in nums:
            if '.' not in a: continue
            for fq,mu in mult.items():
                put(out,'',fq,'m',int(age),num(a)*mu*10000/per); put(out,'',fq,'f',int(age),num(b)*mu*10000/per)
    return out
def yuanta(t):
    out={}
    for pg in t.split('\f'):
        sx='m' if '男性' in pg else 'f' if '女性' in pg else None
        if not sx: continue
        per=1000 if '每千' in pg else 10000
        for l in pg.split('\n'):
            r=re.match(r'^\s*(\d{1,3})\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*$',l)
            if r:
                for fq,g in (('年',2),('半年',3),('季',4),('月',5)): put(out,'',fq,sx,int(r.group(1)),num(r.group(g))*10000/per)
    return out
def transglobe(t):
    out={}
    for pg in t.split('\f'):
        if '年金給付率表' not in pg: continue
        m=re.search(r'（保證期間([一二三四五六七八九十\d]+)年）',pg); opt=f'保證期間{m.group(1)}年' if m else ('依條款附表保證期間' if '附表' in pg else '')
        per=1000 if '每千' in pg else 10000
        for l in pg.split('\n'):
            r=re.match(r'^\s*(\d{1,3})\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+(\d{1,3})\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*$',l)
            if r:
                for fq,g in (('年',2),('半年',3),('季',4),('月',5)):
                    put(out,opt,fq,'m',int(r.group(1)),num(r.group(g))*10000/per); put(out,opt,fq,'f',int(r.group(6)),num(r.group(g+5))*10000/per)
    return out
P={'209':fubon,'211':sanshang,'216':farglory,'261':yuanta,'264':transglobe}
def to_list(out):
    res=[]
    for opt,fqs in out.items():
        F={}
        for fq,d in sorted(fqs.items(),key=lambda x:FQ[x[0]]):
            ages=sorted(set(d['m'])|set(d['f'])); a,b=ages[0],ages[-1]
            F[fq]={'a':a,'m':[round(d['m'][i],4) if i in d['m'] else None for i in range(a,b+1)],'f':[round(d['f'][i],4) if i in d['f'] else None for i in range(a,b+1)]}
        res.append({'n':opt,'f':F})
    return res
if __name__=='__main__':
    D=sys.argv[1]; res={}
    for fn in sorted(os.listdir(D)):
        if not fn.endswith('-C.pdf'): continue
        pid=fn[:-6]; fam=P.get(pid[:3]) if pid[3:6]=='411' else None
        if not fam: continue
        res[pid]=to_list(fam(txt(os.path.join(D,fn))))
    json.dump(res,open('v/ann.json','w'),ensure_ascii=False,separators=(',',':'))
    for pid,L in res.items(): print(pid,[(o['n'],{fq:(v['a'],v['a']+len(v['m'])-1,v['m'][40-v['a']] if 0<=40-v['a']<len(v['m']) else None) for fq,v in o['f'].items()}) for o in L])
