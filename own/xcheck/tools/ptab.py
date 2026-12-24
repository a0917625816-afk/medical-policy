import re,sys,json
def parse(path,start,end):
  L=open(path).read().split('\n')
  # find section lines
  s=next(i for i,l in enumerate(L) if l.strip().startswith(start))
  e=next((i for i,l in enumerate(L) if i>s and l.strip().startswith(end)),len(L)) if end else len(L)
  out={}
  pat=re.compile(r'(?:(?<=\s)|^)(\d{1,4})\s+(\S[^\n]*?)\s{2,}(\d{1,3}(?:\.\d+)?)(?=\s|$)')
  for l in L[s:e]:
    for m in pat.finditer(l.strip()):
      no,name,v=int(m.group(1)),re.sub(r'\s+',' ',m.group(2)).strip(),float(m.group(3))
      if no not in out: out[no]=(name,v)
  return out
if __name__=='__main__':
  o=parse(sys.argv[1],sys.argv[2],sys.argv[3] if len(sys.argv)>3 else None)
  print(len(o),max(o) if o else 0)
  miss=[n for n in range(1,max(o)+1) if n not in o]; print('missing nos',len(miss),miss[:60])
