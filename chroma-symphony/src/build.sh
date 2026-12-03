#!/bin/bash
cd $(cd "$(dirname "$0")" && pwd)
{ cat part1.html; cat part2.js; echo; cat part3.js; echo; cat part4.js; printf '\n</script>\n</body>\n</html>\n'; } > chroma.html
python3 - << 'PY'
import re
c=open('$(cd "$(dirname "$0")" && pwd)/chroma.html').read()
open('/tmp/chroma_check.js','w').write(re.search(r'<script>(.*)</script>',c,re.S).group(1))
PY
node --check /tmp/chroma_check.js && echo SYNTAX_OK
