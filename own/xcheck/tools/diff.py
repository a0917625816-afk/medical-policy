import json,sys
a={x['c']:x for x in json.load(open(sys.argv[1]))}; b={x['c']:x for x in json.load(open(sys.argv[2]))}
n=0
for k in a:
  if a[k].get('total')!=b[k].get('total'): n+=1; print(k,a[k].get('total'),'→',b[k].get('total'), '|', '; '.join(f"{r[0]}:{r[1]}" for r in b[k].get('rows',[]))[:200])
print('變動',n)
