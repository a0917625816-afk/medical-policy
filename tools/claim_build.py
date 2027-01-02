"""理賠小助手：把 ops/claim/data/*.json 組成網頁用的 claims/all.json，並產生進度總表 claim-progress.html。
資料有改就跑：python3 tools/claim_build.py"""
import json,glob,os,re,datetime
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(H)
T=["住院","手術","癌症","意外","重大傷病","身故"]
CO=json.loads(re.search(r'const CO = (\{.*?\});',open('index.html',encoding='utf-8').read()).group(1))
P=json.load(open('policies.json')); have=sorted({p[0] for p in P})
D={os.path.basename(f)[:-5]:json.load(open(f)) for f in glob.glob('ops/claim/data/*.json')}
SV=["受益人變更","基本資料變更","復效","解約","補發保單","繳費","保單借款","投保體檢"]
S={os.path.basename(f)[:-5]:json.load(open(f)) for f in glob.glob('ops/claim/svc/*.json')}
# 內部作業用語不上網站：整句拿掉；網址改由「出處」呈現
PRIV=re.compile(r'被擋|阻擋|任務|robots|抓不到|抓取|讀不到|讀取|未讀|沒讀到|讀得到|只讀到|人工|瀏覽器|打不開|開不了|待確認|原寫|拿掉|待補|稽查|逐欄|本格|此格|此欄|原表|JavaScript|沒載入|錯位|File/|下架')
def pub(L):
    o=[]
    for n in L or []:
        if PRIV.search(n): continue
        n=re.sub(r'[（(]?\s*(?:線上批改網址)?：?https?://[^\s）)]+\s*[）)]?','',n).rstrip('：，; ')
        if len(n)>3 and n not in o: o.append(n)
    return o
out={}; rows=[]
for c in have:
    d=D.get(c)
    if d and d.get('same'): out[c]={"same":d['same'],"n":d.get('name') or CO.get(c,c)}; d=dict(D[d['same']])
    elif d:
        o={"n":d.get('name') or CO.get(c,c),"k":"產" if c[0]=="1" else "壽","aka":[a for a in (d.get('aka') or []) if a],"tel":d.get('tel') or "","chk":d.get('checked') or "",
           "src":[{"t":s.get('t',''),"u":s.get('u',''),"upd":s.get('upd','')} for s in d.get('src',[])],
           "forms":[{"t":f.get('t',''),"u":f.get('u','')} for f in d.get('forms',[]) if f.get('u')],"ty":{}}
        if CO.get(c) and CO[c]!=o["n"] and CO[c] not in o["aka"]: o["aka"].append(CO[c])
        if d.get('succ'): o["succ"]=d['succ']; o["sn"]=d.get('succ_note') or ""; o["ss"]=d.get('succ_src') or ""
        for t in T:
            x=d.get('types',{}).get(t) or {}
            o["ty"][t]={"st":x.get('st','待補'),"d":x.get('docs',[]),"n":pub(x.get('notes',[])),"s":x.get('src',0)}
            if x.get('lim'): o["ty"][t]["lim"]=1
        sd=S.get(c)
        if sd and not d.get('succ'):
            o["ssrc"]=[{"t":x.get('t',''),"u":x.get('u',''),"upd":x.get('upd','')} for x in sd.get('src',[])]
            o["sforms"]=[{"t":f.get('t',''),"u":f.get('u','')} for f in sd.get('forms',[]) if f.get('u')]
            o["sv"]={t:{"st":(sd.get('topics',{}).get(t) or {}).get('st','待補'),"d":(sd.get('topics',{}).get(t) or {}).get('docs',[]),"n":pub((sd.get('topics',{}).get(t) or {}).get('notes',[])),"s":(sd.get('topics',{}).get(t) or {}).get('src',0)} for t in SV}
        out[c]=o
    r={"co":c,"name":(d or {}).get('name') or CO.get(c,c),"old":CO.get(c,''),"kind":"產險" if c[0]=="1" else "壽險","succ":(d or {}).get('succ') or "","chk":(d or {}).get('checked') or ""}
    for t in T:
        x=((d or {}).get('types',{}).get(t) or {}); r[t]="看承接公司" if r["succ"] else x.get('st','未開始'); r[t+'_l']=bool(x.get('lim'))
    for t in SV:
        r[t]="看承接公司" if r["succ"] else ((S.get(c) or {}).get('topics',{}).get(t) or {}).get('st','待補')
    rows.append(r)
today=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).strftime('%Y-%m-%d')
json.dump({"at":today,"types":T,"co":out},open('claims/all.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
n=len(rows)*len(T); cnt=lambda s:sum(r[t]==s for r in rows for t in T)
col={"看承接公司":"#4a6fa5","完成":"#1d7a46","待補":"#b3541e","不適用":"#777","未開始":"#b9b3a8"}
h=f'''<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>業務小助手 進度總表</title>
<style>body{{font:16px/1.6 "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif;margin:0;padding:16px;background:#fff8ee;color:#3a2a1c}}h1{{font-size:1.3rem;margin:0 0 4px}}.sum{{margin:0 0 14px}}.w{{overflow:auto;max-height:82vh;background:#fff;border-radius:14px;box-shadow:0 2px 10px rgba(0,0,0,.06)}}table{{border-collapse:collapse;width:100%;min-width:660px}}th,td{{padding:8px 10px;border-bottom:1px solid #eee3d2;text-align:center;white-space:nowrap}}th:first-child,td:first-child{{text-align:left;position:sticky;left:0;background:#fff;white-space:normal;min-width:120px}}thead th{{background:#fbefdc;position:sticky;top:0;z-index:2}}thead th:first-child{{background:#fbefdc;z-index:3}}small{{color:#8a7a66;display:block}}a{{color:#8a4b12}}</style>
<h1>理賠小助手 進度總表</h1><p class="sum">共 {len(rows)} 家 × {len(T)} 種＝{n} 格：完成 {cnt("完成")}、待補 {cnt("待補")}、不適用 {cnt("不適用")}、已停業看承接公司 {cnt("看承接公司")}。更新：{today}　<a href="./">回網站</a></p>
<div class="w"><table><thead><tr><th>公司</th>{"".join(f"<th>{t}</th>" for t in T)}<th>查證日</th></tr></thead><tbody>'''
for r in rows:
    nm=r["name"]+(f'（原{r["old"]}）' if r["old"] and r["old"][:2]!=r["name"][:2] else '')
    h+=f'<tr><td>{nm}<small>{r["kind"]}{("・由 "+r["succ"]+" 承接") if r["succ"] else ""}</small></td>'+"".join(f'<td><b style="color:{col[r[t]]}">{r[t]}{"※" if r[t+"_l"] else ""}</b></td>' for t in T)+f'<td>{r["chk"] or "—"}</td></tr>'
h+='</tbody></table></div>'
cs=lambda x:sum(r[t]==x for r in rows for t in SV)
h+=f'<h1 style="margin-top:22px">保單服務 進度總表</h1><p class="sum">共 {len(rows)} 家 × {len(SV)} 項＝{len(rows)*len(SV)} 格：完成 {cs("完成")}、待補 {cs("待補")}、不適用 {cs("不適用")}、已停業看承接公司 {cs("看承接公司")}。</p><div class="w"><table><thead><tr><th>公司</th>{"".join(f"<th>{t}</th>" for t in SV)}</tr></thead><tbody>'
for r in rows:
    h+=f'<tr><td>{r["name"]}<small>{r["kind"]}</small></td>'+"".join(f'<td><b style="color:{col.get(r[t],"#b3541e")}">{r[t]}</b></td>' for t in SV)+'</tr>'
h+='</tbody></table></div><p><small>「待補」＝官網還找不到或還沒逐字核對，不拿別家資料套用。「完成※」＝依特定商品的條款整理，其他商品要對照保單條款。已停業的公司列出承接公司，理賠向承接公司申請。「不適用」＝這家公司沒有這類商品。資料只取自各保險公司官網、保發中心公開的各家條款、金管會與保險安定基金。</small></p></html>'
open('claim-progress.html','w',encoding='utf-8').write(h)
print(len(rows),n,cnt("完成"),cnt("待補"),cnt("看承接公司"),"｜服務",cs("完成"),cs("待補"),cs("不適用"),os.path.getsize('claims/all.json'))
