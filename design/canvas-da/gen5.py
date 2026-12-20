import json,sys,os
R=sys.argv[1]
AUB="/_blob/95c98e5be0ab210ac22f4da746adb4ab"; AFK="/_blob/17b206b21270ebba809834d552e8aacb"
MODES=[("Classique","sans limite"),("Solo","1 joueur"),("Défi du jour","solo"),("Duo enchères","4 max"),("Duo simultané","4 max"),("Coop","3 max")]
PACKS=[("🎮","Jeux vidéo",12,12),("🎬","Films",12,12),("📺","Séries & télé",9,9),("🎵","Musique",12,12),("🍔","Manger & boire",18,21),("🌍","Géographie",13,13),("⚽","Sport",10,10),("🧠","Culture G",18,18),("🔞","Adulte",0,24)]
PL=["Rafy","Flowpy","Marzo"]
SET=[("Manches",["3","5","8","10"],1),("Durée du défi",["30 s","60 s","90 s"],1),("Temps pour surenchérir",["10 s","20 s","∞"],1)]
TOG=[("Annonces à la voix",1),("Ambiance sonore",1),("Jokers",0)]

def page(title,fonts,css,body):
  return f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{fonts}&display=swap">
<style>
body{{margin:0}}
button{{cursor:pointer;font:inherit}}
{css}
</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1280,"height":900}}}}'>
class Component extends DCLogic {{
  renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''

# ---------- 1. Cartoon : le potager ----------
INK="#2d1846"
css1='''
.pg{position:relative;width:1280px;height:900px;overflow:hidden;background:#8fdcf5;font-family:Nunito,sans-serif;color:#2d1846}
.pg h1{position:absolute;left:150px;top:30px;margin:0;font:400 56px 'Lilita One',sans-serif;color:#fff;letter-spacing:.01em;
 text-shadow:3px 0 0 #2d1846,-3px 0 0 #2d1846,0 3px 0 #2d1846,0 -3px 0 #2d1846,3px 3px 0 #2d1846,-3px -3px 0 #2d1846,3px -3px 0 #2d1846,-3px 3px 0 #2d1846,0 8px 0 #2d1846}
.pg h2{margin:0 0 12px;font:400 24px 'Lilita One',sans-serif;display:flex;align-items:center;gap:10px}
.pg h2 i{font-style:normal;width:32px;height:32px;border-radius:50%;background:#ffd84a;border:3px solid #2d1846;display:inline-flex;align-items:center;justify-content:center;font-size:17px}
.wob{position:absolute;background:#fff;border:4px solid #2d1846;border-radius:22px 30px 20px 34px/30px 20px 34px 22px;box-shadow:0 7px 0 #2d1846;padding:16px 18px;box-sizing:border-box}
.md{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.md button{border:3px solid #2d1846;border-radius:16px 22px 14px 20px;background:#fff;padding:9px 8px;font:400 18px 'Lilita One',sans-serif;color:#2d1846;box-shadow:0 4px 0 #2d1846;line-height:1.1}
.md button small{display:block;font:700 12px Nunito;opacity:.75}
.md button.on{background:#7a35b8;color:#fff}
.md button:nth-child(odd){transform:rotate(-1.5deg)} .md button:nth-child(even){transform:rotate(1.2deg)}
.sign{position:absolute;left:440px;top:118px;width:400px}
.board{position:relative;background:repeating-linear-gradient(180deg,#c98447 0 58px,#b4723a 58px 62px);border:4px solid #2d1846;border-radius:14px;box-shadow:0 7px 0 #2d1846;padding:18px 20px;display:flex;gap:16px;align-items:center;transform:rotate(-2deg)}
.board .qr{width:112px;height:112px;background:#fff;border:3px solid #2d1846;border-radius:10px;flex:none;display:flex;align-items:center;justify-content:center;font:700 11px Nunito}
.board .lbl{font:800 15px Nunito;color:#fff3dc}
.board .code{font:400 80px 'Lilita One',sans-serif;color:#fff;line-height:1;text-shadow:0 5px 0 #2d1846;letter-spacing:.04em}
.board .hint{font:700 13px Nunito;color:#fff3dc}
.post{position:absolute;top:100%;width:18px;height:160px;background:#a0612f;border:4px solid #2d1846;border-top:0}
.vu{display:flex;gap:22px;margin-bottom:14px;margin-top:6px}
.vu .lb{font:800 13px Nunito;margin-bottom:6px}
.vu .st{display:flex;align-items:flex-end;gap:8px;height:96px}
.vu button{border:0;background:none;padding:0;display:flex;flex-direction:column;align-items:center;gap:4px;font:800 13px Nunito;color:#2d1846}
.vu .stem{width:9px;border-radius:5px;background:#5cbf3f;border:2px solid #2d1846;position:relative}
.vu .stem:after{content:"";position:absolute;left:-11px;top:-10px;width:14px;height:9px;border-radius:9px 0;background:#79d45a;border:2px solid #2d1846}
.vu .off .stem{background:#d9efc9}.vu .off .stem:after{background:#d9efc9}
.vu .sel .fl{width:22px;height:22px;border-radius:50%;background:#ffd84a;border:3px solid #2d1846;box-shadow:0 0 0 5px #ff7eb6;margin-bottom:-4px;position:relative;z-index:1}
.tg{display:flex;gap:16px;flex-wrap:wrap}
.tg label{display:flex;align-items:center;gap:8px;font:800 14px Nunito}
.tg .sw{width:46px;height:26px;border-radius:14px;border:3px solid #2d1846;background:#e6e1ee;position:relative;box-sizing:border-box}
.tg .sw.on{background:#79d45a}
.tg .sw b{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;border:2px solid #2d1846}
.tg .sw.on b{left:auto;right:2px}
.veg{position:absolute;display:flex;flex-direction:column;align-items:center}
.veg .nm{margin-top:-4px;background:#fff;border:3px solid #2d1846;border-radius:10px;padding:2px 12px;font:400 18px 'Lilita One',sans-serif;box-shadow:0 4px 0 #2d1846}
.pk{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.pk .p{border:3px solid #2d1846;border-radius:14px;background:#fff;overflow:hidden;box-shadow:0 4px 0 #2d1846}
.pk .p .top{display:flex;align-items:center;gap:8px;padding:8px 10px;font:400 17px 'Lilita One',sans-serif}
.pk .p .top span.e{font-size:20px}
.pk .p .top button{margin-left:auto;width:28px;height:28px;border-radius:50%;border:3px solid #2d1846;background:#ffd84a;font:800 15px Nunito;line-height:1;padding:0}
.pk .gauge{display:flex;align-items:center;gap:8px;padding:0 10px 10px}
.pk .bar{flex:1;height:14px;border:3px solid #2d1846;border-radius:9px;background:#eef6e8;overflow:hidden}
.pk .bar i{display:block;height:100%;background:#79d45a}
.pk .gauge small{font:800 12px Nunito}
.pk .p.none{opacity:.55}
.go{position:absolute;right:36px;bottom:30px;border:4px solid #2d1846;border-radius:22px 28px 20px 30px;background:#ffd84a;padding:16px 38px;font:400 30px 'Lilita One',sans-serif;color:#2d1846;box-shadow:0 8px 0 #2d1846;transform:rotate(-1.5deg)}
.mic{position:absolute;left:36px;bottom:40px;display:flex;align-items:center;gap:14px;font:800 15px Nunito;color:#fff;text-shadow:0 2px 0 #2d1846}
.mic button{display:flex;align-items:center;gap:10px;border:3px solid #2d1846;border-radius:999px;background:#fff;padding:9px 16px;font:400 17px 'Lilita One',sans-serif;color:#2d1846;box-shadow:0 4px 0 #2d1846}
'''
def face(col,leaf="#5cbf3f",mood=0):
  mouth='<path d="M30 58 q14 14 28 0" stroke="#2d1846" stroke-width="4" fill="none" stroke-linecap="round"/>' if mood==0 else '<ellipse cx="44" cy="60" rx="8" ry="9" fill="#2d1846"/>'
  return f'''<svg width="96" height="110" viewBox="0 0 88 100" aria-hidden="true"><path d="M44 18 C30 0 18 8 26 18 M44 18 C58 0 70 8 62 18" fill="{leaf}" stroke="#2d1846" stroke-width="4"/><ellipse cx="44" cy="56" rx="38" ry="40" fill="{col}" stroke="#2d1846" stroke-width="4"/><circle cx="31" cy="46" r="6" fill="#2d1846"/><circle cx="57" cy="46" r="6" fill="#2d1846"/><circle cx="33" cy="44" r="2" fill="#fff"/><circle cx="59" cy="44" r="2" fill="#fff"/>{mouth}<ellipse cx="22" cy="58" rx="6" ry="4" fill="#ff7eb6" opacity=".6"/><ellipse cx="66" cy="58" rx="6" ry="4" fill="#ff7eb6" opacity=".6"/></svg>'''
modes1=''.join(f'<button class="{"on" if i==0 else ""}">{m}<small>{s}</small></button>' for i,(m,s) in enumerate(MODES))
def vu1():
  out=''
  for lb,vals,k in [("Manches",SET[0][1],1),("Durée",SET[1][1],1),("Surenchère",SET[2][1],1)]:
    bt=''.join(f'<button class="{"sel" if i==k else ("off" if i>k else "")}">{"<span class=fl></span>" if i==k else ""}<span class="stem" style="height:{18+16*i}px"></span>{v}</button>' for i,v in enumerate(vals))
    out+=f'<div><div class="lb">{lb}</div><div class="st">{bt}</div></div>'
  return out
tg1=''.join(f'<label><span class="sw {"on" if o else ""}"><b></b></span>{l}</label>' for l,o in TOG)
pk1=''.join(f'<div class="p {"none" if a==0 else ""}"><div class="top"><span class="e">{e}</span>{n}<button aria-label="Ouvrir {n}">›</button></div><div class="gauge"><span class="bar"><i style="width:{int(100*a/b)}%;{"background:#ffb23f" if 0<a<b else ""}"></i></span><small>{a}/{b}</small></div></div>' for e,n,a,b in PACKS)
COLS=[("#b05de0","#5cbf3f",0),("#ff8a3d","#5cbf3f",0),("#ff5d6c","#5cbf3f",1)]
vegs=''.join(f'<div class="veg" style="left:{40+i*118}px;top:{556+(i%2)*18}px">{face(c,l,m)}<span class="nm">{i+1}. {n}</span></div>' for i,(n,(c,l,m)) in enumerate(zip(PL,COLS)))
body1=f'''<div class="pg">
<svg style="position:absolute;inset:0" width="1280" height="900" aria-hidden="true">
 <circle cx="1170" cy="40" r="110" fill="#ffd84a" stroke="#2d1846" stroke-width="4"/>
 <g fill="#fff" stroke="#2d1846" stroke-width="4"><path d="M560 95 a26 26 0 0 1 48 -14 a30 30 0 0 1 56 8 a22 22 0 0 1 4 42 h-104 a20 20 0 0 1 -4 -36z"/></g>
 <path d="M0 520 C200 460 360 500 520 540 C700 585 900 470 1280 500 V900 H0Z" fill="#79d45a" stroke="#2d1846" stroke-width="4"/>
 <path d="M0 640 C260 600 520 690 800 650 C1000 620 1150 660 1280 640 V900 H0Z" fill="#5cbf3f"/>
 <g fill="#2d1846" opacity=".18"><circle cx="120" cy="780" r="5"/><circle cx="300" cy="840" r="4"/><circle cx="420" cy="760" r="5"/><circle cx="200" cy="700" r="3"/></g>
</svg>
<img src="{AUB}" alt="" style="position:absolute;left:34px;top:8px;width:110px;height:110px;object-fit:contain;transform:rotate(-14deg)">
<h1>Qui a la plus grosse ?</h1>
<img src="{AFK}" alt="AFK Games" style="position:absolute;right:40px;top:150px;height:30px;filter:invert(1) brightness(.3)">
<div class="wob" style="left:36px;top:130px;width:380px"><h2><i>1</i>Mode de jeu</h2><div class="md">{modes1}</div></div>
<div class="sign"><div class="board"><div class="qr">QR code</div><div><div class="lbl">Code de la partie</div><div class="code">3ZNDU</div><div class="hint">Scanne ou tape le code sur ton téléphone</div></div><span class="post" style="left:70px"></span><span class="post" style="right:70px"></span></div></div>
<div class="wob" style="left:864px;top:190px;width:380px"><h2><i>3</i>Réglages</h2><div class="vu">{vu1()}</div><div class="tg">{tg1}</div></div>
<div style="position:absolute;left:40px;top:500px;font:400 24px 'Lilita One',sans-serif;color:#fff;text-shadow:0 3px 0 #2d1846;display:flex;align-items:center;gap:10px"><i style="font-style:normal;width:32px;height:32px;border-radius:50%;background:#ffd84a;border:3px solid #2d1846;display:inline-flex;align-items:center;justify-content:center;font-size:17px;color:#2d1846;text-shadow:none">2</i>Les joueurs poussent ici</div>
{vegs}
<div class="veg" style="left:394px;top:600px;opacity:.85"><div style="width:76px;height:76px;border-radius:50%;border:4px dashed #2d1846;background:rgba(255,255,255,.4);display:flex;align-items:center;justify-content:center;font:400 34px 'Lilita One';color:#2d1846">+</div><span class="nm" style="margin-top:8px;font-size:15px">place libre</span></div>
<div class="wob" style="left:500px;top:470px;width:744px"><h2><i>4</i>Catégories</h2><div class="pk">{pk1}</div></div>
<div class="mic"><button>🎤 Tester le micro</button>Classique, 3 joueurs, 5 manches de 60 s</div>
<button class="go">Ouvrir les enchères !</button>
</div>'''
# fix overlap: categories panel ends ~ y 790; go button bottom 30 → move categories up a bit by smaller tiles
open(os.path.join(R,'project','V4Potager.dc.html'),'w',encoding='utf-8').write(page("Piste v4 — Cartoon : le potager","family=Lilita+One&family=Nunito:wght@700;800",css1,body1))

# ---------- 2. Jeu télé à paillettes ----------
css2='''
.tv{position:relative;width:1280px;height:900px;overflow:hidden;font-family:'Archivo',sans-serif;color:#fff;
 background:repeating-linear-gradient(90deg,#8e0c2a 0 22px,#b8173c 22px 40px,#d0234a 40px 48px,#b8173c 48px 62px,#8e0c2a 62px 80px)}
.val{position:absolute;left:0;right:0;top:0;height:56px;background:#8e0c2a;border-bottom:6px solid #ffc83d}
.val:after{content:"";position:absolute;left:0;right:0;bottom:-30px;height:30px;background:radial-gradient(circle at 40px 0,#8e0c2a 38px,transparent 39px) 0 0/80px 30px}
.floor{position:absolute;left:-100px;right:-100px;bottom:-260px;height:520px;border-radius:50%;background:#1d2a8c;border-top:8px solid #ffc83d}
.spot{position:absolute;top:-40px;width:420px;height:980px;background:linear-gradient(180deg,rgba(255,244,210,.34),rgba(255,244,210,0) 85%);clip-path:polygon(44% 0,56% 0,100% 100%,0 100%);pointer-events:none}
.marq{position:absolute;left:300px;top:72px;width:680px;height:250px;box-sizing:border-box;border-radius:28px;padding:16px;
 background:radial-gradient(circle,#fff6c9 0 4px,#ffb800 5px 6px,transparent 7px) 0 0/26px 26px,#e8a300;box-shadow:0 10px 0 #7a5200}
.marq .in{height:100%;border-radius:16px;background:#2a0f5e;display:flex;align-items:center;gap:22px;padding:0 26px;box-sizing:border-box;box-shadow:inset 0 0 0 4px #7a5200}
.marq .ttl{font:400 34px 'Bungee',sans-serif;color:#ffd24a;line-height:1.05;text-shadow:0 0 18px rgba(255,210,74,.5)}
.marq .lbl{font:700 14px Archivo;color:#cbb8ff;margin-top:8px}
.marq .code{font:400 84px 'Bungee',sans-serif;color:#fff;letter-spacing:.04em;line-height:1;text-shadow:0 0 22px #ff5fa2,0 0 4px #fff}
.marq .qr{width:130px;height:130px;flex:none;background:#fff;border-radius:12px;display:flex;align-items:center;justify-content:center;color:#2a0f5e;font:700 12px Archivo;margin-left:auto}
.desk{position:absolute;width:250px;box-sizing:border-box;background:#22145a;border:4px solid #ffc83d;border-radius:20px;padding:16px;box-shadow:0 8px 0 #5c3d00}
.desk h2{margin:0 0 12px;font:400 19px 'Bungee',sans-serif;color:#ffd24a}
.lit{display:flex;flex-direction:column;gap:8px}
.lit button{display:flex;align-items:center;gap:10px;border:2px solid #4b3a99;background:#2f1f75;border-radius:12px;padding:9px 12px;color:#fff;font:700 15px Archivo;text-align:left}
.lit button i{width:12px;height:12px;border-radius:50%;background:#4b3a99;flex:none}
.lit button small{margin-left:auto;font:600 12px Archivo;color:#b9abef}
.lit button.on{background:#ffc83d;border-color:#fff1b8;color:#2a0f5e;box-shadow:0 0 18px rgba(255,200,61,.6)}
.lit button.on i{background:#ff3d6e;box-shadow:0 0 8px #ff3d6e}
.lit button.on small{color:#5c3d00}
.led{margin-bottom:12px}
.led .lb{font:700 13px Archivo;color:#cbb8ff;margin-bottom:6px}
.led .row{display:flex;gap:8px;align-items:flex-end}
.led button{border:0;background:none;padding:0;display:flex;flex-direction:column;align-items:center;gap:5px;color:#b9abef;font:700 12px Archivo}
.led button.sel{color:#fff}
.led .seg{display:flex;flex-direction:column-reverse;gap:3px}
.led .seg i{width:30px;height:7px;border-radius:2px;background:#3b2d80}
.led .seg i.g{background:#3cf08a;box-shadow:0 0 6px #3cf08a}.led .seg i.y{background:#ffd24a;box-shadow:0 0 6px #ffd24a}.led .seg i.r{background:#ff4f6e;box-shadow:0 0 6px #ff4f6e}
.led button.sel .val2{background:#ffc83d;color:#2a0f5e;border-radius:6px;padding:1px 6px}
.sw2{display:flex;flex-direction:column;gap:8px;margin-top:4px}
.sw2 label{display:flex;align-items:center;gap:10px;font:700 14px Archivo}
.sw2 b{width:16px;height:16px;border-radius:50%;background:#3b2d80;border:2px solid #6a59c2}
.sw2 b.on{background:#3cf08a;border-color:#b8ffd6;box-shadow:0 0 10px #3cf08a}
.wall{position:absolute;left:300px;top:352px;width:680px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.wall .t{background:#22145a;border:3px solid #ffc83d;border-radius:14px;padding:9px 12px}
.wall .t.none{border-color:#5a4a9e;opacity:.7}
.wall .t .n{display:flex;align-items:center;gap:8px;font:800 15px Archivo}
.wall .t .n button{margin-left:auto;border:0;background:#ffc83d;color:#2a0f5e;border-radius:6px;width:24px;height:24px;font:800 14px Archivo;padding:0}
.bulbs{display:flex;gap:4px;margin-top:8px;align-items:center}
.bulbs i{width:11px;height:11px;border-radius:50%;background:#3b2d80}
.bulbs i.on{background:#fff2a8;box-shadow:0 0 6px #ffd24a}
.bulbs small{margin-left:auto;font:700 12px Archivo;color:#cbb8ff}
.pod{position:absolute;bottom:60px;display:flex;flex-direction:column;align-items:center}
.pod .head{width:70px;height:70px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:400 30px 'Bungee';color:#2a0f5e;border:4px solid #fff;box-shadow:0 0 20px rgba(255,255,255,.4)}
.pod .stick{width:10px;height:20px;background:#fff}
.pod .box{width:130px;height:70px;background:linear-gradient(#3a4dd1,#2534a8);clip-path:polygon(8% 0,92% 0,100% 100%,0 100%);display:flex;align-items:center;justify-content:center;font:800 18px Archivo;border-top:5px solid #ffc83d}
.go2{position:absolute;right:40px;bottom:46px;border:0;border-radius:20px;background:#ffc83d;color:#2a0f5e;padding:18px 34px;font:400 24px 'Bungee',sans-serif;box-shadow:0 8px 0 #7a5200,0 0 30px rgba(255,200,61,.5)}
.mic2{position:absolute;left:40px;bottom:56px;display:flex;flex-direction:column;gap:8px;font:600 13px Archivo;color:#d8ccff;max-width:240px}
.mic2 button{align-self:flex-start;border:3px solid #ffc83d;border-radius:999px;background:#22145a;color:#fff;padding:9px 16px;font:800 15px Archivo}
'''
lit=''.join(f'<button class="{"on" if i==0 else ""}"><i></i>{m}<small>{s}</small></button>' for i,(m,s) in enumerate(MODES))
def leds():
  out=''
  for lb,vals,k in SET:
    bt=''
    for i,v in enumerate(vals):
      n=2+2*i; segs=''
      for j in range(n):
        c=('g' if j<4 else 'y' if j<6 else 'r') if i<=k else ''
        segs+=f'<i class="{c}"></i>'
      bt+=f'<button class="{"sel" if i==k else ""}"><span class="seg">{segs}</span><span class="val2">{v}</span></button>'
    out+=f'<div class="led"><div class="lb">{lb}</div><div class="row">{bt}</div></div>'
  return out
sw2=''.join(f'<label><b class="{"on" if o else ""}"></b>{l}</label>' for l,o in TOG)
def bulbs(a,b):
  on=round(10*a/b); return ''.join(f'<i class="{"on" if j<on else ""}"></i>' for j in range(10))+f'<small>{a}/{b}</small>'
wall=''.join(f'<div class="t {"none" if a==0 else ""}"><div class="n">{e} {n}<button aria-label="Ouvrir {n}">›</button></div><div class="bulbs">{bulbs(a,b)}</div></div>' for e,n,a,b in PACKS)
PC=["#ff5fa2","#3cf08a","#4fd8ff"]
pods=''.join(f'<div class="pod" style="left:{330+i*140}px"><div class="head" style="background:{PC[i]}">{i+1}</div><div class="stick"></div><div class="box">{n}</div></div>' for i,n in enumerate(PL))
pods+=f'<div class="pod" style="left:750px;opacity:.6"><div class="head" style="background:transparent;border-style:dashed;color:#fff;box-shadow:none">+</div><div class="stick" style="opacity:.4"></div><div class="box" style="font-weight:600;font-size:15px">place libre</div></div>'
body2=f'''<div class="tv">
<div class="floor"></div>
<div class="spot" style="left:80px;transform:rotate(-14deg)"></div><div class="spot" style="right:80px;transform:rotate(14deg)"></div>
<div class="val"></div>
<img src="{AFK}" alt="AFK Games" style="position:absolute;right:28px;top:12px;height:30px">
<div class="marq"><div class="in"><img src="{AUB}" alt="" style="width:86px;height:110px;object-fit:contain;transform:rotate(-12deg);flex:none"><div><div class="ttl">Qui a la plus<br>grosse ?</div><div class="lbl">Code de la partie</div><div class="code">3ZNDU</div></div><div class="qr">QR code</div></div></div>
<div class="desk" style="left:30px;top:90px"><h2>Le jeu</h2><div class="lit">{lit}</div></div>
<div class="desk" style="right:30px;top:90px"><h2>La régie</h2>{leds()}<div class="sw2">{sw2}</div></div>
<div class="wall">{wall}</div>
{pods}
<div class="mic2"><button>🎤 Tester le micro</button>Classique, 3 joueurs, 5 manches de 60 s, 192 catégories</div>
<button class="go2">Ouvrir les enchères</button>
</div>'''
open(os.path.join(R,'project','V4Plateau.dc.html'),'w',encoding='utf-8').write(page("Piste v4 — Jeu télé à paillettes","family=Bungee&family=Archivo:wght@600;700;800",css2,body2))

# ---------- 3. Ultra simple et coloré ----------
css3='''
.fl{position:relative;width:1280px;height:900px;overflow:hidden;display:grid;grid-template-columns:470px 1fr;font-family:Archivo,sans-serif;background:#f4f5fb;color:#1a1a4a}
.lft{background:#ff4d5e;color:#fff;padding:34px 40px;display:flex;flex-direction:column}
.lft .brand{display:flex;align-items:center;gap:12px;font:400 30px 'Archivo Black',sans-serif;line-height:1}
.lft .lbl{margin-top:50px;font:700 18px Archivo;opacity:.9}
.lft .code{font:400 104px 'Archivo Black',sans-serif;line-height:.95;letter-spacing:-.01em}
.lft .row{display:flex;gap:18px;align-items:center;margin-top:18px}
.lft .qr{width:130px;height:130px;background:#fff;border-radius:18px;display:flex;align-items:center;justify-content:center;color:#1a1a4a;font:700 12px Archivo;flex:none}
.lft .hint{font:600 16px Archivo;line-height:1.35}
.lft .pls{margin-top:auto;display:flex;flex-direction:column;gap:10px}
.lft .pl{display:flex;align-items:center;gap:14px;background:#fff;color:#1a1a4a;border-radius:999px;padding:8px 22px 8px 8px;font:400 24px 'Archivo Black',sans-serif}
.lft .pl b{width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font:400 22px 'Archivo Black'}
.lft .pl.free{background:transparent;border:3px dashed rgba(255,255,255,.7);color:#fff;font:700 18px Archivo;padding:10px 22px}
.rt{padding:34px 40px;display:flex;flex-direction:column;gap:26px;position:relative}
.rt h2{margin:0 0 12px;font:400 22px 'Archivo Black',sans-serif}
.mg{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.mg button{border:0;border-radius:20px;height:92px;color:#fff;font:400 20px 'Archivo Black',sans-serif;display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-end;padding:14px 16px;position:relative}
.mg button small{font:600 13px Archivo;opacity:.9}
.mg button.on{box-shadow:0 0 0 4px #f4f5fb,0 0 0 8px #1a1a4a}
.mg button.on:after{content:"✓";position:absolute;top:10px;right:12px;width:28px;height:28px;border-radius:50%;background:#fff;color:#1a1a4a;font:800 16px Archivo;display:flex;align-items:center;justify-content:center}
.stp{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.stp .s{background:#fff;border-radius:20px;padding:14px 16px}
.stp .s .lb{font:700 14px Archivo;color:#55557d}
.stp .s .ctl{display:flex;align-items:center;justify-content:space-between;margin-top:6px}
.stp .s .ctl b{font:400 44px 'Archivo Black',sans-serif;line-height:1}
.stp .s .ctl button{width:44px;height:44px;border-radius:50%;border:0;background:#e7e8f6;color:#1a1a4a;font:800 24px Archivo}
.tgs{display:flex;gap:10px;margin-top:12px}
.tgs button{border:0;border-radius:999px;padding:10px 18px;font:700 15px Archivo;background:#e7e8f6;color:#55557d}
.tgs button.on{background:#18b36f;color:#fff}
.ch{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.ch button{border:0;border-radius:16px;padding:12px 14px;display:flex;align-items:center;gap:10px;font:700 16px Archivo;color:#1a1a4a;text-align:left}
.ch button small{margin-left:auto;font:700 13px Archivo;opacity:.7}
.go3{margin-top:auto;display:flex;gap:14px;align-items:center}
.go3 .mic{border:0;border-radius:18px;background:#e7e8f6;color:#1a1a4a;padding:22px 20px;font:700 16px Archivo}
.go3 .start{flex:1;border:0;border-radius:18px;background:#2f3be8;color:#fff;padding:22px;font:400 28px 'Archivo Black',sans-serif;box-shadow:0 6px 0 #1c24a8}
'''
MC=["#2f3be8","#ff9f1a","#18b36f","#8a4dff","#00a3c7","#ff4d9a"]
mg=''.join(f'<button class="{"on" if i==0 else ""}" style="background:{MC[i]}">{m}<small>{s}</small></button>' for i,(m,s) in enumerate(MODES))
stp=''.join(f'<div class="s"><div class="lb">{lb}</div><div class="ctl"><button aria-label="Moins">−</button><b>{vals[k]}</b><button aria-label="Plus">+</button></div></div>' for lb,vals,k in SET)
tgs=''.join(f'<button class="{"on" if o else ""}">{"✓ " if o else ""}{l}</button>' for l,o in TOG)
PKC=["#c9cdfa","#ffe0b0","#bdeed6","#e0d0ff","#b8ecf7","#ffd0e4","#c9cdfa","#ffe0b0","#e7e8f6"]
ch=''.join(f'<button style="background:linear-gradient(90deg,{PKC[i]} {int(100*a/b)}%,#ffffff {int(100*a/b)}%)">{e} {n}<small>{a}/{b}</small></button>' for i,(e,n,a,b) in enumerate(PACKS))
PLC=["#2f3be8","#ff9f1a","#18b36f"]
pls=''.join(f'<div class="pl"><b style="background:{PLC[i]}">{i+1}</b>{n}</div>' for i,n in enumerate(PL))+'<div class="pl free">+ en attente d\'un joueur</div>'
body3=f'''<div class="fl">
<div class="lft">
 <div class="brand"><img src="{AUB}" alt="" style="width:58px;height:58px;object-fit:contain;transform:rotate(-12deg)">Qui a la plus grosse ?</div>
 <div class="lbl">Rejoins la partie avec ce code</div>
 <div class="code">3ZNDU</div>
 <div class="row"><div class="qr">QR code</div><div class="hint">Scanne le QR code ou va sur le site du jeu depuis ton téléphone.</div></div>
 <div class="pls">{pls}</div>
</div>
<div class="rt">
 <img src="{AFK}" alt="AFK Games" style="position:absolute;right:40px;top:38px;height:28px;filter:invert(1) brightness(.25)">
 <div><h2>Choisis un mode</h2><div class="mg">{mg}</div></div>
 <div><h2>Réglages</h2><div class="stp">{stp}</div><div class="tgs">{tgs}</div></div>
 <div><h2>Catégories</h2><div class="ch">{ch}</div></div>
 <div class="go3"><button class="mic">🎤 Tester le micro</button><button class="start">Ouvrir les enchères</button></div>
</div>
</div>'''
open(os.path.join(R,'project','V4Simple.dc.html'),'w',encoding='utf-8').write(page("Piste v4 — Ultra simple et coloré","family=Archivo+Black&family=Archivo:wght@600;700;800",css3,body3))

p=os.path.join(R,'project','canvas.json'); d=json.load(open(p,encoding='utf-8'))
if not any(x['id']=='v4' for x in d['pages']): d['pages'].insert(0,{"id":"v4","name":"Pistes v4"})
NOTES={"V4Potager":("Cartoon : le potager","Le jeu devient un dessin animé. L'aubergine est la mascotte, les joueurs sont des légumes rigolos plantés dans la colline avec leur numéro, le code est écrit sur un panneau en bois. Les réglages poussent comme des tiges (plus c'est long, plus la tige est haute). Contours épais, ciel bleu, herbe verte, jaune soleil.","green"),
 "V4Plateau":("Jeu télé à paillettes","Le salon devient un plateau d'émission. Rideau rouge, projecteurs, grande enseigne à ampoules avec le titre et le code qui brille. Les joueurs sont sur des podiums, les réglages sont une régie avec vumètres LED vert, jaune, rouge, et les catégories s'allument ampoule par ampoule.","red"),
 "V4Simple":("Ultra simple et coloré","Le moins de choses possible, le plus gros possible. À gauche, un grand aplat rouge avec juste le code géant, le QR code et les joueurs. À droite, les modes en gros blocs de couleur, les réglages en + et −, les catégories qui se remplissent de couleur. Lisible de très loin.","blue")}
for i,fn in enumerate(["V4Potager","V4Plateau","V4Simple"]):
  x=i*1360
  d['boards'][fn+'.dc.html']={"x":x,"y":0,"w":1280,"h":900,"title":NOTES[fn][0],"expand":"fill","page":"v4"}
  if fn+'.dc.html' not in d['order']: d['order'].append(fn+'.dc.html')
  d['notes']['n4'+str(i)]={"x":x,"y":980,"w":480,"text":NOTES[fn][0]+" — "+NOTES[fn][1],"fill":NOTES[fn][2],"page":"v4"}
d['notes']['t4']={"x":0,"y":-300,"text":"Pistes v4 : trois styles de jeu de soirée","kind":"title1","maxW":3920,"page":"v4"}
d['launch']={"view":"canvas","page":"v4"}
json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False)
print("ok")
