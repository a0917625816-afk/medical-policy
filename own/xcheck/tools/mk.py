import json,sys
s=json.load(open('/home/claude/mp-own/own/xcheck/sample.json'));pr=json.load(open('/home/claude/mp-own/own/xcheck/presets.json'))
C=[]
for p in s:
  cfg={'s':p.get('sex','男'),'age':p.get('age',35)}
  if p.get('plan'): cfg['plan']=p['plan']
  if p.get('amt'): cfg['amt']=p['amt']
  for q in pr:
    if q['k']=='target': q['S']['tx']='target'
    C.append({'id':f"{p['i']}:{q['k']}",'i':p['i'],'cfg':cfg,'S':q['S']})
json.dump(C,open('/tmp/xc/cases.json','w'),ensure_ascii=False)
