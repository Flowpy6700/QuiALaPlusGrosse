import json,sys,os
R=sys.argv[1]
exec(open(os.path.join(R,'gen7.py'),encoding='utf-8').read())
# ---- Marché : logo AFK sur le toit ----
plaque=f'<div style="position:absolute;left:50%;top:4px;transform:translateX(-50%) rotate(-2deg);background:#2d1846;border:5px solid #ffd84a;outline:4px solid #2d1846;border-radius:18px;padding:10px 26px;box-shadow:0 8px 0 rgba(45,24,70,.6);display:flex;align-items:center;gap:14px"><img src="{AFK}" alt="AFK Games" style="height:50px;display:block"><span style="font:400 20px \'Lilita One\';color:#ffd84a;line-height:1">un jeu<br>AFK Games</span></div>'
bodyM2=bodyM.replace(f'<img src="{AFK}" alt="AFK Games" style="position:absolute;right:40px;top:90px;height:28px">','')
bodyM2=bodyM2.replace('<div class="counter"></div>','<div class="counter"></div>'+plaque,1)
open(os.path.join(R,'project','V6Marche.dc.html'),'w',encoding='utf-8').write(page("Le marché aux enchères v2",FONTS_A,cssM,bodyM2))
# ---- Plateau rouge retravaillé ----
cssP=css2.replace(".pod{position:absolute;bottom:60px;",".pod{position:absolute;bottom:104px;")+'''
.afk{position:absolute;left:50%;top:6px;transform:translateX(-50%);background:#2a0f5e;border:4px solid #ffc83d;border-radius:16px;padding:8px 22px;display:flex;align-items:center;gap:12px;box-shadow:0 6px 0 #5c3d00,0 0 24px rgba(255,200,61,.45);z-index:2}
.afk span{font:700 15px Archivo;color:#ffd24a;line-height:1.1}
.marq{top:96px;height:236px}
.wall{top:356px}
.desk{top:110px !important}
.micP{position:absolute;left:30px;bottom:22px;display:flex;align-items:center;gap:12px;border:4px solid #ffc83d;border-radius:999px;background:#22145a;color:#fff;padding:12px 22px;font:800 21px Archivo;box-shadow:0 6px 0 #5c3d00}
.micP .wv{display:flex;align-items:center;gap:3px;height:28px}
.micP .wv i{width:5px;border-radius:3px;background:#3cf08a;box-shadow:0 0 6px #3cf08a}
.tick{position:absolute;left:330px;right:330px;bottom:22px;background:#120a33;border:4px solid #ffc83d;border-radius:14px;padding:8px 16px;text-align:center;box-shadow:inset 0 0 0 2px #3b2d80}
.tick b{display:block;font:400 22px 'Bungee',sans-serif;color:#ffd24a;text-shadow:0 0 10px rgba(255,210,74,.6)}
.tick span{font:700 16px Archivo;color:#fff2a8}
.go2{bottom:22px;right:30px}
.host{position:absolute;left:160px;bottom:118px;display:flex;flex-direction:column;align-items:center}
.host .bub{background:#fff;color:#2a0f5e;border-radius:16px;padding:8px 14px;font:800 15px Archivo;margin-bottom:4px;position:relative;box-shadow:0 4px 0 rgba(0,0,0,.25)}
.host .bub:after{content:"";position:absolute;left:50%;bottom:-10px;margin-left:-8px;border:8px solid transparent;border-top-color:#fff;border-bottom:0}
'''
podsP=''.join(f'<div class="pod" style="left:{350+i*150}px"><div class="head" style="background:{PC[i]}">{i+1}</div><div class="stick"></div><div class="box">{n}</div></div>' for i,n in enumerate(PL))
podsP+='<div class="pod" style="left:800px;opacity:.6"><div class="head" style="background:transparent;border-style:dashed;color:#fff;box-shadow:none">+</div><div class="stick" style="opacity:.4"></div><div class="box" style="font-weight:600;font-size:15px">place libre</div></div>'
waveP=''.join(f'<i style="height:{h}px"></i>' for h in [8,18,26,12,22,10,18,8])
bodyP=f'''<div class="tv">
<div class="floor"></div>
<div class="spot" style="left:80px;transform:rotate(-14deg)"></div><div class="spot" style="right:80px;transform:rotate(14deg)"></div>
<div class="val"></div>
<div class="afk"><img src="{AFK}" alt="AFK Games" style="height:44px;display:block"><span>un jeu<br>AFK Games</span></div>
<div class="marq"><div class="in"><img src="{AUB}" alt="" style="width:86px;height:110px;object-fit:contain;transform:rotate(-12deg);flex:none"><div><div class="ttl">Qui a la plus<br>grosse ?</div><div class="lbl">Code de la partie</div><div class="code">3ZNDU</div></div><div class="qr">QR code</div></div></div>
<div class="desk" style="left:30px"><h2>Le jeu</h2><div class="lit">{lit}</div></div>
<div class="desk" style="right:30px"><h2>La régie</h2>{leds()}<div class="sw2">{sw2}</div></div>
<div class="wall">{wall}</div>
<div class="host"><div class="bub">Il reste une place !</div><img src="{AUB}" alt="" style="width:100px;height:118px;object-fit:contain;transform:rotate(-8deg)"></div>
{podsP}
<button class="micP">🎤 Tester le micro<span class="wv" aria-hidden="true">{waveP}</span></button>
<div class="tick"><b>Classique</b><span>3 joueurs, 5 manches de 60 s, 192 catégories</span></div>
<button class="go2">Ouvrir les enchères</button>
</div>'''
open(os.path.join(R,'project','V6Plateau.dc.html'),'w',encoding='utf-8').write(page("Le plateau télé v2","family=Bungee&family=Archivo:wght@600;700;800",cssP,bodyP))
p=os.path.join(R,'project','canvas.json'); d=json.load(open(p,encoding='utf-8'))
for pg in d['pages']:
  if pg['id']=='v6': pg['name']="Les 2 DA retenues"
d['boards']['V6Plateau.dc.html']={"x":1360,"y":0,"w":1280,"h":900,"title":"Le plateau télé, v2","expand":"fill","page":"v6"}
if 'V6Plateau.dc.html' not in d['order']: d['order'].append('V6Plateau.dc.html')
d['notes']['n6']['text']="Marché v2 — A1 avec les retours : participants à côté du mètre ruban, réglages en règles comme A2, code qui ne dépasse plus, gros bouton Tester le micro, résumé sur une ardoise. Le logo AFK est sur une grande plaque accrochée au store."
d['notes']['n6p']={"x":1360,"y":960,"w":520,"text":"Plateau télé v2 — le rouge de la v4 retravaillé : logo AFK en plaque dorée en haut du rideau, enseigne plus aérée, aubergine présentatrice, gros bouton Tester le micro, résumé de la partie sur un bandeau lumineux au centre du bas, podiums remontés pour ne plus être cachés.","fill":"red","page":"v6"}
d['notes']['t6']['text']="Les 2 DA retenues : le marché et le plateau télé"
d['notes']['t6']['maxW']=2640
if 'n6p' not in d['noteOrder']: d['noteOrder'].append('n6p')
json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=2)
print("ok8")
