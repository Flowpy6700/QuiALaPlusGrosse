import json,sys,os,re
R=sys.argv[1]
exec(open(os.path.join(R,'gen15.py'),encoding='utf-8').read())
OR="#ff9a3c"
HEAD2='<div class="k4h"><div class="slate">Catégories <b>179</b><small>sur 219</small><i>touche un bocal pour l\'ouvrir</i></div></div>'
cssH=f'''
.k4h .slate{{top:530px;flex-wrap:wrap;width:250px;box-sizing:border-box;row-gap:0}}
.k4h .slate i{{display:block;width:100%;margin-top:-8px;font:400 18px 'Caveat Brush';font-style:normal;color:#cfe6d8}}
'''
# --- A : étal calme (une seule couleur, pas de compteur sur le verre) ---
cssA5=css4+cssH+f'''
.k5 .j4 .ct{{display:none}}
.k5 .j4.part .gl{{box-shadow:none}}
.k5 .shelf .row{{gap:10px}}
.k4 .j4 .nm{{top:69px}}
'''
def shelves5(openi=-1):
  out=''
  for r,(top,items) in enumerate(zip([606,694],[P18[:9],P18[9:]])):
    js=''
    for k,(e,n,a,b) in enumerate(items):
      i=r*9+k; pct=round(100*a/b)
      js+=f'<button class="j4 {stt(a,b)} {"open" if i==openi else ""}" style="--c:{OR}"><span class="lid" style="background:#e8453c"></span><span class="gl"><span class="fill" style="height:{pct}%"></span><span class="sh"></span><span class="em">{e}</span></span><span class="nm">{n}</span></button>'
    out+=f'<div class="shelf" style="top:{top}px"><div class="board"></div><div class="row">{js}</div></div>'
  return out
def body5(extra='',shelf=None,cls="k5"):
  b=base(cardB2,HEAD2+(shelf if shelf is not None else shelves5(6 if extra else -1)),548).replace('<div class="mm">',f'<div class="mm vb k4 {cls}">'+extra,1)
  b=re.sub(r'<div class="lbl" style="left:500px;top:548px">Catégories <small[^<]*</small></div>\n','',b,count=1)
  return b.replace('192 catégories','179 catégories')
# --- B : une étagère à la fois (9 grands bocaux, flèches) ---
cssB6=css4+cssH+f'''
.k6 .shelf{{left:548px;width:648px;height:150px}}
.k6 .shelf .board{{top:110px;height:11px;left:-14px;right:-14px}}
.k6 .shelf .row{{gap:8px}}
.k6 .j4{{height:150px}}
.k6 .j4 .lid{{left:12px;right:12px;height:12px}}
.k6 .j4 .gl{{top:9px;height:100px;border-radius:14px 14px 20px 20px}}
.k6 .j4 .sh{{height:50px;width:5px}}
.k6 .j4 .em{{font-size:30px;top:12px}}
.k6 .j4 .ct{{font-size:13px;bottom:5px}}
.k6 .j4 .nm{{top:126px;left:-8px;right:-8px;font-size:14px;line-height:18px}}
.k6 .arr{{position:absolute;top:640px;width:46px;height:46px;border-radius:50%;background:#ffd84a;border:4px solid {D};font:400 26px/1 'Lilita One';color:{D};box-shadow:0 4px 0 {D};padding:0}}
.k6 .arr.off{{background:#ffffff90;box-shadow:none;color:#2d184680}}
.k6 .dots{{position:absolute;left:820px;top:770px;display:flex;gap:8px;align-items:center;font:400 18px 'Caveat Brush';color:#fff;text-shadow:0 2px 0 {D}}}
.k6 .dots b{{width:12px;height:12px;border-radius:50%;border:3px solid {D};background:#fff}} .k6 .dots b.on{{background:#ffd84a}}
'''
js6=''.join(j4(k,*p) for k,p in enumerate(P18[:9]))
shelf6=f'<button class="arr off" style="left:490px" aria-label="Étagère précédente">‹</button><div class="shelf" style="top:606px"><div class="board"></div><div class="row">{js6}</div></div><button class="arr" style="left:1206px" aria-label="Étagère suivante">›</button><div class="dots"><b class="on"></b><b></b> étagère 1 sur 2</div>'
# --- bocal ouvert sur l'étal calme ---
OV2=OV.replace('<div class="lid"></div><div class="neck">','<div class="lid" style="background:#e8453c"></div><div class="neck">')
cssO5=cssO+cssH+'''.k5 .j4 .ct{display:none} .k5 .shelf .row{gap:10px} .k4 .j4 .nm{top:69px}
.bj .fill{background:#ff9a3c}'''
# --- test du micro : l'aubergine parle ---
AUBSVG='''<svg width="220" height="300" viewBox="0 0 220 300" aria-hidden="true">
<path d="M102 10 h16 v40 h-16z" fill="#5cbf3f" stroke="#2d1846" stroke-width="5"/>
<path d="M110 50 C170 50 204 120 198 190 C192 262 152 294 110 294 C68 294 28 262 22 190 C16 120 50 50 110 50Z" fill="#7a35b8" stroke="#2d1846" stroke-width="6"/>
<path d="M52 72 C66 32 154 32 168 72 C146 58 132 80 110 62 C88 80 74 58 52 72Z" fill="#5cbf3f" stroke="#2d1846" stroke-width="6" stroke-linejoin="round"/>
<circle cx="80" cy="130" r="12" fill="#2d1846"/><circle cx="140" cy="130" r="12" fill="#2d1846"/><circle cx="84" cy="126" r="4" fill="#fff"/><circle cx="144" cy="126" r="4" fill="#fff"/>
<ellipse cx="56" cy="158" rx="12" ry="8" fill="#ff7eb6" opacity=".6"/><ellipse cx="164" cy="158" rx="12" ry="8" fill="#ff7eb6" opacity=".6"/>
<g class="mouth"><ellipse cx="110" cy="168" rx="22" ry="20" fill="#2d1846"/><ellipse cx="110" cy="178" rx="12" ry="7" fill="#ff5d6c"/></g>
</svg>'''
cssM=cssO5+f'''
.pm .stage{{position:absolute;left:24px;right:24px;top:120px;height:410px;border-radius:14px;overflow:hidden;background:#3fb3a4;border:3px solid {D}}}
.pm .floor{{position:absolute;left:0;right:0;bottom:0;height:90px;background:repeating-linear-gradient(180deg,#c98447 0 30px,#b4723a 30px 33px);border-top:4px solid {D}}}
.pm .star{{position:absolute;left:60px;top:70px;transform-origin:50% 100%;animation:bob 1.2s ease-in-out infinite}}
@keyframes bob{{0%,100%{{transform:rotate(-3deg)}}50%{{transform:rotate(3deg) translateY(-4px)}}}}
.pm .mouth{{transform-origin:110px 168px;animation:talk .28s ease-in-out infinite alternate}}
@keyframes talk{{from{{transform:scaleY(.25)}}to{{transform:scaleY(1.15)}}}}
.pm .w{{position:absolute;left:230px;top:220px;background:#fff;border:3px solid {D};border-radius:16px;padding:6px 16px;font:400 28px 'Lilita One';box-shadow:0 4px 0 {D};opacity:0;animation:fly 3.6s ease-out infinite;white-space:nowrap}}
@keyframes fly{{0%{{opacity:0;transform:translate(0,0) scale(.4)}}10%{{opacity:1;transform:translate(40px,-10px) scale(1) rotate(-4deg)}}80%{{opacity:1}}100%{{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1.05) rotate(var(--r))}}}}
.pm .w.ok{{background:#79d45a}}
.pm .w.ok::after{{content:" ✓"}}
.pm .vu{{position:absolute;left:24px;bottom:30px;display:flex;align-items:center;gap:12px;font:400 22px 'Lilita One';color:{D}}}
.pm .vu .wv{{display:flex;align-items:center;gap:4px;height:34px;padding:0 12px;border:3px solid {D};border-radius:12px;background:#fff}}
.pm .vu .wv i{{width:6px;border-radius:3px;background:#3fb3a4;animation:vu .5s ease-in-out infinite alternate}}
@keyframes vu{{from{{height:6px}}to{{height:26px}}}}
.pm .leg{{position:absolute;left:330px;bottom:40px;font:800 16px Nunito;color:{D}}}
.pm .leg b{{background:#79d45a;border:2px solid {D};border-radius:8px;padding:0 8px}}
@media (prefers-reduced-motion:reduce){{.pm *{{animation:none!important}}.pm .w{{opacity:1}}}}
'''
W=[("Paris",1,"520px","-150px","6deg"),("Lyon",0,"640px","-40px","-5deg"),("Marseille",1,"470px","-200px","-8deg"),("Lille",1,"620px","-120px","4deg"),("Nantes",1,"420px","-30px","9deg"),("Bordo",0,"560px","10px","-3deg")]
words=''.join(f'<span class="w {"ok" if ok else ""}" style="--dx:{dx};--dy:{dy};--r:{r};animation-delay:{i*0.6:.1f}s">{w}</span>' for i,(w,ok,dx,dy,r) in enumerate(W))
bars=''.join(f'<i style="animation-delay:{k*0.07:.2f}s"></i>' for k in range(10))
OVM=f'''<div class="ov"><div class="pan pm"><button class="x" aria-label="Fermer">✕</button>
<h2 style="left:30px">🎤 Test du micro</h2><div class="sub" style="left:34px;top:84px;width:900px">Dis des villes de France : l'aubergine répète tout ce que le micro entend.</div>
<div class="stage"><div class="floor"></div><div class="star">{AUBSVG}</div>{words}</div>
<div class="vu">Volume<span class="wv" aria-hidden="true">{bars}</span></div>
<div class="leg"><b>en vert</b> : les mots que le jeu a reconnus</div>
<div class="acts" style="left:auto"><button class="ok">Ça marche, on joue ✓</button></div>
</div></div>'''
boards=[("V11Etal.dc.html","Étal calme","1 · L'étal, en plus calme",cssA5,body5()),
        ("V11Etagere.dc.html","Une étagère à la fois","1 bis · Une étagère à la fois",cssB6,body5(shelf=shelf6,cls="k6")),
        ("V11BocalOuvert.dc.html","Bocal ouvert","2 · Quand on touche un bocal (validé)",cssO5,body5(OV2)),
        ("V11Micro.dc.html","Test du micro","3 · Tester le micro : l'aubergine parle",cssM,body5(OVM))]
FIX='''
.mm .slate{transform:none}
.k4h .slate{transform:rotate(-2deg)}
.bj .lid{left:-34px;top:-44px;transform:rotate(-20deg)}
.pan .sub{left:334px;width:640px}
'''
boards=[(fn,t,tt,css+FIX,body) for fn,t,tt,css,body in boards]
for fn,title,_,css,body in boards:
  open(os.path.join(R,'project',fn),'w',encoding='utf-8').write(page(title,FONTS_B,css,body))
p=os.path.join(R,'project','canvas.json'); d=json.load(open(p,encoding='utf-8'))
for k in ["V10Bocaux.dc.html","V10BocalOuvert.dc.html"]:
  d['boards'].pop(k,None)
  if k in d['order']: d['order'].remove(k)
for k in ['n10a','n10b']:
  d['notes'].pop(k,None)
  if k in d['noteOrder']: d['noteOrder'].remove(k)
d['launch']={"view":"canvas","page":"v9"}
pos=[(0,0),(1360,0),(0,1250),(1360,1250)]
for (fn,_,t,_,_),(x,y) in zip(boards,pos):
  d['boards'][fn]={"x":x,"y":y,"w":1280,"h":900,"title":t,"expand":"fill","page":"v9"}
  if fn not in d['order']: d['order'].append(fn)
N={"n11a":(0,960,"1 · L'étal en plus calme : tous les bocaux ont la même couleur et il n'y a plus de chiffres sur le verre. On lit juste le niveau : plein, à moitié, vide. La phrase est rangée dans l'ardoise."),
   "n11b":(1360,960,"1 bis · Une étagère à la fois : 9 bocaux plus grands, avec leur couleur et leur compte. Les flèches passent à l'étagère suivante (2 étagères pour les 18 packs)."),
   "n11c":(0,2210,"2 · Validé : le bocal s'ouvre au milieu, on coche ses catégories, le niveau descend quand on en retire."),
   "n11d":(1360,2210,"3 · « Tester le micro » ouvre la même fenêtre : l'aubergine parle et les mots entendus sortent de sa bouche. En vert, ceux que le jeu reconnaît. « Ça marche, on joue » referme.")}
for k,(x,y,t) in N.items():
  d['notes'][k]={"x":x,"y":y,"w":560,"text":t,"fill":"green","page":"v9"}
  if k not in d['noteOrder']: d['noteOrder'].append(k)
json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=2)
print("ok16")
