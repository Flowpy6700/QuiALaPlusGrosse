import json,sys,os
R=sys.argv[1]
exec(open(os.path.join(R,'gen8.py'),encoding='utf-8').read())
# awning with incrusted logo panel
def awning(logo_h=52):
  return f'''<svg style="position:absolute;left:0;top:0" width="1280" height="100" aria-hidden="true">{awn}<rect x="0" y="0" width="1280" height="70" fill="none" stroke="#2d1846" stroke-width="4"/>
<path d="M540 0 H740 V78 a20 20 0 0 1 -20 20 H560 a20 20 0 0 1 -20 -20Z" fill="#e8453c" stroke="#2d1846" stroke-width="4"/></svg>
<img src="{AFK}" alt="AFK Games" style="position:absolute;left:640px;top:46px;transform:translate(-50%,-50%);height:{logo_h}px">'''
# v2 sans plaque, logo incrusté
bodyM3=bodyM.replace(f'<img src="{AFK}" alt="AFK Games" style="position:absolute;right:40px;top:90px;height:28px">','')
import re
bodyM3=re.sub(r'<svg style="position:absolute;left:0;top:0" width="1280" height="96" aria-hidden="true">.*?</svg>',lambda m:awning(),bodyM3,count=1,flags=re.S)
open(os.path.join(R,'project','V6Marche.dc.html'),'w',encoding='utf-8').write(page("Le marché aux enchères v2",FONTS_A,cssM,bodyM3))

# ---- Marché minimaliste ----
cssMin='''
.mm{position:relative;width:1280px;height:900px;overflow:hidden;background:#3fb3a4;font-family:Nunito,sans-serif;color:#2d1846}
.mm .counter{position:absolute;left:0;right:0;bottom:0;height:330px;background:repeating-linear-gradient(180deg,#c98447 0 46px,#b4723a 46px 49px);border-top:5px solid #2d1846}
.mm h1{position:absolute;left:40px;top:104px;margin:0;display:flex;align-items:center;gap:8px;font:400 40px 'Lilita One',sans-serif;color:#fff;text-shadow:3px 0 0 #2d1846,-3px 0 0 #2d1846,0 3px 0 #2d1846,0 -3px 0 #2d1846,0 7px 0 #2d1846}
.mm .slate{position:absolute;left:40px;top:172px;width:560px;box-sizing:border-box;background:#2e4d3f;border:12px solid #b4723a;outline:4px solid #2d1846;border-radius:10px;box-shadow:0 9px 0 #2d1846;padding:20px 24px;display:flex;gap:22px;align-items:center}
.mm .qr{width:150px;height:150px;background:#fff;border-radius:8px;flex:none;display:flex;align-items:center;justify-content:center;font:700 12px Nunito}
.mm .chalk{font-family:'Caveat Brush',cursive;color:#f4f1e6}
.mm .card{position:absolute;left:650px;top:104px;width:594px;box-sizing:border-box;background:#fff;border:4px solid #2d1846;border-radius:22px;box-shadow:0 7px 0 #2d1846;padding:18px 22px}
.mm .card h2{margin:0 0 8px;font:400 20px 'Lilita One'}
.mm .chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
.mm .chips button{border:3px solid #2d1846;border-radius:999px;background:#fff;padding:6px 14px;font:400 17px 'Lilita One';color:#2d1846}
.mm .chips button.on{background:#7a35b8;color:#fff}
.mm .tapes{display:grid;grid-template-columns:auto 1fr;gap:8px 14px;align-items:center;margin-bottom:14px}
.mm .tapes .lb{font:800 14px Nunito}
.mm .strip{display:flex;height:36px;border:3px solid #2d1846;border-radius:4px;background:repeating-linear-gradient(90deg,#2d1846 0 2px,transparent 2px 12px) top/100% 9px repeat-x,#ffd84a}
.mm .strip button{flex:1;border:0;border-left:2px solid #2d1846;background:transparent;font:400 17px 'Lilita One';color:#2d1846;padding-top:9px}
.mm .strip button:first-child{border-left:0}
.mm .strip button.on{background:#e8453c;color:#fff;box-shadow:inset 0 0 0 3px #2d1846}
.mm .opts{display:flex;gap:8px}
.mm .opts button{border:3px solid #2d1846;border-radius:999px;background:#fff;padding:5px 12px;font:800 14px Nunito;color:#2d1846}
.mm .opts button.on{background:#79d45a}
.mm .lbl{position:absolute;font:400 24px 'Lilita One';color:#fff;text-shadow:0 3px 0 #2d1846}
.mm .veg{position:absolute;display:flex;flex-direction:column;align-items:center}
.mm .ptag{margin-top:-6px;background:#ffd84a;border:3px solid #2d1846;border-radius:6px 14px 14px 6px;padding:2px 12px;font:400 17px 'Lilita One';box-shadow:0 3px 0 #2d1846}
.mm .crates{position:absolute;left:500px;top:512px;width:744px;display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.mm .crate{display:flex;align-items:center;gap:8px;height:58px;box-sizing:border-box;border:4px solid #2d1846;border-radius:8px;background:repeating-linear-gradient(180deg,#e3a866 0 16px,#2d1846 16px 18px);box-shadow:0 5px 0 #2d1846;padding:6px}
.mm .crate span{flex:1;display:flex;align-items:center;gap:6px;background:#fff;border:3px solid #2d1846;border-radius:8px;padding:5px 8px;font:400 17px 'Lilita One';white-space:nowrap;overflow:hidden}
.mm .crate small{margin-left:auto;font:800 12px Nunito;color:#7a35b8}
.mm .crate.part small{color:#d9631e}
.mm .crate.none{opacity:.5}
.mm .mic{position:absolute;left:40px;bottom:30px;display:flex;align-items:center;gap:12px;border:4px solid #2d1846;border-radius:20px;background:#fff;padding:12px 20px;font:400 23px 'Lilita One';color:#2d1846;box-shadow:0 7px 0 #2d1846}
.mm .mic .wv{display:flex;align-items:center;gap:3px;height:28px}
.mm .mic .wv i{width:5px;border-radius:3px;background:#3fb3a4;border:1.5px solid #2d1846}
.mm .go{position:absolute;right:36px;bottom:28px;border:4px solid #2d1846;border-radius:22px;background:#ffd84a;padding:16px 40px;font:400 30px 'Lilita One';color:#2d1846;box-shadow:0 8px 0 #2d1846}
'''
chips=''.join(f'<button class="{"on" if i==0 else ""}">{m}</button>' for i,(m,s) in enumerate(MODES))
tapes=''.join(f'<span class="lb">{lb}</span><div class="strip">'+''.join(f'<button class="{"on" if i==k else ""}">{v}</button>' for i,v in enumerate(vals))+'</div>' for lb,vals,k in [("Manches",SET[0][1],1),("Durée",SET[1][1],1),("Surenchère",SET[2][1],1)])
opts=''.join(f'<button class="{"on" if o else ""}">{"✓ " if o else ""}{l}</button>' for l,o in TOG)
cratesMin=''.join(f'<div class="crate {"none" if a==0 else ("part" if a<b else "")}"><span>{e} {n}<small>{a}/{b}</small></span></div>' for e,n,a,b in PACKS)
base=800
partsMin=''
for i,n in enumerate(PL):
  h=[118,142,168][i]
  partsMin+=f'<div class="veg" style="left:{[100,184,284][i]}px;top:{base-h-30}px">{aub(PCOL[i],h,1 if i==2 else 0)}<span class="ptag">{n}</span></div>'
ticksMin=''.join(f'<line x1="0" y1="{y}" x2="{16 if y%50==0 else 9}" y2="{y}" stroke="#2d1846" stroke-width="2"/>' for y in range(0,251,10))
bodyMin=f'''<div class="mm">
<div class="counter"></div>
{awning(56)}
<h1><img src="{AUB}" alt="" style="width:56px;height:56px;object-fit:contain;transform:rotate(-14deg)">Qui a la plus grosse ?</h1>
<div class="slate"><div class="qr">QR code</div><div><div class="chalk" style="font-size:24px">Code de la partie</div><div style="font:400 92px 'Lilita One';color:#f4f1e6;line-height:1;letter-spacing:.03em">3ZNDU</div><div class="chalk" style="font-size:21px;margin-top:6px;line-height:1.15"><span style="color:#ffd84a">Classique</span>, 5 manches de 60 s<br>192 catégories</div></div></div>
<div class="card"><h2>Mode de jeu</h2><div class="chips">{chips}</div><h2>Réglages</h2><div class="tapes">{tapes}</div><div class="opts">{opts}</div></div>
<div class="lbl" style="left:40px;top:470px">Participants</div>
<svg style="position:absolute;left:40px;top:{base-280}px" width="36" height="254" aria-hidden="true"><rect x="0" y="0" width="32" height="252" fill="#ffd84a" stroke="#2d1846" stroke-width="3"/>{ticksMin}</svg>
{partsMin}
<div class="lbl" style="left:500px;top:470px">Catégories</div>
<div class="crates">{cratesMin}</div>
<button class="mic">🎤 Tester le micro<span class="wv" aria-hidden="true">{wave}</span></button>
<button class="go">Ouvrir les enchères !</button>
</div>'''
open(os.path.join(R,'project','V7MarcheMin.dc.html'),'w',encoding='utf-8').write(page("Le marché, version minimaliste",FONTS_A,cssMin,bodyMin))
p=os.path.join(R,'project','canvas.json'); d=json.load(open(p,encoding='utf-8'))
d['boards']['V7MarcheMin.dc.html']={"x":0,"y":1250,"w":1280,"h":900,"title":"Le marché, version minimaliste","expand":"fill","page":"v6"}
if 'V7MarcheMin.dc.html' not in d['order']: d['order'].append('V7MarcheMin.dc.html')
d['notes']['n6']['text']="Marché v2 — participants à côté du mètre ruban, réglages en règles, gros bouton Tester le micro, résumé sur une ardoise. Logo AFK incrusté dans le store, au milieu des rayures."
d['notes']['n7']={"x":0,"y":2210,"w":520,"text":"Marché minimaliste — même univers, moitié moins d'éléments : plus de numéros d'étapes, modes en simples pastilles, réglages et options dans une seule carte, résumé de la partie écrit sur l'ardoise sous le code, cagettes sans jauge (juste le nombre), et deux boutons en bas.","fill":"green","page":"v6"}
if 'n7' not in d['noteOrder']: d['noteOrder'].append('n7')
json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=2)
print("ok9")
