// 發佈前瘦身：把要發佈的檔案複製到 _site，壓縮網頁裡的程式與樣式（原始檔不動）。
// 用法：node tools/build_site.mjs。任何一步失敗就改用沒壓縮的原檔，網站照常發佈。
import fs from 'node:fs';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
const OUT = '_site', SKIP = new Set(['.git', '.github', 'node_modules', 'tools', 'ops', OUT]);
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT);
for (const f of fs.readdirSync('.')) if (!SKIP.has(f) && !f.endsWith('.md')) fs.cpSync(f, `${OUT}/${f}`, { recursive: true });
const min = (code, loader) => execFileSync('npx', ['--yes', 'esbuild@0.21.5', '--minify', '--charset=utf8', '--log-level=error', `--loader=${loader}`], { input: code, maxBuffer: 1 << 28 }).toString().trim();
const safe = (name, fn) => { try { fn(); } catch (e) { console.log('::warning::' + name + ' 壓縮失敗，改用原檔：' + String(e.message).slice(0, 200)); } };
safe('index.html', () => {
  const src = fs.readFileSync('index.html', 'utf8'); let n = 0;
  const out = src.replace(/<(script|style)(\s[^>]*)?>([\s\S]*?)<\/\1>/g, (all, tag, attr = '', body) => {
    if (!body.trim() || /\bsrc=|type=/.test(attr)) return all;
    const m = min(body, tag === 'script' ? 'js' : 'css');
    if (!m) throw new Error('壓縮後是空的');
    if (tag === 'script') new vm.Script(m);
    n++; return `<${tag}${attr}>${m}</${tag}>`;
  });
  const cnt = (t) => (t.match(/<script/g) || []).length;
  if (n < 4 || cnt(out) !== cnt(src) || out.length < src.length * 0.4) throw new Error('結果異常');
  fs.writeFileSync(`${OUT}/index.html`, out); console.log('index.html', src.length, '→', out.length, '段數', n);
});
for (const f of ['sp.js', 'asset.js', 'snap.js', 'data/big.js']) safe(f, () => {
  const src = fs.readFileSync(f, 'utf8'), m = min(src, 'js'); new vm.Script(m); if (m.length < src.length * 0.3) throw new Error('結果異常');
  fs.writeFileSync(`${OUT}/${f}`, m); console.log(f, src.length, '→', m.length);
});
