#!/bin/bash
# 用法：npm i three esbuild 之後執行 ./build.sh 輸出檔.html
cd "$(dirname "$0")"; OUT="${1:-fire.html}"
npx esbuild view.js --bundle --minify --format=iife --outfile=/tmp/art3d.min.js --log-level=error && python3 - "$OUT" <<'P'
import sys
j=open('/tmp/art3d.min.js',encoding='utf8').read().replace('</script','<\\/script')
open(sys.argv[1],'w',encoding='utf8').write('<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>火系三階 3D</title><style>html,body{margin:0;height:100%;overflow:hidden;background:#2a1a50;font-family:system-ui,"Noto Sans TC",sans-serif}#v canvas{display:block;touch-action:none}#b{position:fixed;left:0;right:0;bottom:max(14px,env(safe-area-inset-bottom));display:flex;gap:8px;justify-content:center;padding:0 10px}#b button{min-height:46px;padding:0 14px;border-radius:14px;border:1px solid #ffffff40;background:#1b1238cc;color:#fff;font:600 16px system-ui,"Noto Sans TC",sans-serif}#b button[aria-pressed=true]{background:#ff8a1e;color:#2b1000;border-color:#ffd24a}#h{position:fixed;top:max(14px,env(safe-area-inset-top));left:0;right:0;text-align:center;color:#fff;font-size:15px;pointer-events:none}</style></head><body><div id="v"></div><div id="h">拖曳可以轉，兩指縮放，點牠會跳</div><div id="b"><button>三階</button><button>火羽雛</button><button>炎翼鳥</button><button>炎鷹獸</button></div><script>'+j+'</script></body></html>')
P
