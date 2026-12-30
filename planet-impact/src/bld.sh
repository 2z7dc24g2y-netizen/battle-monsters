python3 -c "
s=open('render.src.js').read().replace('@@LAND@@',open('land.b64').read());open('render.js','w').write(s)"
