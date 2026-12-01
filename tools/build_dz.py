"""依條款「特定傷病」定義名單，替有特定傷病給付的保單補上 dz（名單含哪些試算情境：癌／中風／心肌梗塞／意外）。
已有 dz 的不覆蓋。可重複執行。用法：python3 tools/build_dz.py d"""
import json, glob, os, re, sys
D = sys.argv[1] if len(sys.argv) > 1 else 'd'
CN = {'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9}
def cnum(n):
    n = n.replace('廿', '二十').replace('卅', '三十')
    if n == '十': return 10
    if '十' in n:
        a, b = n.split('十', 1)
        return (CN.get(a, 1) if a else 1) * 10 + (CN.get(b, 0) if b else 0)
    return CN.get(n, 0)
PATS = (r'[（(]([一二三四五六七八九十廿卅]+)[）)]「?([^：:。」]{2,26}?)」?(?:[：:]|係指|是指)', r'(?<![\d第])([一二三四五六七八九十廿卅]+)、「?([^：:。」、]{2,26}?)」?(?:[：:]|係指|是指)')
def items(t):
    t = t.replace('\n', '').replace(' ', '').replace('\u3000', '')
    m = re.search(r'特定(?:傷病|疾病)」?[，,]?(?:：|係指|是指|指)', t)
    if not m: return None
    s = t[m.start():m.start() + 30000]
    best = []
    for pat in PATS:
        runs = []; out = None; last = 0
        for mm in re.finditer(pat, s):
            v = cnum(mm.group(1))
            if v == 1 and mm.start() < 3000 and (out is None or last >= 3):
                out = [mm.group(2)]; last = 1; runs.append(out)
            elif out is not None and last < v <= last + 2: out.append(mm.group(2)); last = v
        allx = [x for r in runs if len(r) >= 3 for x in r]
        if len(allx) > len(best): best = allx
    best = [re.sub(r'第\d+頁，?共\d+頁|\x0c', '', x).split('，')[0] for x in best]
    if len(best) < 5: return None
    if any(re.search(r'係指|文件|下列|保險費', x) for x in best): return None
    if sum(x.endswith('障礙') for x in best) >= 3: return None
    return best
def tags(names):
    s = '、'.join(names); tg = []
    if re.search(r'癌|惡性腫瘤', s): tg.append('癌')
    if re.search(r'腦中風|中風', s): tg.append('中風')
    if re.search(r'心肌梗塞', s): tg.append('心肌梗塞')
    if re.search(r'燒燙傷|頭部創傷|截肢|脊髓損傷|重大創傷', s): tg.append('意外')
    return tg
n = 0
for f in glob.glob(os.path.join(D, '*.json')):
    d = json.load(open(f, encoding='utf-8')); ch = False
    for i, x in d.items():
        if 'dz' in x and 'dzn' not in x: continue
        if not any(re.search(r'特定傷病|特定疾病', b.get('n', '')) and '重大' not in b.get('n', '') for b in x.get('ben', [])): continue
        p = f'clauses/{i}.txt'
        if not os.path.exists(p): continue
        nm = items(open(p, encoding='utf-8').read())
        if not nm: continue
        x['dz'] = tags(nm); x['dzn'] = nm; ch = True; n += 1
    if ch: json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('dz added', n)

# 更新資料檔版本號（內容沒變就不用重新下載）
import subprocess as _sp, os as _os
_sp.run(["python3",_os.path.join(_os.path.dirname(_os.path.abspath(__file__)),"stamp.py")])
