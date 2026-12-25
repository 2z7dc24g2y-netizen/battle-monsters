# 做校對頁：python3 page.py 冊 "第二冊" "七下" "1 名稱,2 名稱…"  （先跑過 bN_make.py，rep.json 在 /tmp/t/bNq）
import json,hashlib,shutil,os,glob,sys
n,name,sem,isl=sys.argv[1:5];S=f'/tmp/t/b{n}q/';R='/home/claude/battle-monsters/';W=f'/home/claude/rvp{n}/';os.makedirs(W+'q',exist_ok=True)
h=lambda q:hashlib.md5(q.encode()).hexdigest()[:10];rep=json.load(open(S+'rep.json'));A=[];D=[];g={}
src=open(S+'make.py').read();exec(src[src.index('P=lambda'):src.index('RW={')],g)
for k in rep:
  A+=[dict(id=h(x['q']),k=int(k),t=x.get('n',0),**{a:x[a] for a in ('q','a','x','e','u','l','s','i') if x.get(a)}) for x in rep[k]]
  D+=[dict(id='d'+h(x['q']),k=int(k),q=x['q'],a=x['a'],u=x['u']) for i,x in enumerate(json.load(open(S+f'old/c{k}.json'))) if i not in g['KEEP'][int(k)]]
json.dump(A,open(W+'questions.json','w'),ensure_ascii=False);json.dump(D,open(W+'deleted.json','w'),ensure_ascii=False)
for f in glob.glob(R+{'5':'fairy2/x7','1':'fairy2/books/b1','6':'fairy2/books/b6'}.get(n,f'fairy2/b{n}')+'/q/*.webp'):shutil.copy(f,W+'q/')
t=open('/home/claude/rvp3/index.html').read()
import re
for a,b in [('第三冊題目校對',name+'題目校對'),('第三冊（八上）',f'{name}（{sem}）'),('367 題',f'{len(A)} 題'),('281 題',f'{len(D)} 題'),('八上題庫',sem+'題庫'),('六座島','%d 座島'%len(rep)),("LS='b3review'",f"LS='b{n}review'")]:
  assert a in t,a;t=t.replace(a,b)
i=t.index('ISL=[');j=t.index(']',i);t=t[:i]+'ISL=['+','.join(f"'{x}'" for x in isl.split(','))+t[j:]
open(W+'index.html','w').write(t);print(len(A),len(D),[sum(x['t']==v for x in A) for v in (1,2)],sum('s' in x for x in A))
