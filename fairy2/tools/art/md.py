# 產生 markdown 素材清單：python3 md.py 輸出夾
import json,sys,os
from collections import OrderedDict as O
D=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'art.json')));o=sys.argv[1]
BN={0:'整套遊戲共用（封面）',2:'第二冊　花園與動物國',3:'第三冊　一千零一夜',4:'第四冊　格林魔法廚房',5:'第五冊　西遊記'}
KS=['封面','人物','小妖','房子','場景物件','寶物','繪卷','小遊戲背景','戰鬥背景','大招','迷宮的門','地面']
g=lambda L:sum(1 for x in L if x.get('got'))
def head(x):return f"{x['name']}（{x['f']}）"
def tree(L):
    T=O()
    for b in BN:
        for x in L:
            if x['b']==b:T.setdefault(b,O()).setdefault(x['isl'],[]).append(x)
    return T
M=['# 童話勇者2　素材清單','',f'2026-12-27 更新｜共 {len(D)} 張，完成 {g(D)} 張，還差 {len(D)-g(D)} 張','','打勾＝圖已經放進遊戲。第一冊、第六冊沿用舊圖，不在這份清單。','','## 進度','','| 冊 | 完成 | 還差 |','|---|---|---|']
for b in BN:
    L=[x for x in D if x['b']==b];M.append(f"| {BN[b]} | {g(L)}／{len(L)} | {len(L)-g(L)} |")
for b,I in tree(D).items():
    M+=['',f'## {BN[b]}']
    for isl,L in I.items():
        M+=['',f'### {isl}　{g(L)}／{len(L)}']
        for k in KS+sorted({x['k'] for x in L}-set(KS)):
            Q=[x for x in L if x['k']==k]
            if Q:M+=['',f'**{k}**　{g(Q)}／{len(Q)}','']+[f"- [{'x' if x.get('got') else ' '}] {head(x)}" for x in Q]
open(o+'/童話勇者2_素材清單.md','w').write('\n'.join(M)+'\n')
R=[x for x in D if not x.get('got')]
M=['# 童話勇者2　還沒畫的圖（可直接複製）','',f'2026-12-27 更新｜還差 {len(R)} 張','','一次貼一段，一張一張畫，不要五張拼在一起。畫好把圖傳到對話裡，就會換進遊戲。']
for b,I in tree(R).items():
    M+=['',f'## {BN[b]}']
    for isl,L in I.items():
        M+=['',f'### {isl}　{len(L)} 張']
        for k in KS+sorted({x['k'] for x in L}-set(KS)):
            for x in L:
                if x['k']==k:M+=['',f"- [ ] **{x['name']}**（{k}・{x['f']}）",'','```text',x['p'],'```']
open(o+'/童話勇者2_還沒畫的提示詞.md','w').write('\n'.join(M)+'\n')
