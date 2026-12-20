import json,sys,os
R=sys.argv[1]
AUB="/_blob/95c98e5be0ab210ac22f4da746adb4ab"; AFK="/_blob/17b206b21270ebba809834d552e8aacb"
MODES=[("Classique","Enchères, un joueur relève le défi",1),("Solo","Tout seul contre ton record",0),("Défi du jour","La même catégorie pour tout le monde",0),("Duo enchères","Deux équipes surenchérissent",0),("Duo simultané","Les deux équipes parlent en même temps",0),("Coop","Jusqu'à 3, tous sur la même liste",0)]
PACKS=[("🎮","Jeux vidéo",12,12),("🎬","Films",12,12),("📺","Séries & télé",9,9),("🎵","Musique",12,12),("🍔","Manger & boire",18,21),("🌍","Géographie",13,13),("⚽","Sport",10,10),("🧠","Culture G",18,18),("🔞","Adulte",0,24)]
PLAYERS=["Rafy","Flowpy","Marzo"]
RECAP="Classique, 3 joueurs, 5 manches de 60 secondes, 192 catégories"
def page(title,font,helmet,body,h):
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
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{font}&display=swap">
<style>
body{{margin:0}}
button{{cursor:pointer}}
{helmet}
</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1280,"height":{h}}}}}'>
class Component extends DCLogic {{
  renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''
def box(st,on,mid,off):
  return {'all':(on,'✓'),'some':(mid,'–'),'none':(off,'')}[st]
def st(a,b): return 'all' if a==b else ('none' if a==0 else 'some')

# ---------- A. Salle des ventes (les enchères) ----------
def salle():
  INK="#1f0a1d"; AUB_="#3d1239"; VEL="#57194f"; LIL="#f1e7f3"; RED="#e5412d"; BRASS="#d9ad4c"
  ADJ='<span style="font:800 13px Figtree;color:'+RED+'">Adjugé</span>'
  paddle=lambda n,name,col,tc:f'<div style="display:flex;flex-direction:column;align-items:center;width:76px"><div style="width:64px;height:64px;border-radius:50%;background:{col};color:{tc};display:flex;align-items:center;justify-content:center;font:800 30px \'Big Shoulders Display\',sans-serif;box-shadow:inset 0 -5px 0 rgba(0,0,0,.18)">{n}</div><div style="width:10px;height:26px;background:#a9793d;border-radius:0 0 4px 4px"></div><div style="margin-top:6px;font-weight:700;font-size:14px;color:{LIL}">{name}</div></div>'
  pads=''.join(paddle(i+1,n,c,t) for i,(n,c,t) in enumerate(zip(PLAYERS,[RED,BRASS,LIL],["#fff",INK,INK])))
  pads+=f'<div style="display:flex;flex-direction:column;align-items:center;width:76px;opacity:.7"><div style="width:60px;height:60px;border-radius:50%;border:2px dashed {LIL};display:flex;align-items:center;justify-content:center;color:{LIL};font-size:26px">+</div><div style="margin-top:38px;font-size:13px;color:{LIL}">place libre</div></div>'
  lots=''.join(f'<button style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;width:100%;padding:12px 14px;border:0;border-bottom:1px solid #d9c7dc;background:{"#fff" if s else "transparent"};text-align:left;font:inherit;color:{INK};{"box-shadow:inset 4px 0 0 "+RED if s else ""}"><span><b style="font:800 19px \'Big Shoulders Display\',sans-serif;letter-spacing:.01em">{m}</b><span style="display:block;font-size:13px;color:#5b4359">{d}</span></span>{ADJ if s else ""}</button>' for m,d,s in MODES)
  def seg(vals,on): return '<div style="display:flex;gap:6px">'+''.join(f'<button style="min-width:52px;padding:9px 12px;border-radius:999px;border:2px solid {INK};font:800 15px Figtree;{"background:"+INK+";color:"+LIL if v==on else "background:transparent;color:"+INK}">{v}</button>' for v in vals)+'</div>'
  def tile(e,n,a,b):
    s=st(a,b); bg,mk=box(s,f"background:{RED};color:#fff",f"background:{BRASS};color:{INK}",f"border:2px solid #8a7290")
    return f'<div style="display:flex;align-items:center;gap:10px;padding:10px 4px;border-bottom:1px solid #d9c7dc;{"opacity:.55" if s=="none" else ""}"><span style="width:22px;height:22px;border-radius:6px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:13px;flex:none;{bg}">{mk}</span><span style="font-size:17px">{e}</span><span style="flex:1;font-weight:700;font-size:15px">{n}</span><span style="font:700 14px Figtree;color:#5b4359">{a}/{b}</span><button aria-label="Ouvrir le pack {n}" style="border:0;background:transparent;font-size:18px;color:{AUB_}">›</button></div>'
  step=lambda n,t:f'<h2 style="display:flex;align-items:center;gap:12px;margin:0 0 12px;font:800 26px \'Big Shoulders Display\',sans-serif;color:{INK}"><span style="width:32px;height:32px;border-radius:50%;border:2px solid {INK};display:inline-flex;align-items:center;justify-content:center;font-size:17px">{n}</span>{t}</h2>'
  body=f'''<div style="width:100%;min-height:980px;box-sizing:border-box;font-family:Figtree,sans-serif;background:{AUB_};color:{INK};display:flex;flex-direction:column">
  <header style="display:flex;align-items:center;justify-content:space-between;padding:20px 36px;color:{LIL}">
    <div style="display:flex;align-items:center;gap:14px"><img src="{AUB}" alt="" style="width:52px;height:52px;object-fit:contain"><span style="font:800 34px 'Big Shoulders Display',sans-serif;letter-spacing:.01em">Qui a la plus grosse ?</span></div>
    <img src="{AFK}" alt="AFK Games" style="height:32px;object-fit:contain">
  </header>
  <div style="flex:1;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1.6fr);gap:0 28px;padding:0 36px">
    <div style="display:flex;flex-direction:column;gap:26px">
      <section style="background:{VEL};border-radius:28px 28px 28px 6px;padding:26px;color:{LIL};display:flex;gap:22px;align-items:center">
        <div style="display:flex;flex-direction:column;align-items:center;flex:none">
          <div style="width:150px;height:150px;border-radius:50%;background:{LIL};color:{INK};display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:inset 0 -8px 0 rgba(0,0,0,.12)"><span style="font-size:12px;font-weight:700;color:#5b4359">Code de la partie</span><span style="font:800 46px 'Big Shoulders Display',sans-serif;letter-spacing:.06em">3ZNDU</span></div>
          <div style="width:18px;height:46px;background:#a9793d;border-radius:0 0 6px 6px"></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:12px">
          <div style="width:100px;height:100px;border-radius:12px;background:#fff;display:flex;align-items:center;justify-content:center;color:#222;font-size:11px">QR code</div>
          <span style="font-size:15px;line-height:1.4">Scannez ou tapez le code sur votre téléphone pour lever votre panneau.</span>
        </div>
      </section>
      <section><h2 style="margin:0 0 14px;font:800 22px 'Big Shoulders Display',sans-serif;color:{LIL}">Dans la salle</h2><div style="display:flex;gap:10px;flex-wrap:wrap">{pads}</div></section>
    </div>
    <div style="background:{LIL};border-radius:28px;padding:26px 28px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:26px 30px;align-content:start">
      <section>{step(1,"Le mode")}<div style="border-top:1px solid #d9c7dc">{lots}</div></section>
      <section>{step(2,"Les règles")}
        <div style="display:flex;flex-direction:column;gap:14px">
          <div><div style="font-weight:700;font-size:14px;margin-bottom:6px">Manches</div>{seg(['3','5','8','10'],'5')}</div>
          <div><div style="font-weight:700;font-size:14px;margin-bottom:6px">Durée du défi</div>{seg(['30 s','60 s','90 s'],'60 s')}</div>
          <div><div style="font-weight:700;font-size:14px;margin-bottom:6px">Temps pour surenchérir</div>{seg(['10 s','20 s','∞'],'20 s')}</div>
          <label style="display:flex;gap:10px;align-items:center;font-weight:600;font-size:15px"><input type="checkbox" checked style="width:20px;height:20px;accent-color:{RED}">Annonces à la voix</label>
          <label style="display:flex;gap:10px;align-items:center;font-weight:600;font-size:15px"><input type="checkbox" checked style="width:20px;height:20px;accent-color:{RED}">Ambiance sonore</label>
          <label style="display:flex;gap:10px;align-items:center;font-weight:600;font-size:15px"><input type="checkbox" style="width:20px;height:20px;accent-color:{RED}">Jokers</label>
        </div></section>
      <section style="grid-column:1/-1">{step(3,"Le catalogue")}<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 24px">{''.join(tile(*p) for p in PACKS)}</div></section>
    </div>
  </div>
  <footer style="display:flex;align-items:center;justify-content:space-between;gap:18px;padding:18px 36px;margin-top:22px;color:{LIL}">
    <span style="display:flex;align-items:center;gap:16px;font-size:15px"><button style="padding:11px 18px;border-radius:999px;border:2px solid {LIL};background:transparent;color:{LIL};font:700 15px Figtree">Tester le micro</button>{RECAP}</span>
    <button style="padding:16px 40px;border-radius:999px;border:0;background:{RED};color:#fff;font:800 24px 'Big Shoulders Display',sans-serif;letter-spacing:.02em;box-shadow:inset 0 -5px 0 rgba(0,0,0,.2)">Ouvrir les enchères</button>
  </footer>
</div>'''
  return page("Piste — Salle des ventes","family=Big+Shoulders+Display:wght@700;800&family=Figtree:wght@400;600;700;800","",body,980)

# ---------- B. Le mètre ruban (« la plus grosse » = on mesure) ----------
def metre():
  Y="#ffd21f"; INK="#2a0f2e"; RED="#e0322b"; W="#ffffff"; AUBV="#6a2a8c"
  ticks=f"repeating-linear-gradient(90deg,{INK} 0 2px,transparent 2px 12px) bottom/100% 12px no-repeat,repeating-linear-gradient(90deg,{INK} 0 2px,transparent 2px 60px) bottom/100% 22px no-repeat"
  modes=''.join(f'<button style="padding:14px 10px;border:3px solid {INK};border-radius:4px;background:{INK if s else W};color:{Y if s else INK};font:800 16px Archivo;font-stretch:112%;text-align:left">{m}<span style="display:block;font:500 12px Archivo;margin-top:4px;color:{"#f3e7a8" if s else "#5a4560"}">{d}</span></button>' for m,d,s in MODES)
  def rule(label,vals,on):
    cells=''.join(f'<button style="flex:1;padding:10px 0 16px;border:0;border-right:2px solid {INK};background:{RED if v==on else "transparent"};color:{W if v==on else INK};font:800 16px Archivo;position:relative">{v}</button>' for v in vals)
    return f'<div><div style="font:700 14px Archivo;margin-bottom:6px">{label}</div><div style="display:flex;border:3px solid {INK};border-radius:4px;background:{Y};background-image:repeating-linear-gradient(90deg,{INK} 0 1px,transparent 1px 10px);background-size:100% 6px;background-repeat:no-repeat;background-position:bottom">{cells}</div></div>'
  def tile(e,n,a,b):
    s=st(a,b); pct=int(100*a/b); 
    return f'<div style="padding:10px 12px;border:3px solid {INK};border-radius:4px;background:{W};{"opacity:.6" if s=="none" else ""}"><div style="display:flex;align-items:center;gap:8px"><input type="checkbox" {"checked" if s=="all" else ""} aria-label="{n}" style="width:20px;height:20px;accent-color:{INK};margin:0"><span style="font-size:17px">{e}</span><span style="flex:1;font:800 15px Archivo">{n}</span><button aria-label="Ouvrir {n}" style="border:0;background:transparent;font:800 18px Archivo;color:{INK}">›</button></div><div style="margin-top:8px;height:8px;background:#efe6c4;border-radius:2px"><div style="width:{pct}%;height:100%;background:{RED if s!="all" else INK}"></div></div><div style="margin-top:4px;font:600 12px Archivo;color:#5a4560">{a} sur {b} catégories</div></div>'
  avs=''.join(f'<div style="display:flex;align-items:flex-end;gap:8px"><div style="width:44px;height:{h}px;background:{c};border:3px solid {INK};border-radius:4px 4px 0 0"></div><span style="font:800 15px Archivo;padding-bottom:4px">{n}</span></div>' for n,h,c in [("Rafy",86,RED),("Flowpy",64,AUBV),("Marzo",104,W)])
  step=lambda n,t:f'<h2 style="display:flex;align-items:center;gap:12px;margin:0 0 14px;font:900 24px Archivo;font-stretch:118%;color:{INK}"><span style="font:900 15px Archivo;background:{INK};color:{Y};padding:4px 9px;border-radius:3px">{n}</span>{t}</h2>'
  body=f'''<div style="width:100%;min-height:1000px;box-sizing:border-box;font-family:Archivo,sans-serif;background:{Y};color:{INK};display:flex;flex-direction:column">
  <header style="display:flex;align-items:center;justify-content:space-between;padding:18px 36px 30px;background:{ticks}">
    <div style="display:flex;align-items:center;gap:14px"><img src="{AUB}" alt="" style="width:56px;height:56px;object-fit:contain;transform:rotate(-90deg)"><span style="font:900 38px Archivo;font-stretch:125%;letter-spacing:-.02em">Qui a la plus grosse ?</span></div>
    <div style="display:flex;align-items:center;gap:18px"><span style="font:700 14px Archivo">Code</span><span style="font:900 40px Archivo;font-stretch:125%;letter-spacing:.08em;background:{INK};color:{Y};padding:2px 16px;border-radius:4px">3ZNDU</span><img src="{AFK}" alt="AFK Games" style="height:32px;object-fit:contain"></div>
  </header>
  <div style="flex:1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.75fr);gap:30px;padding:22px 36px 0">
    <div style="display:flex;flex-direction:column;gap:28px">
      <section>{step(1,"Mode de jeu")}<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">{modes}</div></section>
      <section>{step(2,"Joueurs")}
        <div style="display:flex;gap:18px;align-items:flex-end;padding-bottom:6px;border-bottom:3px solid {INK}">{avs}<div style="width:44px;height:40px;border:3px dashed {INK};border-bottom:0;border-radius:4px 4px 0 0;display:flex;align-items:center;justify-content:center;font:800 20px Archivo">+</div></div>
        <div style="display:flex;gap:14px;align-items:center;margin-top:16px"><div style="width:92px;height:92px;background:#fff;border:3px solid {INK};border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:11px">QR code</div><span style="font:500 15px Archivo;line-height:1.4">Scanne le QR code ou tape <b>3ZNDU</b> sur ton téléphone pour rejoindre.</span></div></section>
    </div>
    <div style="display:flex;flex-direction:column;gap:28px">
      <section>{step(3,"Réglages")}
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px">{rule("Manches",["3","5","8","10"],"5")}{rule("Durée du défi",["30 s","60 s","90 s"],"60 s")}{rule("Surenchère",["10 s","20 s","∞"],"20 s")}</div>
        <div style="display:flex;gap:22px;flex-wrap:wrap;margin-top:16px;font:600 15px Archivo">
          <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" checked style="width:20px;height:20px;accent-color:{INK}">Annonces à la voix</label>
          <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" checked style="width:20px;height:20px;accent-color:{INK}">Ambiance sonore</label>
          <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" style="width:20px;height:20px;accent-color:{INK}">Jokers</label></div></section>
      <section>{step(4,"Catégories")}<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">{''.join(tile(*p) for p in PACKS)}</div></section>
    </div>
  </div>
  <footer style="display:flex;align-items:center;justify-content:space-between;gap:18px;padding:16px 36px;margin-top:24px;background:{INK};color:{Y}">
    <span style="display:flex;align-items:center;gap:16px;font:500 15px Archivo"><button style="padding:10px 16px;border:2px solid {Y};border-radius:4px;background:transparent;color:{Y};font:800 15px Archivo">Tester le micro</button>{RECAP}</span>
    <button style="padding:16px 38px;border:3px solid {Y};border-radius:4px;background:{RED};color:#fff;font:900 22px Archivo;font-stretch:120%">Mesurer qui a la plus grosse</button>
  </footer>
</div>'''
  return page("Piste — Le mètre","family=Archivo:wdth,wght@62..125,500;62..125,600;62..125,700;62..125,800;62..125,900","",body,1000)

# ---------- C. Karaoké néon (le jeu se joue à la voix) ----------
def karaoke():
  PL="#25092b"; PANEL="#33103b"; PINK="#ff5fae"; WARM="#fff3e2"; CY="#57e3ff"; MUT="#c9b3cf"
  glow=lambda c:f"text-shadow:0 0 6px {c},0 0 18px {c},0 0 36px {c}"
  modes=''.join(f'<button style="padding:14px 12px;border-radius:14px;border:2px solid {PINK if s else "#4b2356"};background:{"rgba(255,95,174,.12)" if s else "transparent"};color:{WARM};font:600 16px Outfit;text-align:left;{"box-shadow:0 0 18px rgba(255,95,174,.45)" if s else ""}">{m}<span style="display:block;font:400 12px Outfit;color:{MUT};margin-top:3px">{d}</span></button>' for m,d,s in MODES)
  def vu(label,vals,on):
    bars=''.join(f'<button style="display:flex;flex-direction:column;align-items:center;gap:6px;border:0;background:transparent;color:{WARM if v==on else MUT};font:600 14px Outfit"><span style="width:26px;height:{18+12*i}px;border-radius:4px;background:{PINK if vals.index(v)<=vals.index(on) else "#4b2356"};{"box-shadow:0 0 12px "+PINK if v==on else ""}"></span>{v}</button>' for i,v in enumerate(vals))
    return f'<div><div style="font:600 14px Outfit;color:{MUT};margin-bottom:8px">{label}</div><div style="display:flex;align-items:flex-end;gap:10px">{bars}</div></div>'
  def tile(e,n,a,b):
    s=st(a,b); c={'all':PINK,'some':CY,'none':"#4b2356"}[s]
    return f'<div style="display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:12px;border:2px solid {c};{"opacity:.6" if s=="none" else ""}"><input type="checkbox" {"checked" if s=="all" else ""} aria-label="{n}" style="width:19px;height:19px;accent-color:{PINK};margin:0"><span style="font-size:17px">{e}</span><span style="flex:1;font:600 15px Outfit;color:{WARM}">{n}</span><span style="font:500 13px Outfit;color:{MUT}">{a}/{b}</span><button aria-label="Ouvrir {n}" style="border:0;background:transparent;color:{WARM};font-size:18px">›</button></div>'
  avs=''.join(f'<div style="display:flex;align-items:center;gap:10px;padding:8px 14px 8px 8px;border-radius:999px;background:{PANEL}"><span style="width:36px;height:36px;border-radius:50%;border:2px solid {c};box-shadow:0 0 10px {c};display:flex;align-items:center;justify-content:center;font:600 16px Outfit;color:{WARM}">{n[0]}</span><span style="font:600 15px Outfit;color:{WARM}">{n}</span></div>' for n,c in zip(PLAYERS,[PINK,CY,WARM]))
  step=lambda n,t:f'<h2 style="display:flex;align-items:center;gap:12px;margin:0 0 14px;font:600 22px Outfit;color:{WARM}"><span style="width:30px;height:30px;border-radius:50%;border:2px solid {PINK};color:{PINK};display:inline-flex;align-items:center;justify-content:center;font-size:15px">{n}</span>{t}</h2>'
  wave=''.join(f'<span style="width:4px;height:{h}px;border-radius:2px;background:{CY}"></span>' for h in [6,14,22,10,28,18,8,24,12,6,16,26,10,6])
  body=f'''<div style="width:100%;min-height:980px;box-sizing:border-box;font-family:Outfit,sans-serif;background:radial-gradient(ellipse at 50% -10%,#4a1452 0,{PL} 55%);color:{WARM};display:flex;flex-direction:column">
  <header style="display:flex;align-items:center;justify-content:space-between;padding:22px 36px">
    <div style="display:flex;align-items:center;gap:16px"><img src="{AUB}" alt="" style="width:54px;height:54px;object-fit:contain;filter:drop-shadow(0 0 10px rgba(255,95,174,.7))"><span style="font:400 40px Monoton,cursive;color:{WARM};{glow(PINK)}">Qui a la plus grosse ?</span></div>
    <img src="{AFK}" alt="AFK Games" style="height:32px;object-fit:contain">
  </header>
  <div style="flex:1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.8fr);gap:24px;padding:0 36px">
    <div style="display:flex;flex-direction:column;gap:22px">
      <section style="background:{PANEL};border-radius:22px;padding:22px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center">
        <span style="font:500 14px Outfit;color:{MUT}">Code de la partie</span>
        <span style="font:400 60px Monoton,cursive;letter-spacing:.08em;color:{WARM};{glow(CY)}">3ZNDU</span>
        <div style="display:flex;gap:14px;align-items:center"><div style="width:96px;height:96px;border-radius:12px;background:#fff;display:flex;align-items:center;justify-content:center;color:#222;font-size:11px">QR code</div><span style="font:400 14px Outfit;color:{MUT};text-align:left;max-width:170px">Scanne avec ton téléphone : il devient ton micro.</span></div>
      </section>
      <section>{step(1,"Mode de jeu")}<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">{modes}</div></section>
      <section>{step(2,"Sur scène")}<div style="display:flex;flex-wrap:wrap;gap:8px">{avs}<span style="display:flex;align-items:center;padding:8px 16px;border-radius:999px;border:2px dashed #4b2356;color:{MUT};font:500 14px Outfit">Place libre</span></div></section>
    </div>
    <div style="display:flex;flex-direction:column;gap:22px">
      <section style="background:{PANEL};border-radius:22px;padding:22px">{step(3,"Réglages")}
        <div style="display:flex;gap:40px;flex-wrap:wrap">{vu("Manches",["3","5","8","10"],"5")}{vu("Durée du défi",["30 s","60 s","90 s"],"60 s")}{vu("Surenchère",["10 s","20 s","∞"],"20 s")}</div>
        <div style="display:flex;gap:22px;flex-wrap:wrap;margin-top:18px;font:500 15px Outfit">
          <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" checked style="width:19px;height:19px;accent-color:{PINK}">Annonces à la voix</label>
          <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" checked style="width:19px;height:19px;accent-color:{PINK}">Ambiance sonore</label>
          <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" style="width:19px;height:19px;accent-color:{PINK}">Jokers</label></div></section>
      <section style="background:{PANEL};border-radius:22px;padding:22px">{step(4,"Catégories")}<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">{''.join(tile(*p) for p in PACKS)}</div></section>
    </div>
  </div>
  <footer style="display:flex;align-items:center;justify-content:space-between;gap:18px;padding:18px 36px;margin-top:22px">
    <span style="display:flex;align-items:center;gap:16px;font:400 15px Outfit;color:{MUT}"><button style="display:flex;align-items:center;gap:10px;padding:10px 16px;border-radius:999px;border:2px solid {CY};background:transparent;color:{WARM};font:600 15px Outfit">Tester le micro <span style="display:flex;align-items:center;gap:2px;height:28px" aria-hidden="true">{wave}</span></button>{RECAP}</span>
    <button style="padding:16px 40px;border-radius:999px;border:2px solid {PINK};background:rgba(255,95,174,.15);color:{WARM};font:600 22px Outfit;box-shadow:0 0 24px rgba(255,95,174,.55),inset 0 0 14px rgba(255,95,174,.35)">Lancer la partie</button>
  </footer>
</div>'''
  return page("Piste — Karaoké néon","family=Monoton&family=Outfit:wght@400;500;600;700","",body,980)

FILES=[("SalleDesVentes",salle,"Salle des ventes","Le jeu est une enchère, donc le salon devient une salle des ventes. Les joueurs sont des panneaux d'enchère numérotés, le code de la partie est un grand panneau levé, les modes forment un catalogue et le bouton dit « Ouvrir les enchères ». Aubergine profond, rouge vif, laiton. Typo haute et serrée, comme des numéros de lots."),
       ("LeMetre",metre,"Le mètre","« Qui a la plus grosse ? » : on mesure. Fond jaune mètre ruban, graduations en haut de l'écran, joueurs comme des barres de hauteur, réglages comme des règles, chaque pack avec une jauge qui montre combien de catégories sont cochées. Le bouton dit « Mesurer qui a la plus grosse ». Drôle, assumé, impossible à confondre."),
       ("Karaoke",karaoke,"Karaoké néon","Le jeu se joue à la voix : ambiance bar karaoké. Titre et code en lettres de néon, réglages en vumètre (plus la barre monte, plus c'est long), joueurs « sur scène », onde sonore sur le bouton Tester le micro. Prune profonde, néon rose et cyan, blanc chaud.")]
for fn,fun,_,_ in FILES: open(os.path.join(R,'project',fn+'.dc.html'),'w',encoding='utf-8').write(fun())
p=os.path.join(R,'project','canvas.json'); d=json.load(open(p,encoding='utf-8'))
for k in ["ShowPop.dc.html","AreneQuiz.dc.html","NeonClub.dc.html"]:
  d['boards'].pop(k,None)
  if k in d['order']: d['order'].remove(k)
for k in list(d['notes']):
  if k.startswith('n2'): d['notes'].pop(k)
hs={"SalleDesVentes":980,"LeMetre":1000,"Karaoke":980}
for i,(fn,_,t,note) in enumerate(FILES):
  x=i*1360
  d['boards'][fn+'.dc.html']={"x":x,"y":0,"w":1280,"h":hs[fn],"title":t,"expand":"fill","page":"v2"}
  if fn+'.dc.html' not in d['order']: d['order'].append(fn+'.dc.html')
  d['notes']['n2'+str(i)]={"x":x,"y":1080,"w":480,"text":t+" — "+note,"fill":["red","orange","purple"][i],"page":"v2"}
d['notes']['t2']={"x":0,"y":-300,"text":"Pistes v2 : tirées du jeu lui-même","kind":"title1","maxW":3920,"page":"v2"}
d['pages'][0]['name']="Pistes v2"
json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False)
print("ok",d['order'])
