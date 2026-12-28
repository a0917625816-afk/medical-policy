# 產生 office/data.json：AI 虛擬辦公室各分頁用的資料（總覽、新上架、停售、巡查、工作紀錄、報告）
# 用法（在儲存庫根目錄）：python3 tools/office_data.py
# 資料全部來自本儲存庫：policies.json、v/list.json、v/decl.json、stop.json、stop_log.md、ops/*.json、git 紀錄
import json, re, subprocess, datetime, collections, os

TZ = datetime.timezone(datetime.timedelta(hours=8))
today = datetime.datetime.now(TZ).date()
DAYS = 90
cut = today - datetime.timedelta(days=DAYS)

def roc(s):
    s = (s or '').strip()
    if not re.fullmatch(r'\d{7}', s): return ''
    return '%04d-%s-%s' % (int(s[:3]) + 1911, s[3:5], s[5:7])

html = open('index.html', encoding='utf-8').read()
CO = json.loads(re.search(r'const CO = (\{.*?\});', html).group(1))
TYPES = dict((int(k), n) for k, n in re.findall(r'\{k:(\d+),n:"([^"]+)"', html))
P = json.load(open('policies.json', encoding='utf-8'))
SV = json.load(open('v/list.json', encoding='utf-8'))
STOP = json.load(open('stop.json', encoding='utf-8'))
STOP.pop('_doc', None)

def coname(co, name):
    m = re.match(r'^(.{2,8}?(?:人壽|產物|產險|郵政))', name or '')
    return m.group(1) if m else CO.get(co, co)

def cat(co, k):
    if co < '200': return '產險'
    return '壽險儲蓄' if k == 15 else '醫療健康'

def stopped(co, lastid, codes):
    o = STOP.get('id:' + lastid)
    if o: return o['st']
    for c in codes:
        o = STOP.get(co + '|' + c)
        if o: return o['st']
    return ''

bycode, byid = {}, {}
new, seen = [], set()
tot = collections.Counter(); on = collections.Counter(); catn = collections.Counter(); caton = collections.Counter()
for r in P:
    co, name, k = r[0], r[1], r[2]
    vs = [v.split(',') for v in r[6].split(';') if v]
    codes = (r[7] or '').split()
    for c in codes: bycode[co + '|' + c] = name
    for v in vs: byid[v[0]] = name
    last = vs[-1] if vs else ['', '', '']
    st = stopped(co, last[0], codes)
    for v in vs[:-1]:  # 與主站相同：任何一個版本被停售清單點名都算
        o = STOP.get('id:' + v[0])
        if o and st != 'stop': st = o['st']
    # 與 index.html 相同的現售規則：沒有停售日、開賣日在 105 年以後、沒有停售或待確認標示
    live = len(last) > 2 and last[2] == '' and int(last[1] or 0) >= 1050101 and st == '' and (len(r) <= 13 or r[13] not in (1, 2))
    tot[co] += 1; catn[cat(co, k)] += 1
    if live: on[co] += 1; caton[cat(co, k)] += 1
    d0, d1 = roc(vs[0][1]) if vs else '', roc(last[1])
    kind = '新商品' if d0 and d0 >= str(cut) else ('改版' if d1 and d1 >= str(cut) and live else '')
    if kind:
        seen.add(last[0])
        new.append({'d': d0 if kind == '新商品' else d1, 'co': coname(co, name), 'n': name, 't': TYPES.get(k, ''), 'c': cat(co, k), 'k': kind, 'code': ' '.join(codes)})

savon = 0
for r in SV['rows']:
    live = r[5] == '未停售'
    if live:
        co = str(r[6])[:3]
        st = stopped(co, str(r[6]), re.split(r'[\/、 ]', str(r[9] or '')))
        if st == 'stop': live = False
    savon += live
    byid.setdefault(str(r[6]), r[1])
    if r[4] and r[4] >= str(cut) and r[6] not in seen:
        seen.add(r[6])
        new.append({'d': r[4], 'co': r[0], 'n': r[1], 't': r[3] + ('・' + r[2] if r[2] != '台幣' else ''), 'c': '壽險儲蓄', 'k': '新商品', 'code': r[9] or ''})
new.sort(key=lambda x: (x['d'], x['co']), reverse=True)

stops = []
for key, x in STOP.items():
    if key.startswith('id:'):
        pid = key[3:]; co = pid[:3]; name = x.get('name') or byid.get(pid, '')
    else:
        co = key.split('|')[0]; name = x.get('name') or bycode.get(key, '') or key.split('|')[1]
    src = re.sub(r'https?://\S+', '', x.get('src', '')).replace('（）', '').strip(' ，；')
    stops.append({'st': x['st'], 'e': roc(x.get('e', '')), 'u': x.get('upd', ''), 'co': coname(co, name), 'n': name, 'src': src[:70]})
stops.sort(key=lambda x: (x['u'], x['e'], x['n']), reverse=True)

log = []
if os.path.exists('stop_log.md'):
    for sec in open('stop_log.md', encoding='utf-8').read().split('\n## ')[1:]:
        lines = sec.strip().split('\n')
        m = re.match(r'(\d{4}-\d{2}-\d{2})\s*(.*)', lines[0])
        if not m: continue
        body = [l.strip() for l in lines[1:] if l.strip()]
        def pick(tag):
            for l in body:
                if l.startswith('**' + tag):
                    return re.sub(r'^\*\*[^*]*\*\*[：:]?', '', l).strip(' 。')[:110] or '見紀錄'
            return ''
        cos = [re.match(r'- ([^：(（]+)', l).group(1) for l in body if re.match(r'- [^：]+[（(]\d{3}[)）]：', l)]
        log.append({'d': m.group(1), 'cos': cos, 'stop': pick('新增 stop'), 'check': pick('新增 check'), 'rm': pick('移除')})

work = []
try:
    out = subprocess.run(['git', 'log', '-90', '--format=%ad|%s', '--date=short'], capture_output=True, text=True).stdout
    for l in out.strip().split('\n'):
        if '|' in l:
            d, s = l.split('|', 1); work.append({'d': d, 's': s[:160]})
except Exception: pass

def jl(p, dflt):
    try: return json.load(open(p, encoding='utf-8'))
    except Exception: return dflt
qa = jl('ops/qa_rates.json', {})
tk = jl('ops/tickets.json', {})
decl = jl('v/decl.json', {})
stages = collections.Counter(t['stage'] for t in tk.get('tickets', []))
dco = decl.get('co', {})
byco = sorted(((CO.get(c, c), tot[c], on[c]) for c in tot), key=lambda x: -x[2])[:14]
newc = collections.Counter(x['c'] for x in new)

data = {
    'upd': str(today), 'days': DAYS,
    'sum': {
        'pol': len(P), 'on': sum(on.values()), 'sav': len(SV['rows']), 'savOn': savon, 'savUpd': SV.get('upd', ''),
        'stop': sum(1 for s in stops if s['st'] == 'stop'), 'check': sum(1 for s in stops if s['st'] == 'check'),
        'new': len(new), 'newc': dict(newc), 'cat': dict(catn), 'catOn': dict(caton),
        'qa': {'d': qa.get('date', ''), 'checked': qa.get('checked', 0), 'flagged': qa.get('flagged', 0)},
        'tk': dict(stages), 'tkUpd': tk.get('updated', ''),
        'decl': {'upd': decl.get('upd', ''), 'n': len(dco), 'late': [k for k, v in dco.items() if v.get('ym', '') < str(today)[:7]]},
        'patrol': log[0]['d'] if log else '', 'byco': byco,
    },
    'new': new, 'stop': stops, 'log': log[:12], 'work': work,
    'reports': jl('ops/reports.json', []),
    'found': jl('ops/new_found.json', []),
    'site': jl('ops/site_check.json', {}),
}
os.makedirs('office', exist_ok=True)
json.dump(data, open('office/data.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(json.dumps(data['sum'], ensure_ascii=False))
print('新上架', len(new), '停售清單', len(stops), '巡查', len(log), '工作紀錄', len(work), '位元組', os.path.getsize('office/data.json'))
