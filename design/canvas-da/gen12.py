import json,sys,os,re
R=sys.argv[1]
exec(open(os.path.join(R,'gen11.py'),encoding='utf-8').read())
D="#2d1846"
MODES6=[("🔨","Classique","sans limite"),("🎯","Solo","1 joueur"),("📅","Défi du jour","solo"),("💰","Duo enchères","4 max"),("⚡","Duo simultané","4 max"),("🤝","Coop","3 max")]
DESC="Le plus gros parieur relève le défi, les autres le surveillent."
SETS=[("Manches","5"),("Durée","60 s"),("Surenchère","20 s")]
OPTS=[("🔊","Annonces à la voix",1),("🎵","Ambiance sonore",1),("🃏","Jokers",0)]
PRODUCE={"Jeux vidéo":"🎮🕹️👾","Films":"🎬🍿🎥","Séries & télé":"📺📼🛋️","Musique":"🎵🎸🎤","Manger & boire":"🍔🥐🍷","Géographie":"🌍🗼🗺️","Sport":"⚽🏀🎾","Culture G":"🧠📚🔬","Adulte":"🔞🍑🍆"}
# base: minimal market body without card / categories
def base(card,cats,cat_lbl_top=560):
  b=bodyN
  b=re.sub(r'<div class="card">.*?</div></div>\n(?=<div class="lbl")',lambda m:card+'\n',b,count=1,flags=re.S)
  b=re.sub(r'<div class="lbl" style="left:500px;top:574px">Catégories</div>\n<div class="crates">.*?</div></div>\n',lambda m:f'<div class="lbl" style="left:500px;top:{cat_lbl_top}px">Catégories <small style="font:800 15px Nunito">· 104 choisies sur 131</small></div>\n'+cats+'\n',b,count=1,flags=re.S)
  assert card in b and cats in b
  return b

# ---------- A : les étiquettes ----------
cssA=cssN+f'''
.va .str{{position:absolute;left:596px;top:118px}}
.va .tags{{position:absolute;left:606px;top:128px;width:640px;display:flex;justify-content:space-between}}
.va .tag{{position:relative;width:98px;height:128px;box-sizing:border-box;padding:24px 4px 6px;border:3px solid {D};border-radius:10px 10px 14px 14px;background:#ecc995;text-align:center;box-shadow:0 5px 0 {D};transform-origin:50% -10px;color:{D}}}
.va .tag::before{{content:"";position:absolute;left:50%;top:7px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#3fb3a4;border:3px solid {D};box-sizing:border-box}}
.va .tag::after{{content:"";position:absolute;left:50%;top:-14px;width:3px;height:22px;margin-left:-1.5px;background:{D}}}
.va .tag .ic{{display:block;font-size:30px;line-height:1.1}}
.va .tag b{{display:block;font:400 17px 'Lilita One';line-height:1.05;margin-top:2px}}
.va .tag small{{display:block;font:800 12px Nunito;opacity:.7;margin-top:2px}}
.va .tag.on{{background:#ffd84a}}
.va .stamp{{position:absolute;right:-16px;bottom:-14px;width:62px;height:62px;border-radius:50%;border:4px solid #e8453c;color:#e8453c;background:#fff8;display:flex;align-items:center;justify-content:center;font:400 15px 'Lilita One';transform:rotate(-16deg);line-height:1}}
.va .bubble{{position:absolute;left:606px;top:284px;width:640px;box-sizing:border-box;background:#fff;border:3px solid {D};border-radius:16px;padding:8px 14px;font:800 16px Nunito;box-shadow:0 4px 0 {D}}}
.va .bubble::before{{content:"";position:absolute;left:40px;top:-14px;border:12px solid transparent;border-bottom-color:{D};border-top:0}}
.va .bubble::after{{content:"";position:absolute;left:43px;top:-9px;border:9px solid transparent;border-bottom-color:#fff;border-top:0}}
.va .picks{{position:absolute;left:606px;top:350px;width:640px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px}}
.va .pick{{position:relative;text-align:center}}
.va .pick .bd{{background:#2e4d3f;border:7px solid #b4723a;outline:3px solid {D};border-radius:8px;box-shadow:0 6px 0 {D};padding:4px 6px 8px}}
.va .pick .lb{{font:400 22px 'Caveat Brush';color:#f4f1e6}}
.va .pick .vl{{display:flex;align-items:center;justify-content:space-between;font:400 38px 'Lilita One';color:#fff;line-height:1}}
.va .pick .ar{{width:32px;height:32px;border-radius:50%;border:3px solid {D};background:#ffd84a;font:400 20px 'Lilita One';color:{D};display:flex;align-items:center;justify-content:center;padding:0}}
.va .pick .stk{{width:10px;height:22px;margin:0 auto;background:#b4723a;border:3px solid {D};border-top:0}}
.va .stks{{position:absolute;left:606px;top:494px;width:640px;display:flex;gap:10px}}
.va .stk2{{display:flex;align-items:center;gap:8px;border:3px solid {D};border-radius:999px;padding:6px 14px;font:800 15px Nunito;background:#fff;color:{D};box-shadow:0 3px 0 {D}}}
.va .stk2.on{{background:#79d45a}}
.va .stk2.off{{background:#ffffffb0;border-style:dashed;box-shadow:none;color:#2d1846a0}}
.va .crates{{position:absolute;left:500px;top:612px;width:744px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px 14px}}
.va .crt{{position:relative;height:52px;box-sizing:border-box;border:4px solid {D};border-radius:6px;background:repeating-linear-gradient(180deg,#e3a866 0 21px,{D} 21px 23px);box-shadow:0 5px 0 {D};display:flex;align-items:center;padding:0 10px}}
.va .crt .pr{{position:absolute;left:12px;top:-20px;font-size:24px;letter-spacing:-2px;z-index:-0}}
.va .crt b{{position:relative;font:400 19px 'Lilita One';color:{D};text-shadow:0 1px 0 #f6d3a3;white-space:nowrap}}
.va .crt .ct{{position:absolute;right:-10px;top:-12px;width:42px;height:42px;border-radius:50%;border:3px solid {D};background:#ffd84a;display:flex;align-items:center;justify-content:center;font:800 11px Nunito;color:{D};transform:rotate(10deg)}}
.va .crt.part .ct{{background:#ff9a3c}}
.va .crt.none{{opacity:.55}}
.va .crt.none .ct{{background:#fff}}
'''
rot=[-4,3,-2,4,-3,2]
tags=''.join(f'<button class="tag {"on" if i==0 else ""}" style="transform:rotate({rot[i]}deg)"><span class="ic">{e}</span><b>{n}</b><small>{s}</small>{"<span class=stamp>Choisi !</span>" if i==0 else ""}</button>' for i,(e,n,s) in enumerate(MODES6))
string=f'<svg class="str" width="660" height="30" aria-hidden="true"><path d="M0 4 Q330 30 660 4" stroke="{D}" stroke-width="3" fill="none"/></svg>'
picks=''.join(f'<div class="pick"><div class="bd"><div class="lb">{l}</div><div class="vl"><span class="ar">‹</span>{v}<span class="ar">›</span></div></div><div class="stk"></div></div>' for l,v in SETS)
stks=''.join(f'<button class="stk2 {"on" if o else "off"}">{e} {l}{" ✓" if o else ""}</button>' for e,l,o in OPTS)
cardA=f'<div class="lbl" style="left:606px;top:84px;display:none"></div>{string}<div class="tags">{tags}</div><div class="bubble">💬 {DESC}</div><div class="picks">{picks}</div><div class="stks">{stks}</div>'
def crA(e,n,a,b):
  cls="none" if a==0 else ("part" if a<b else "")
  pr="" if a==0 else (PRODUCE[n][:2] if a<b else PRODUCE[n])
  return f'<div class="crt {cls}">{f"<span class=pr>{pr}</span>" if pr else ""}<b>{n}</b><span class="ct">{a}/{b}</span></div>'
catsA='<div class="crates">'+''.join(crA(*p) for p in PACKS)+'</div>'
bodyA=base(cardA,catsA,566).replace('<div class="mm">','<div class="mm va">',1)

# ---------- B : le comptoir (planches + ticket de caisse + sachets) ----------
cssB=cssN+f'''
.vb .planks{{position:absolute;left:606px;top:122px;width:640px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}}
.vb .pl{{position:relative;display:flex;align-items:center;gap:8px;height:58px;box-sizing:border-box;border:3px solid {D};border-radius:6px;background:repeating-linear-gradient(176deg,#d99c5e 0 7px,#cf9154 7px 9px);box-shadow:0 5px 0 {D};padding:0 12px;text-align:left;color:{D}}}
.vb .pl::before,.vb .pl::after{{content:"";position:absolute;top:6px;width:6px;height:6px;border-radius:50%;background:{D}}}
.vb .pl::before{{left:6px}} .vb .pl::after{{right:6px}}
.vb .pl .ic{{font-size:24px}}
.vb .pl b{{display:block;font:400 18px 'Lilita One';line-height:1.05}}
.vb .pl small{{font:800 12px Nunito;opacity:.75}}
.vb .pl.on{{background:#e8453c;color:#fff}}
.vb .pl.on::before,.vb .pl.on::after{{background:#fff}}
.vb .hammer{{position:absolute;left:560px;top:96px;width:66px;transform:rotate(-24deg);filter:drop-shadow(0 4px 0 {D})}}
.vb .hint{{position:absolute;left:606px;top:268px;width:640px;font:400 25px 'Caveat Brush';color:#fff;text-shadow:0 2px 0 {D}}}
.vb .ticket{{position:absolute;left:606px;top:312px;width:640px;box-sizing:border-box;background:#fffdf6;border:3px solid {D};border-bottom:0;padding:12px 20px 18px;font-family:'Courier Prime',monospace;color:{D};box-shadow:6px 6px 0 #2d184640}}
.vb .ticket::after{{content:"";position:absolute;left:-3px;right:-3px;bottom:-14px;height:14px;background:linear-gradient(-45deg,transparent 9px,#fffdf6 0) 0 0/14px 14px repeat-x,linear-gradient(45deg,transparent 9px,#fffdf6 0) 0 0/14px 14px repeat-x}}
.vb .tk-h{{display:flex;justify-content:space-between;font:700 15px 'Courier Prime';border-bottom:2px dashed {D};padding-bottom:6px;margin-bottom:6px}}
.vb .tk{{display:grid;grid-template-columns:1fr 1fr;gap:0 26px}}
.vb .ln{{display:flex;align-items:center;gap:8px;height:38px;font:700 19px 'Courier Prime'}}
.vb .ln .dots{{flex:1;border-bottom:2px dotted {D};margin-top:10px}}
.vb .ln .val{{display:flex;align-items:center;gap:6px;font:400 24px 'Lilita One'}}
.vb .ln .ar{{width:26px;height:26px;border:2px solid {D};border-radius:6px;background:#ffd84a;font:400 16px 'Lilita One';padding:0;color:{D}}}
.vb .ln .bx{{width:24px;height:24px;border:3px solid {D};border-radius:5px;display:flex;align-items:center;justify-content:center;font:900 16px Nunito;box-sizing:border-box}}
.vb .ln .bx.on{{background:#79d45a}}
.vb .ln.off{{opacity:.55}}
.vb .tk-t{{display:flex;justify-content:space-between;border-top:2px dashed {D};margin-top:6px;padding-top:6px;font:700 17px 'Courier Prime'}}
.vb .tk-t b{{font:400 21px 'Lilita One'}}
.vb .bags{{position:absolute;left:500px;top:612px;width:744px;display:grid;grid-template-columns:repeat(3,1fr);gap:18px 14px}}
.vb .bag{{position:relative;height:54px;box-sizing:border-box;border:3px solid {D};border-top:0;border-radius:0 0 8px 8px;background:#d8ae74;box-shadow:0 5px 0 {D};display:flex;align-items:center;gap:8px;padding:4px 10px 0}}
.vb .bag::before{{content:"";position:absolute;left:-3px;right:-3px;top:-10px;height:12px;background:linear-gradient(135deg,#d8ae74 6px,transparent 0) 0 0/16px 12px repeat-x,linear-gradient(-135deg,#d8ae74 6px,transparent 0) 0 0/16px 12px repeat-x;border-left:3px solid {D};border-right:3px solid {D};box-sizing:border-box}}
.vb .bag .lab{{flex:1;display:flex;align-items:center;gap:6px;background:#fff;border:2px solid {D};border-radius:4px;padding:3px 8px;font:400 17px 'Lilita One';transform:rotate(-1.5deg);white-space:nowrap}}
.vb .bag .ct{{font:800 12px Nunito;background:#ffd84a;border:2px solid {D};border-radius:999px;padding:1px 7px}}
.vb .bag.part .ct{{background:#ff9a3c}}
.vb .bag.none{{opacity:.5;filter:grayscale(.6)}}
'''
FONTS_B=FONTS_A+"&family=Courier+Prime:wght@700"
planks=''.join(f'<button class="pl {"on" if i==0 else ""}"><span class="ic">{e}</span><span><b>{n}</b><small>{s}</small></span></button>' for i,(e,n,s) in enumerate(MODES6))
lines_l=''.join(f'<div class="ln"><span>{l}</span><span class="dots"></span><span class="val"><button class="ar">‹</button>{v}<button class="ar">›</button></span></div>' for l,v in SETS)
lines_r=''.join(f'<div class="ln {"" if o else "off"}"><span class="bx {"on" if o else ""}">{"✓" if o else ""}</span><span>{e} {l}</span></div>' for e,l,o in OPTS)
cardB=f'''<img class="hammer" src="{AUB}" alt="">
<div class="planks">{planks}</div>
<div class="hint">« {DESC} »</div>
<div class="ticket"><div class="tk-h"><span>Ticket de la partie</span><span>n° 3ZNDU</span></div><div class="tk"><div>{lines_l}</div><div>{lines_r}</div></div><div class="tk-t"><span>Total</span><b>5 manches de 60 s</b></div></div>'''
def bgB(e,n,a,b):
  cls="none" if a==0 else ("part" if a<b else "")
  return f'<div class="bag {cls}"><span class="lab">{e} {n}</span><span class="ct">{a}/{b}</span></div>'
catsB='<div class="bags">'+''.join(bgB(*p) for p in PACKS)+'</div>'
bodyB=base(cardB,catsB,566).replace('<div class="mm">','<div class="mm vb">',1)

# ---------- C : les stickers de fruits ----------
FR=["#e8453c","#ffd84a","#ff9a3c","#79d45a","#7a35b8","#3b7bd6"]
TX=["#fff",D,D,D,"#fff","#fff"]
cssC=cssN+f'''
.vc .stick{{position:absolute;left:606px;top:118px;width:640px;display:grid;grid-template-columns:repeat(3,1fr);gap:12px 14px}}
.vc .st{{position:relative;height:72px;border:4px solid {D};border-radius:50%;display:flex;align-items:center;justify-content:center;gap:8px;box-shadow:0 5px 0 {D};padding:0 14px}}
.vc .st::before{{content:"";position:absolute;inset:5px;border:2px dashed currentColor;border-radius:50%;opacity:.55}}
.vc .st .ic{{font-size:26px}}
.vc .st b{{display:block;font:400 19px 'Lilita One';line-height:1}}
.vc .st small{{font:800 12px Nunito;opacity:.85}}
.vc .st:not(.on){{transform:scale(.93);filter:saturate(.65)}}
.vc .st.on{{transform:rotate(-3deg) scale(1.04);box-shadow:0 7px 0 {D}}}
.vc .st .chk{{position:absolute;right:-6px;top:-8px;width:30px;height:30px;border-radius:50%;background:#fff;border:3px solid {D};color:{D};font:900 17px Nunito;display:flex;align-items:center;justify-content:center}}
.vc .label{{position:absolute;left:606px;top:300px;width:640px;box-sizing:border-box;display:flex;align-items:center;gap:10px;background:#fff;border:3px solid {D};border-radius:6px 22px 22px 6px;padding:7px 14px;font:800 16px Nunito;box-shadow:0 4px 0 {D}}}
.vc .label i{{font-style:normal;background:#e8453c;color:#fff;border-radius:999px;padding:2px 10px;font:400 15px 'Lilita One'}}
.vc .bursts{{position:absolute;left:606px;top:352px;width:640px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}}
.vc .burst{{position:relative;height:150px;display:flex;align-items:center;justify-content:center}}
.vc .burst svg{{position:absolute;inset:0;margin:auto}}
.vc .burst .in{{position:relative;text-align:center;color:{D}}}
.vc .burst .lb{{font:800 14px Nunito}}
.vc .burst .vl{{font:400 40px 'Lilita One';line-height:1}}
.vc .burst .ar{{position:absolute;top:50%;margin-top:-17px;width:34px;height:34px;border-radius:50%;border:3px solid {D};background:#fff;font:400 20px 'Lilita One';color:{D};padding:0}}
.vc .burst .ar.l{{left:2px}} .vc .burst .ar.r{{right:2px}}
.vc .dots{{position:absolute;left:606px;top:508px;width:640px;display:flex;gap:10px}}
.vc .dot{{display:flex;align-items:center;gap:6px;border:3px solid {D};border-radius:999px;padding:5px 12px;font:800 14px Nunito;background:#fff;color:{D}}}
.vc .dot.on{{background:#79d45a}}
.vc .dot.off{{text-decoration:line-through;opacity:.6}}
.vc .bins{{position:absolute;left:500px;top:612px;width:744px;display:grid;grid-template-columns:repeat(3,1fr);gap:20px 14px}}
.vc .bin{{position:relative;height:56px}}
.vc .bin .pile{{position:absolute;left:10px;right:10px;top:-16px;height:30px;display:flex;justify-content:center;font-size:26px;letter-spacing:-4px}}
.vc .bin .fr{{position:absolute;left:0;right:0;bottom:0;height:40px;border:4px solid {D};border-radius:6px 6px 10px 10px;background:#3b7bd6;box-shadow:0 5px 0 {D}}}
.vc .bin .card2{{position:absolute;left:14px;right:14px;bottom:8px;display:flex;align-items:center;gap:6px;background:#fff;border:3px solid {D};border-radius:6px;padding:2px 8px;font:400 17px 'Lilita One';transform:rotate(-2deg);white-space:nowrap}}
.vc .bin .card2 small{{margin-left:auto;font:800 12px Nunito;color:#7a35b8}}
.vc .bin.part .card2 small{{color:#d9631e}}
.vc .bin.none{{opacity:.5}}
'''
def burst(c):
  import math
  pts=' '.join(f'{75+ (68 if k%2==0 else 56)*math.cos(math.pi*k/12):.1f},{75+(68 if k%2==0 else 56)*math.sin(math.pi*k/12):.1f}' for k in range(24))
  return f'<svg width="150" height="150" aria-hidden="true"><polygon points="{pts}" fill="{c}" stroke="{D}" stroke-width="4" stroke-linejoin="round"/></svg>'
stc=''.join(f'<button class="st {"on" if i==0 else ""}" style="background:{FR[i]};color:{TX[i]}"><span class="ic">{e}</span><span><b>{n}</b><small>{s}</small></span>{"<span class=chk>✓</span>" if i==0 else ""}</button>' for i,(e,n,s) in enumerate(MODES6))
BC=["#ffd84a","#ff9a3c","#79d45a"]
bursts=''.join(f'<div class="burst">{burst(BC[i])}<button class="ar l">‹</button><div class="in"><div class="lb">{l}</div><div class="vl">{v}</div></div><button class="ar r">›</button></div>' for i,(l,v) in enumerate(SETS))
dots=''.join(f'<button class="dot {"on" if o else "off"}">{e} {l}</button>' for e,l,o in OPTS)
cardC=f'<div class="stick">{stc}</div><div class="label"><i>Classique</i>{DESC}</div><div class="bursts">{bursts}</div><div class="dots">{dots}</div>'
BINC=["#3b7bd6","#e8453c","#79d45a"]
def binC(i,e,n,a,b):
  cls="none" if a==0 else ("part" if a<b else "")
  pr="" if a==0 else (PRODUCE[n][:2] if a<b else PRODUCE[n])
  return f'<div class="bin {cls}"><div class="pile">{pr}</div><div class="fr" style="background:{BINC[i%3]}"></div><div class="card2">{e} {n}<small>{a}/{b}</small></div></div>'
catsC='<div class="bins">'+''.join(binC(i,*p) for i,p in enumerate(PACKS))+'</div>'
bodyC=base(cardC,catsC,566).replace('<div class="mm">','<div class="mm vc">',1)

for fn,title,fonts,css,body in [("V8Etiquettes.dc.html","Marché : les étiquettes",FONTS_A,cssA,bodyA),("V8Comptoir.dc.html","Marché : le comptoir",FONTS_B,cssB,bodyB),("V8Stickers.dc.html","Marché : les stickers",FONTS_A,cssC,bodyC)]:
  open(os.path.join(R,'project',fn),'w',encoding='utf-8').write(page(title,fonts,css,body))
p=os.path.join(R,'project','canvas.json'); d=json.load(open(p,encoding='utf-8'))
if not any(pg['id']=='v7' for pg in d['pages']): d['pages'].insert(0,{"id":"v7","name":"Variantes du marché"})
d['launch']={"view":"canvas","page":"v7"}
for i,(fn,t) in enumerate([("V8Etiquettes.dc.html","A · Les étiquettes"),("V8Comptoir.dc.html","B · Le comptoir"),("V8Stickers.dc.html","C · Les stickers")]):
  d['boards'][fn]={"x":(i%2)*1360,"y":(i//2)*1250,"w":1280,"h":900,"title":t,"expand":"fill","page":"v7"}
  if fn not in d['order']: d['order'].append(fn)
d['notes']['t7']={"x":0,"y":-300,"text":"Variantes du marché : mode de jeu, réglages et catégories","kind":"title1","maxW":2640,"page":"v7","w":240}
d['notes']['n8a']={"x":0,"y":960,"w":520,"text":"A · Les étiquettes : les modes sont des étiquettes en carton suspendues à une ficelle, celle choisie est tamponnée « Choisi ! ». Les réglages sont des petites ardoises plantées comme les prix du marché, avec ‹ › pour changer. Les catégories sont des cagettes : pleines de produits si le pack est coché, à moitié si une partie, vides sinon.","fill":"green","page":"v7"}
d['notes']['n8b']={"x":1360,"y":960,"w":520,"text":"B · Le comptoir : les modes sont des planches clouées (l'aubergine pointe celle choisie). Tous les réglages tiennent sur un ticket de caisse, avec le total en bas = le résumé de la partie. Les catégories sont des sachets kraft avec une étiquette.","fill":"green","page":"v7"}
d['notes']['n8c']={"x":0,"y":2210,"w":520,"text":"C · Les stickers : chaque mode a sa couleur, comme les autocollants sur les fruits. Les réglages sont des étiquettes « promo » en étoile, lisibles de loin. Les catégories sont des bacs de couleur avec leur petite carte et les produits dessus.","fill":"green","page":"v7"}
for k in ['t7','n8a','n8b','n8c']:
  if k not in d['noteOrder']: d['noteOrder'].append(k)
json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=2)
print("ok12")
