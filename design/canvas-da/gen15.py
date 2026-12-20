import json,sys,os,re
R=sys.argv[1]
exec(open(os.path.join(R,'gen14.py'),encoding='utf-8').read())
P18=[("🎮","Jeux vidéo",12,12),("🎬","Films",12,12),("📺","Séries télé",9,9),("🍥","Animés",6,6),("🦸","Personnages",10,18),("🪐","Univers",3,3),("🎵","Musique",7,12),("📱","Internet",5,5),("🍔","Manger",18,21),
     ("🌍","Géographie",13,13),("🐾","Nature",8,8),("🧠","Culture G",18,18),("⚽","Sport",10,10),("🏷️","Marques",10,10),("🧦","Objets",18,18),("🎲","Divers",10,10),("🔤","Mots",10,10),("🔞","Adulte",0,24)]
COL=["#e8453c","#ffd84a","#3b7bd6","#ff5d9e","#7a35b8","#3fb3a4","#ff9a3c","#79d45a","#e8453c","#3b7bd6","#79d45a","#ff5d9e","#ff9a3c","#7a35b8","#ffd84a","#3fb3a4","#3b7bd6","#2d1846"]
css4=cssB+f'''
.vb .pl{{background:repeating-linear-gradient(176deg,#f2c891 0 7px,#e8b97f 7px 9px);box-shadow:0 5px 0 {D},0 10px 16px #0005}}
.vb .pl b{{font-size:19px;text-shadow:0 2px 0 #fff8}}
.vb .pl small{{opacity:.95;font-weight:900}}
.vb .pl .ic{{filter:drop-shadow(0 2px 0 #fff8)}}
.vb .pl.on b{{text-shadow:0 2px 0 {D}}}
.vb .hint{{font-size:27px;text-shadow:0 3px 0 {D},0 5px 12px #0007}}
.vb .ln .val{{flex:none;width:118px;justify-content:space-between}}
.k4h .slate{{position:absolute;left:496px;top:540px;display:flex;align-items:baseline;gap:8px;background:#2e4d3f;border:5px solid #b4723a;outline:3px solid {D};border-radius:6px;padding:0 14px 2px;font:400 21px 'Lilita One';color:#fff;transform:rotate(-2deg);box-shadow:0 5px 0 {D}}}
.k4h .slate b{{font:400 30px 'Caveat Brush';color:#ffd84a;font-weight:400}}
.k4h .slate small{{font:400 20px 'Caveat Brush';color:#f4f1e6}}
.k4h .note{{position:absolute;left:760px;top:550px;font:400 23px 'Caveat Brush';color:#fff;text-shadow:0 2px 0 {D},0 4px 10px #0006}}
.k4 .shelf{{position:absolute;left:500px;width:744px;height:80px}}
.k4 .shelf .board{{position:absolute;left:-10px;right:-10px;top:55px;height:9px;background:#8a5426;border:3px solid {D};border-radius:3px;box-shadow:0 3px 0 {D}}}
.k4 .shelf .row{{position:absolute;inset:0;display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:6px}}
.j4{{position:relative;height:80px;min-width:0;padding:0;background:none;border:0;color:{D}}}
.j4 .lid{{position:absolute;left:16px;right:16px;top:0;height:9px;background:var(--c);border:2px solid {D};border-radius:3px;box-sizing:border-box}}
.j4 .gl{{position:absolute;left:8px;right:8px;top:7px;height:48px;box-sizing:border-box;border:3px solid {D};border-radius:9px 9px 13px 13px;background:#ffffffd8;overflow:hidden}}
.j4 .fill{{position:absolute;left:0;right:0;bottom:0;background:var(--c);opacity:.88}}
.j4 .fill::before{{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:#fff6}}
.j4 .sh{{position:absolute;left:5px;top:5px;width:4px;height:26px;border-radius:3px;background:#fffa}}
.j4 .em{{position:absolute;left:0;right:0;top:5px;text-align:center;font-size:19px;line-height:1}}
.j4 .ct{{position:absolute;left:0;right:0;bottom:2px;text-align:center;font:900 11px Nunito;color:#fff;text-shadow:0 1px 0 {D},0 0 3px {D}}}
.j4 .nm{{position:absolute;left:-3px;right:-3px;top:64px;text-align:center;font:400 13px/16px 'Lilita One';color:#fff;text-shadow:0 2px 0 {D};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
.j4.part .gl{{box-shadow:0 0 0 3px #ff9a3c}}
.j4.none .gl{{background:#ffffff70}} .j4.none .em{{opacity:.4;filter:grayscale(1)}} .j4.none .ct{{color:{D};text-shadow:none}}
.j4.open{{transform:translateY(-6px)}} .j4.open .lid{{transform:translate(18px,-8px) rotate(28deg)}}
'''
def j4(i,e,n,a,b,cls=""):
  pct=round(100*a/b)
  return f'<button class="j4 {stt(a,b)} {cls}" style="--c:{COL[i]}"><span class="lid"></span><span class="gl"><span class="fill" style="height:{pct}%"></span><span class="sh"></span><span class="em">{e}</span><span class="ct">{a}/{b}</span></span><span class="nm">{n}</span></button>'
def shelves(openi=-1):
  rows=[P18[:9],P18[9:]]; out=''
  for r,(top,items) in enumerate(zip([602,690],rows)):
    out+=f'<div class="shelf" style="top:{top}px"><div class="board"></div><div class="row">'+''.join(j4(r*9+k,*p,cls="open" if r*9+k==openi else "") for k,p in enumerate(items))+'</div></div>'
  return out
HEAD='<div class="k4h"><div class="slate">Catégories <b>179</b><small>sur 219</small></div><div class="note">touche un bocal pour choisir ce qu\'il y a dedans ↓</div></div>'
cardB2=re.sub(r'<img class="hammer"[^>]*>\n?','',cardB)
def body4(extra=''):
  b=base(cardB2,HEAD+shelves(6 if extra else -1),548).replace('<div class="mm">','<div class="mm vb k4">'+extra,1)
  b=re.sub(r'<div class="lbl" style="left:500px;top:548px">Catégories <small[^<]*</small></div>\n','',b,count=1)
  return b.replace('192 catégories','179 catégories')
# ---- bocal ouvert ----
MUS=[("Chanteuses internationales",442,1),("Chanteurs internationaux",677,1),("Chanteuses francophones",250,1),("Chanteurs francophones",349,1),("Rappeurs français",262,1),("Rappeurs US",512,1),
     ("Groupes et duos",484,1),("Groupes de rock",326,0),("Tubes 2000 & 2010",285,0),("Genres musicaux",383,0),("Danses",401,0),("Instruments",383,0)]
cssO=css4+f'''
.ov{{position:absolute;inset:0;z-index:50;background:#1b0f2bb8}}
.pan{{position:absolute;left:130px;top:96px;width:1020px;height:690px;box-sizing:border-box;background:#f6e3c0;border:4px solid {D};border-radius:20px;box-shadow:0 10px 0 {D},0 24px 50px #0008}}
.pan .x{{position:absolute;right:-18px;top:-18px;width:52px;height:52px;border-radius:50%;background:#e8453c;border:4px solid {D};color:#fff;font:400 26px 'Lilita One';box-shadow:0 4px 0 {D}}}
.pan h2{{position:absolute;left:330px;top:26px;margin:0;font:400 46px 'Lilita One';color:{D}}}
.pan .sub{{position:absolute;left:334px;top:84px;width:640px;font:400 24px 'Caveat Brush';color:#a0442b}}
.bj{{position:absolute;left:42px;top:118px;width:240px;height:420px}}
.bj .lid{{position:absolute;left:150px;top:-46px;width:150px;height:30px;background:#ff9a3c;border:4px solid {D};border-radius:8px;transform:rotate(24deg);box-shadow:0 4px 0 {D}}}
.bj .neck{{position:absolute;left:36px;right:36px;top:0;height:22px;border:4px solid {D};border-bottom:0;border-radius:6px 6px 0 0;background:#ffffffd8}}
.bj .gl{{position:absolute;left:0;right:0;top:18px;bottom:0;border:5px solid {D};border-radius:40px 40px 50px 50px;background:#ffffffd8;overflow:hidden;box-shadow:0 8px 0 {D}}}
.bj .fill{{position:absolute;left:0;right:0;bottom:0;height:58%;background:#ff9a3c;animation:drain 2.4s cubic-bezier(.5,0,.3,1) .6s both}}
.bj .fill::before{{content:"";position:absolute;left:0;right:0;top:0;height:10px;background:#fff6}}
@keyframes drain{{from{{height:100%}}to{{height:58%}}}}
.bj .sh{{position:absolute;left:20px;top:30px;width:12px;height:150px;border-radius:8px;background:#fffb}}
.bj .stk{{position:absolute;left:0;right:0;bottom:20px;display:flex;flex-wrap:wrap;justify-content:center;gap:2px 6px;padding:0 24px;font-size:40px;line-height:1.1}}
.bj .lev{{position:absolute;right:14px;top:60px;bottom:30px;width:16px;border-right:3px solid {D}80;background:repeating-linear-gradient(180deg,{D}80 0 3px,transparent 3px 30px)}}
.bj .tag{{position:absolute;left:44px;right:44px;top:150px;background:#fff;border:3px solid {D};border-radius:8px;text-align:center;font:400 34px 'Lilita One';color:{D};transform:rotate(-4deg);box-shadow:0 4px 0 {D}}}
.bj .tag small{{display:block;font:800 15px Nunito;margin-top:-4px}}
.drop{{position:absolute;left:280px;top:310px;font-size:40px;animation:fall 1.4s ease-in 1.2s both}}
@keyframes fall{{from{{transform:translate(-120px,-60px) rotate(0);opacity:1}}to{{transform:translate(0,0) rotate(160deg);opacity:.25}}}}
@media (prefers-reduced-motion:reduce){{.bj .fill,.drop{{animation:none}}}}
.lst{{position:absolute;left:330px;top:160px;width:650px;display:grid;grid-template-columns:1fr 1fr;gap:10px 14px}}
.it2{{display:flex;align-items:center;gap:10px;height:48px;box-sizing:border-box;border:3px solid {D};border-radius:10px;background:#fff;padding:0 12px;font:400 18px 'Lilita One';color:{D};box-shadow:0 4px 0 {D};text-align:left}}
.it2 .bx{{flex:none;width:26px;height:26px;box-sizing:border-box;border:3px solid {D};border-radius:6px;background:#79d45a;font:900 16px/20px Nunito;text-align:center}}
.it2 span:nth-child(2){{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
.it2 small{{font:800 12px Nunito;opacity:.7}}
.it2.off{{background:#ffffff70;border-style:dashed;box-shadow:none;color:#2d1846a0}}
.it2.off .bx{{background:#fff}}
.acts{{position:absolute;left:330px;right:40px;bottom:34px;display:flex;align-items:center;gap:12px}}
.acts button{{border:4px solid {D};border-radius:16px;padding:10px 20px;font:400 22px 'Lilita One';color:{D};box-shadow:0 5px 0 {D};background:#fff}}
.acts .all{{background:#79d45a}}
.acts .ok{{margin-left:auto;background:#ffd84a;font-size:26px;padding:12px 28px}}
'''
items=''.join(f'<button class="it2 {"" if on else "off"}"><span class="bx">{"✓" if on else ""}</span><span>{n}</span><small>{w} mots</small></button>' for n,w,on in MUS)
OV=f'''<div class="ov"><div class="pan"><button class="x" aria-label="Fermer">✕</button>
<div class="bj"><div class="lid"></div><div class="neck"></div><div class="gl"><div class="fill"></div><div class="sh"></div><div class="lev"></div><div class="stk">🎤🎸🎧🎹🎷🥁🎻</div></div><div class="tag">🎵 Musique<small>7 / 12</small></div></div>
<div class="drop">🎺</div>
<h2>🎵 Musique</h2><div class="sub">7 catégories sur 12 dans le bocal : décoche pour en retirer, le bocal se vide.</div>
<div class="lst">{items}</div>
<div class="acts"><button class="all">Tout remettre</button><button>Tout vider</button><button class="ok">Refermer le bocal ✓</button></div>
</div></div>'''
boards=[("V10Bocaux.dc.html","Comptoir + bocaux (2 étagères)","1 · L'étal de bocaux",css4,body4()),
        ("V10BocalOuvert.dc.html","Bocal ouvert","2 · Quand on touche un bocal",cssO,body4(OV))]
for fn,title,_,css,body in boards:
  open(os.path.join(R,'project',fn),'w',encoding='utf-8').write(page(title,FONTS_B,css,body))
p=os.path.join(R,'project','canvas.json'); d=json.load(open(p,encoding='utf-8'))
if not any(pg['id']=='v9' for pg in d['pages']): d['pages'].insert(0,{"id":"v9","name":"Comptoir : étal de bocaux"})
d['launch']={"view":"canvas","page":"v9"}
for i,(fn,_,t,_,_) in enumerate(boards):
  d['boards'][fn]={"x":i*1360,"y":0,"w":1280,"h":900,"title":t,"expand":"fill","page":"v9"}
  if fn not in d['order']: d['order'].append(fn)
d['notes']['t9']={"x":0,"y":-300,"text":"Le comptoir avec l'étal de bocaux","kind":"title1","maxW":2640,"page":"v9","w":240}
N={"n10a":(0,960,"Retours appliqués : aubergine retirée derrière les modes ; planches plus claires avec ombre portée et texte plus contrasté ; ombre sur la phrase du mode ; flèches du ticket alignées. Les catégories deviennent un étal : les 18 vrais packs sur 2 étagères, chaque bocal se remplit de sa couleur selon ce qui est coché (Musique, Personnages et Manger sont à moitié, Adulte est vide). Le titre est une petite ardoise avec le compte."),
   "n10b":(1360,960,"Quand on touche un bocal, il s'ouvre au milieu de l'écran : le grand bocal à gauche, la liste de ses catégories à droite. Décocher une catégorie fait descendre le niveau (animation à l'ouverture de la planche) et un produit tombe du bocal. « Tout remettre », « Tout vider », puis « Refermer le bocal » pour revenir au salon.")}
for k,(x,y,t) in N.items():
  d['notes'][k]={"x":x,"y":y,"w":560,"text":t,"fill":"green","page":"v9"}
for k in ['t9',*N]:
  if k not in d['noteOrder']: d['noteOrder'].append(k)
json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=2)
print("ok15")
