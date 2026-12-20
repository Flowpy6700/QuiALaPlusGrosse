import json,sys,os
R=sys.argv[1]
exec(open(os.path.join(R,'gen6.py'),encoding='utf-8').read())
cssM=cssA1+'''
.tape{display:flex;flex-direction:column;gap:8px;margin-bottom:12px}
.tape .lb{font:800 13px Nunito;margin-bottom:3px}
.tape .strip{display:flex;height:36px;border:3px solid #2d1846;border-radius:4px;background:repeating-linear-gradient(90deg,#2d1846 0 2px,transparent 2px 12px) top/100% 9px repeat-x,#ffd84a}
.tape button{flex:1;border:0;border-left:2px solid #2d1846;background:transparent;font:400 17px 'Lilita One';color:#2d1846;padding-top:9px}
.tape button:first-child{border-left:0}
.tape button.on{background:#e8453c;color:#fff;box-shadow:inset 0 0 0 3px #2d1846}
.slate{left:446px;top:126px;width:410px}
.micbig{position:absolute;left:36px;bottom:26px;display:flex;align-items:center;gap:12px;border:4px solid #2d1846;border-radius:20px 26px 18px 24px;background:#fff;padding:12px 20px;font:400 24px 'Lilita One';color:#2d1846;box-shadow:0 7px 0 #2d1846;transform:rotate(-1deg)}
.micbig .wv{display:flex;align-items:center;gap:3px;height:30px}
.micbig .wv i{width:5px;border-radius:3px;background:#3fb3a4;border:1.5px solid #2d1846}
.recap{position:absolute;left:352px;right:352px;bottom:22px;background:#2e4d3f;border:8px solid #b4723a;outline:4px solid #2d1846;border-radius:8px;box-shadow:0 7px 0 #2d1846;padding:8px 18px;text-align:center;font-family:'Caveat Brush',cursive;color:#f4f1e6;font-size:21px;line-height:1.1}
.recap b{display:block;font-size:28px}
.recap b{font-weight:400;color:#ffd84a}
.go{bottom:26px}
'''
def tapeM():
  out=''
  for lb,vals,k in SET:
    out+=f'<div><div class="lb">{lb}</div><div class="strip">'+''.join(f'<button class="{"on" if i==k else ""}">{v}</button>' for i,v in enumerate(vals))+'</div></div>'
  return out
base=764
parts=''
for i,n in enumerate(PL):
  h=[118,142,168][i]
  parts+=f'<div class="veg" style="left:{[92,176,276][i]}px;top:{base-h}px">{aub(PCOL[i],h,1 if i==2 else 0)}<span class="ptag">{i+1}. {n}</span></div>'
ticks=''.join(f'<line x1="0" y1="{y}" x2="{16 if y%50==0 else 9}" y2="{y}" stroke="#2d1846" stroke-width="2"/>'+(f'<text x="18" y="{y+5}" font-family="Lilita One" font-size="12" fill="#2d1846">{(250-y)//10}</text>' if y%50==0 and 0<y<250 else '') for y in range(0,251,10))
wave=''.join(f'<i style="height:{h}px"></i>' for h in [8,18,28,14,24,10,20,8])
lbl=lambda n,t:f'<div style="position:absolute;{t};font:400 24px \'Lilita One\';color:#fff;text-shadow:0 3px 0 #2d1846;display:flex;align-items:center;gap:10px"><i style="font-style:normal;width:32px;height:32px;border-radius:50%;background:#ffd84a;border:3px solid #2d1846;display:inline-flex;align-items:center;justify-content:center;font-size:17px;color:#2d1846;text-shadow:none">{n[0]}</i>{n[1]}</div>'
bodyM=f'''<div class="pg">
<svg style="position:absolute;left:0;top:0" width="1280" height="96" aria-hidden="true">{awn}<rect x="0" y="0" width="1280" height="70" fill="none" stroke="#2d1846" stroke-width="4"/></svg>
<div class="counter"></div>
<div style="position:absolute;left:36px;top:88px;display:flex;align-items:center;gap:6px"><img src="{AUB}" alt="" style="width:60px;height:60px;object-fit:contain;transform:rotate(-14deg)"><span style="font:400 31px 'Lilita One';color:#fff;text-shadow:3px 0 0 #2d1846,-3px 0 0 #2d1846,0 3px 0 #2d1846,0 -3px 0 #2d1846,0 6px 0 #2d1846">Qui a la plus grosse ?</span></div>
<img src="{AFK}" alt="AFK Games" style="position:absolute;right:40px;top:90px;height:28px">
<div class="wob" style="left:36px;top:160px;width:372px;transform:rotate(-1deg)"><h2><i>1</i>Mode de jeu</h2><div class="md">{modes1}</div></div>
<div class="slate"><div class="qr">QR code</div><div style="min-width:0"><div class="chalk" style="font-size:24px">Code de la partie</div><div style="font:400 72px 'Lilita One';color:#f4f1e6;line-height:1;letter-spacing:.03em">3ZNDU</div><div class="chalk" style="font-size:18px;opacity:.85;line-height:1.1">Scanne ou tape-le<br>sur ton téléphone</div></div></div>
<div class="wob" style="left:872px;top:116px;width:372px;transform:rotate(1deg)"><h2><i>3</i>Réglages</h2><div class="tape">{tapeM()}</div><div class="tg">{tg1}</div></div>
{lbl(("2","Les participants"),"left:40px;top:452px")}
<svg style="position:absolute;left:40px;top:{base-250}px" width="44" height="254" aria-hidden="true"><rect x="0" y="0" width="34" height="252" fill="#ffd84a" stroke="#2d1846" stroke-width="3"/>{ticks}</svg>
{parts}
<div class="veg" style="left:400px;top:{base-96}px"><div style="width:58px;height:96px;border-radius:34px;border:4px dashed #fff;display:flex;align-items:center;justify-content:center;font:400 30px 'Lilita One';color:#fff">+</div><span class="ptag" style="background:#fff;font-size:13px;padding:2px 8px">libre</span></div>
{lbl(("4","L'étal des catégories"),"left:480px;top:444px")}
<div class="crates" style="left:480px;top:486px;width:764px">{crates}</div>
<button class="micbig">🎤 Tester le micro<span class="wv" aria-hidden="true">{wave}</span></button>
<div class="recap"><b>Classique</b>3 participants, 5 manches de 60 s, 192 catégories</div>
<button class="go">Ouvrir les enchères !</button>
</div>'''
open(os.path.join(R,'project','V6Marche.dc.html'),'w',encoding='utf-8').write(page("Le marché aux enchères v2",FONTS_A,cssM,bodyM))
p=os.path.join(R,'project','canvas.json'); d=json.load(open(p,encoding='utf-8'))
if not any(x['id']=='v6' for x in d['pages']): d['pages'].insert(0,{"id":"v6","name":"Marché v2"})
d['boards']['V6Marche.dc.html']={"x":0,"y":0,"w":1280,"h":900,"title":"Le marché aux enchères, v2","expand":"fill","page":"v6"}
if 'V6Marche.dc.html' not in d['order']: d['order'].append('V6Marche.dc.html')
d['notes']['n6']={"x":0,"y":960,"w":520,"text":"Marché v2 — A1 avec les retours : participants à côté du mètre ruban (aubergines de plus en plus grandes), réglages en règles comme A2, code qui ne dépasse plus, Tester le micro en gros bouton avec onde sonore, résumé de la partie sur une ardoise au centre du bas.","fill":"green","page":"v6"}
d['notes']['t6']={"x":0,"y":-300,"text":"Le marché aux enchères, v2","kind":"title1","maxW":1280,"page":"v6","w":240}
for k in ['n6','t6']:
  if k not in d['noteOrder']: d['noteOrder'].append(k)
d['launch']={"view":"canvas","page":"v6"}
json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=2)
print("ok")
