"""把 GPT 查到的商品代號（附官網來源）補進 policies.json 第 8 欄（只補原本沒有代號的）。
用法：python3 tools/apply_codes.py 代號.json   （格式：[[id,代號,來源網址],...]）"""
import json,re,sys,os
H=os.path.dirname(os.path.abspath(__file__)); PJ=os.path.join(H,'..','policies.json')
P=json.load(open(PJ,encoding='utf-8')); A=json.load(open(sys.argv[1],encoding='utf-8'))
OK=re.compile(r'https?://([^/]*\.)?(taiwanlife|skl|pcalife|prudential|cathaylife|cathay-ins|kgilife|chinalife|nanshanlife|nanshan|fubon|fubonlife|transglobe|mli|farglory|fglife|hontai|firstlife|chubb|yuantalife|cardif|bnpparibas|tcb-life|tcblife|aia|allianz|twfhclife|bot|post|kuohua|tii)\.(com|org|gov)(\.tw)?(/|$)',re.I)
CODE=re.compile(r'^[A-Za-z0-9][A-Za-z0-9\-]{0,11}$')
n=bad=0; seen=set()
for i,c,u in A:
  i=int(i)
  if i in seen or not (0<=i<len(P)) or P[i][7]: continue
  cs=[x.strip() for x in str(c).split('/') if x.strip()]
  if not cs or any(x=='無' for x in cs): continue
  if not all(CODE.match(x) for x in cs) or not OK.match(u or ''): bad+=1; continue
  P[i][7]=' '.join(x.upper() for x in cs); seen.add(i); n+=1
json.dump(P,open(PJ,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print('補上',n,'不合格',bad)

# 更新資料檔版本號（內容沒變就不用重新下載）
import subprocess as _sp, os as _os
_sp.run(["python3",_os.path.join(_os.path.dirname(_os.path.abspath(__file__)),"stamp.py")])
