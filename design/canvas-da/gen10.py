import json,sys,os,re
R=sys.argv[1]
exec(open(os.path.join(R,'gen9.py'),encoding='utf-8').read())
def awning2():
  return f'''<svg style="position:absolute;left:0;top:0" width="1280" height="130" aria-hidden="true">{awn}<rect x="0" y="0" width="1280" height="70" fill="none" stroke="#2d1846" stroke-width="4"/>
<path d="M500 0 H780 V96 a24 24 0 0 1 -24 24 H524 a24 24 0 0 1 -24 -24Z" fill="#e8453c" stroke="#2d1846" stroke-width="5"/></svg>
<img src="{AFK}" alt="AFK Games" style="position:absolute;left:640px;top:60px;transform:translate(-50%,-50%);height:92px">'''
ICON={"Classique":"🔨","Solo":"🎯","Défi du jour":"📅","Duo enchères":"💰","Duo simultané":"⚡","Coop":"🤝"}
cssN=cssMin+'''
.mm .slate{left:46px;top:170px;width:500px;padding:16px 20px;gap:18px;transform:rotate(-2.5deg)}
.mm .qr{width:124px;height:124px}
.mm .card{left:600px;top:128px;width:644px;padding:12px 18px}
.mm .card h2{margin:0 0 8px}
.mm .modes{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.mm .modes button{display:flex;align-items:center;gap:8px;border:3px solid #2d1846;border-radius:14px;background:#fff;padding:4px 10px;text-align:left;color:#2d1846;box-shadow:0 3px 0 #2d1846}
.mm .modes button .ic{font-size:22px;line-height:1}
.mm .modes button b{display:block;font:400 17px 'Lilita One';line-height:1.05}
.mm .modes button small{font:700 12px Nunito;opacity:.75}
.mm .modes button.on{background:#7a35b8;color:#fff}
.mm .desc{display:flex;gap:8px;align-items:flex-start;margin:8px 0 10px;padding:6px 12px;border-radius:12px;background:#f1e9fb;font:700 14px Nunito;line-height:1.3}
.mm .tapes{gap:6px 14px;margin-bottom:12px}
.mm .strip{height:32px}
.mm .strip button{padding-top:7px;font-size:16px}
.mm .opts{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.mm .opts button{display:flex;align-items:center;gap:8px;border:3px solid #2d1846;border-radius:14px;background:#fff;padding:6px 10px;font:800 14px Nunito;text-align:left}
.mm .opts button .ic{font-size:18px}
.mm .opts button .sw{margin-left:auto;width:38px;height:22px;border-radius:12px;border:3px solid #2d1846;background:#e6e1ee;position:relative;box-sizing:border-box;flex:none}
.mm .opts button .sw i{position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;background:#fff;border:2px solid #2d1846}
.mm .opts button.on{background:#fff}
.mm .opts button.on .sw{background:#79d45a}
.mm .opts button.on .sw i{left:auto;right:2px}
.mm .crates{top:612px;gap:10px}
.mm .crate{height:52px}
'''
modesN=''.join(f'<button class="{"on" if i==0 else ""}"><span class="ic">{ICON[m]}</span><span><b>{m}</b><small>{s}</small></span></button>' for i,(m,s) in enumerate(MODES))
OI={"Annonces à la voix":"🔊","Ambiance sonore":"🎵","Jokers":"🃏"}
optsN=''.join(f'<button class="{"on" if o else ""}"><span class="ic">{OI[l]}</span>{l}<span class="sw"><i></i></span></button>' for l,o in TOG)
bodyN=bodyMin
bodyN=re.sub(r'<svg style="position:absolute;left:0;top:0" width="1280" height="100" aria-hidden="true">.*?</svg>\s*<img src="[^"]*" alt="AFK Games"[^>]*>',lambda m:awning2(),bodyN,count=1,flags=re.S)
bodyN=bodyN.replace("font:400 92px 'Lilita One'","font:400 80px 'Lilita One'")
card_new=f'<div class="card"><h2>Mode de jeu</h2><div class="modes">{modesN}</div><div class="desc"><span>💬</span><span>Le plus gros parieur relève le défi, les autres le surveillent.</span></div><h2>Réglages</h2><div class="tapes">{tapes}</div><div class="opts">{optsN}</div></div>'
bodyN=re.sub(r'<div class="card">.*?</div><div class="opts">.*?</div></div>',lambda m:card_new,bodyN,count=1,flags=re.S)
bodyN=bodyN.replace('<div class="lbl" style="left:500px;top:470px">Catégories</div>','<div class="lbl" style="left:500px;top:574px">Catégories</div>')
open(os.path.join(R,'project','V7MarcheMin.dc.html'),'w',encoding='utf-8').write(page("Le marché, version minimaliste",FONTS_A,cssN,bodyN))
print("ok10", 'class="desc"' in bodyN, 'height:92px' in bodyN)
