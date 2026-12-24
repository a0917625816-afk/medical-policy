import json,sys
c=json.load(open('/home/claude/mp-own/own/xcheck/compare.json')); r={x['c']:x for x in json.load(open(sys.argv[1]))}
ids=sys.argv[2].split(',') if len(sys.argv)>2 else None
for x in c:
  if ids and str(x['i']) not in ids: continue
  t=r[f"{x['i']}:{x['k']}"]['total']; v=[x['A'],x['B'],x['C']]
  flag='一致' if v.count(t)>=2 else '異'
  if ids or flag=='異': print(x['i'],x['k'],'舊',x['engine'],'新',t,'驗',v,flag,x['cat'])
