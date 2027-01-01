#!/bin/bash
# 每次上線前只跑這一支：全站普查＋121 項理賠＋跨頁一致。任何一項沒過就不能上線。
cd "$(dirname "$0")/.."; curl -s -o /dev/null localhost:8765 || (setsid python3 -m http.server 8765 >/dev/null 2>&1 &); sleep 1; F=0
node tools/audit/full.js /tmp/full.json 2>/dev/null | grep "│\|NG\|待補"; [ "${PIPESTATUS[0]}" = 0 ] || F=1
N=$(node tools/claim/check.js 2>/dev/null | tee /tmp/claim.log | grep -c "^ *OK"); grep "NG" /tmp/claim.log && F=1; echo "理賠檢查 通過 $N"
node tools/consist/check.js > /tmp/consist.log 2>/dev/null || F=1; grep "^NG" /tmp/consist.log; echo "跨頁檢查 通過 $(grep -c '^OK' /tmp/consist.log)"
python3 tools/qa_rates.py --gate | tail -2; [ "${PIPESTATUS[0]}" = 0 ] || F=1
[ $F = 0 ] && echo "全部通過，可以上線" || echo "沒有全過，不能上線"; exit $F
