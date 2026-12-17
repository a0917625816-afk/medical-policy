"""把 Claude 研究員查好的壽險給付（/home/claude/work/life/outNN.json）檢查後併進網站資料。
用法：python3 tools/life_merge.py [--dry] [--skip=i,i,...]"""
import json, os, re, sys, glob
H = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = '/home/claude/work/life'
FC = {'一般身故', '失能', '意外身故', '意外失能', '重大燒燙傷', '長期照護', '重大疾病', '特定傷病', '癌症身故', '其他'}
BAN = re.compile(r'通常|一般而言|大概|可能|推測|理論上|應該')
dry = '--dry' in sys.argv
skip = set()
for a in sys.argv:
    if a.startswith('--skip='): skip = {int(x) for x in a[7:].split(',') if x}
P = json.load(open(os.path.join(H, 'policies.json')))
want = {}
for f in sorted(glob.glob(W + '/in*.json')):
    for r in json.load(open(f)): want[r['i']] = r
res, rep = {}, {'found': 0, 'partial': 0, 'missing': 0, 'bad': [], 'nofile': []}
for f in sorted(glob.glob(W + '/in*.json')):
    o = f.replace('/in', '/out')
    if not os.path.exists(o): rep['nofile'].append(os.path.basename(o)); continue
    try: L = json.load(open(o))
    except Exception as e: rep['bad'].append(f'{os.path.basename(o)} JSON 錯誤 {e}'); continue
    for x in L:
        i = x.get('i')
        if i not in want: rep['bad'].append(f'{i} 不在清單'); continue
        st = x.get('status', 'missing'); ben = x.get('ben') or []
        probs = []
        if st != 'missing':
            if not x.get('src'): probs.append('沒有來源')
            if not ben: probs.append('沒有給付項目')
            for b in ben:
                if not b.get('n') or not b.get('r'): probs.append(f'項目缺名稱或公式 {b.get("n")}')
                if b.get('fc') not in FC: probs.append(f'類別不合法 {b.get("fc")}')
                if BAN.search(json.dumps(b, ensure_ascii=False)): probs.append(f'有模糊字眼 {b.get("n")}')
        if probs: rep['bad'].append(f'{i} {want[i]["name"][:20]}：' + '；'.join(probs[:3])); continue
        rep[st] = rep.get(st, 0) + 1
        if st != 'missing' and i not in skip: res[i] = x
print(json.dumps({k: (v if not isinstance(v, list) else len(v)) for k, v in rep.items()}, ensure_ascii=False))
for b in rep['bad'][:40]: print('  ✗', b)
if rep['nofile']: print('  還沒交：', ' '.join(rep['nofile']))
if dry: sys.exit()
by = {}
for i, x in res.items(): by.setdefault(i // 200, []).append((i, x))
for n, L in by.items():
    fn = os.path.join(H, f'd/{n}.json'); raw = open(fn).read(); D = json.loads(raw)
    for i, x in L:
        D[str(i)] = {'items': x.get('items') or [b['n'] for b in x['ben']], 'facts': x.get('facts') or [],
                     'ben': [{'n': b['n'], 'r': b['r'] if isinstance(b['r'], list) else [b['r']], 'd': b.get('d', ''), 's': [], '_padd': 1, 'fc': b['fc']} for b in x['ben']],
                     'good': [], 'care': [], 'excl': [], 'cl': 1, 'src': x.get('src', []), 'todo': x.get('todo') or []}
        P[i][8] = 1
    json.dump(D, open(fn, 'w'), ensure_ascii=False, separators=(',', ':') if not raw.startswith('{\n') else None)
json.dump(P, open(os.path.join(H, 'policies.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('已併入', len(res), '張')
