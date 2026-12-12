# 產生儲蓄險排行用的精簡資料 v/rank.json：只收「現售、可試算」商品，只留計算需要的欄位
import json,glob
R=json.load(open('v/list.json'))['rows']; cur={r[6] for r in R if r[5]=='未停售' and r[8]==1}
drop={'arts','pct','en','svRaw'}
out={}
for f in sorted(glob.glob('v/b/*.json')):
    for pid,d in json.load(open(f)).items():
        if pid in cur: out[pid]={k:v for k,v in d.items() if k not in drop}
json.dump(out,open('v/rank.json','w'),ensure_ascii=False,separators=(',',':'))
print('排行商品',len(out))
