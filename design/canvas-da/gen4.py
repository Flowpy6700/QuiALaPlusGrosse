import json,sys,os
R=sys.argv[1]
AUB="/_blob/95c98e5be0ab210ac22f4da746adb4ab"; AFK="/_blob/17b206b21270ebba809834d552e8aacb"
IC={"Classique":'<path d="M4 20h10M7 16l9-9M12 4l8 8M14 6l4-4 4 4-4 4"/>',"Solo":'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
"Défi du jour":'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',"Duo enchères":'<path d="M5 19L19 5M14 5h5v5M5 5l5 5M14 14l5 5M19 14v5h-5"/>',
"Duo simultané":'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',"Coop":'<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2 20c1-4 4-5 6-5s5 1 6 5M12 20c1-4 2-5 4-5s5 1 6 5"/>'}
MODES=[("Classique","sans limite",1),("Solo","1 joueur",0),("Défi du jour","solo",0),("Duo enchères","4 max",0),("Duo simultané","4 max",0),("Coop","3 max",0)]
PACKS=[("🎮","Jeux vidéo",12,12),("🎬","Films",12,12),("📺","Séries & télé",9,9),("🎵","Musique",12,12),("🍔","Manger & boire",18,21),("🌍","Géographie",13,13),("⚽","Sport",10,10),("🧠","Culture G",18,18),("🔞","Adulte",0,24)]
PLAYERS=["Rafy","Flowpy","Marzo"]
P={
"V3Violet":dict(name="Violet électrique",dark=1,bg="#1d1042",bg2="radial-gradient(ellipse at 20% -10%,#3b1d86 0,transparent 55%),radial-gradient(ellipse at 110% 110%,#5a1a6e 0,transparent 50%),#1d1042",
  panel="#2b1863",line="#46308f",text="#f7f3ff",muted="#c3b6e8",a="#ff3d8b",at="#ffffff",ad="#c21d63",b="#ffc93c",bt="#2a1600",c="#4fd8ff",track="#3d2a7d",paddle=["#ff3d8b","#ffc93c","#4fd8ff"],ptext=["#fff","#2a1600","#06263a"],
  note="Reste dans l'univers actuel (violet et rose) mais en plus soigné : violet profond lumineux plutôt que presque noir, rose pour l'action, jaune et cyan pour les joueurs et les jauges."),
"V3Clair":dict(name="Clair et vif",dark=0,bg="#f3efff",bg2="radial-gradient(#ddd3fb 1.4px,transparent 1.4px) 0 0/24px 24px,#f3efff",
  panel="#ffffff",line="#e2dbf7",text="#1c1240",muted="#5d5482",a="#6b2cf5",at="#ffffff",ad="#4a14c4",b="#ff6a3d",bt="#ffffff",c="#13b88a",track="#ebe5fb",paddle=["#6b2cf5","#ff6a3d","#13b88a"],ptext=["#fff","#fff","#fff"],
  note="Lumineux comme un jeu télé de début de soirée : fond lavande très clair, cartes blanches, violet aubergine pour l'action, orange et vert pour les joueurs. Le plus lisible sur un vidéoprojecteur."),
"V3Nuit":dict(name="Bleu nuit et orange",dark=1,bg="#0f1b3d",bg2="radial-gradient(ellipse at 50% -20%,#1f3a7a 0,transparent 55%),#0f1b3d",
  panel="#172a58",line="#284384",text="#f2f6ff",muted="#aebde6",a="#ff8a1f",at="#1f0d00",ad="#c45f00",b="#2fd3c5",bt="#032a27",c="#ff5d8f",track="#22396e",paddle=["#ff8a1f","#2fd3c5","#ff5d8f"],ptext=["#1f0d00","#032a27","#fff"],
  note="Ambiance plateau de jeu le soir : bleu nuit profond, orange chaud pour l'action, turquoise et rose pour les joueurs. Contraste fort, look « émission »."),
}
for fn,t in P.items():
  card=f"background:{t['panel']};border:1px solid {t['line']};border-radius:24px;padding:22px;box-sizing:border-box"
  step=lambda n,l:f'<h2 style="display:flex;align-items:center;gap:10px;margin:0 0 16px;font:800 22px \'Bricolage Grotesque\',sans-serif;color:{t["text"]}"><span style="width:32px;height:32px;border-radius:10px;background:{t["a"]};color:{t["at"]};font:800 16px Figtree;display:inline-flex;align-items:center;justify-content:center">{n}</span>{l}</h2>'
  ic=lambda m,col:f'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="{col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{IC[m]}</svg>'
  modes=''.join(f'<button style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 6px 12px;border-radius:16px;font:800 14px Figtree;{("background:"+t["a"]+";color:"+t["at"]+";border:0;box-shadow:0 5px 0 "+t["ad"]) if s else ("background:transparent;color:"+t["text"]+";border:2px solid "+t["line"])}">{ic(m,t["at"] if s else t["muted"])}{m}<span style="font:600 11px Figtree;opacity:.8">{mx}</span></button>' for m,mx,s in MODES)
  # vumètre : une barre par valeur, plus haute = plus long
  def vu(label,vals,on):
    k=vals.index(on)
    bars=''.join(f'<button style="display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;border:0;background:transparent;padding:0;color:{t["text"] if v==on else t["muted"]};font:{"800" if v==on else "600"} 14px Figtree"><span style="width:30px;height:{16+14*i}px;border-radius:6px;background:{t["a"] if i<=k else t["track"]};{"box-shadow:0 0 0 3px "+t["panel"]+",0 0 0 5px "+t["a"] if v==on else ""}"></span>{v}</button>' for i,v in enumerate(vals))
    return f'<div><div style="font:700 13px Figtree;color:{t["muted"]};margin-bottom:10px">{label}</div><div style="display:flex;align-items:flex-end;gap:10px;height:96px">{bars}</div></div>'
  sw=lambda l,on:f'<label style="display:flex;align-items:center;gap:10px;font:700 15px Figtree;color:{t["text"]}"><span style="width:44px;height:26px;border-radius:13px;background:{t["a"] if on else t["track"]};position:relative;flex:none"><span style="position:absolute;top:3px;{"right" if on else "left"}:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25)"></span></span>{l}</label>'
  def tile(e,n,a,b):
    pct=int(100*a/b); full=a==b; none=a==0
    col=t["a"] if full else (t["b"] if not none else t["track"])
    return f'<div style="padding:12px 12px 10px;border-radius:16px;border:2px solid {t["line"]};{"opacity:.55" if none else ""}"><div style="display:flex;align-items:center;gap:8px"><span style="font-size:18px">{e}</span><span style="flex:1;font:800 15px Figtree;color:{t["text"]}">{n}</span><button aria-label="Ouvrir {n}" style="width:28px;height:28px;border-radius:8px;border:0;background:{t["track"]};color:{t["text"]};font:800 16px Figtree">›</button></div><div style="display:flex;align-items:center;gap:8px;margin-top:10px"><div style="flex:1;height:10px;border-radius:5px;background:{t["track"]};overflow:hidden"><div style="width:{pct}%;height:100%;border-radius:5px;background:{col}"></div></div><span style="font:700 12px Figtree;color:{t["muted"]}">{a}/{b}</span></div></div>'
  def paddle(i,n):
    return f'<div style="display:flex;flex-direction:column;align-items:center"><div style="width:70px;height:70px;border-radius:50%;background:{t["paddle"][i]};color:{t["ptext"][i]};display:flex;align-items:center;justify-content:center;font:800 30px \'Bricolage Grotesque\',sans-serif;box-shadow:inset 0 -6px 0 rgba(0,0,0,.18)">{i+1}</div><div style="width:10px;height:24px;border-radius:0 0 5px 5px;background:{t["muted"]};opacity:.7"></div><div style="margin-top:6px;font:800 14px Figtree;color:{t["text"]}">{n}</div></div>'
  pads=''.join(paddle(i,n) for i,n in enumerate(PLAYERS))+f'<div style="display:flex;flex-direction:column;align-items:center"><div style="width:66px;height:66px;border-radius:50%;border:2px dashed {t["muted"]};display:flex;align-items:center;justify-content:center;color:{t["muted"]};font:600 26px Figtree">+</div><div style="height:24px"></div><div style="margin-top:6px;font:600 13px Figtree;color:{t["muted"]}">libre</div></div>'
  wave=''.join(f'<span style="width:4px;height:{h}px;border-radius:2px;background:{t["c"]}"></span>' for h in [6,14,22,10,26,16,8,20,12,6])
  body=f'''<div style="width:100%;min-height:1000px;box-sizing:border-box;font-family:Figtree,sans-serif;background:{t['bg2']};color:{t['text']};display:flex;flex-direction:column">
  <header style="display:flex;align-items:center;justify-content:space-between;padding:20px 36px">
    <div style="display:flex;align-items:center;gap:14px"><img src="{AUB}" alt="" style="width:56px;height:56px;object-fit:contain;transform:rotate(-10deg)"><span style="font:800 32px 'Bricolage Grotesque',sans-serif;letter-spacing:-.01em">Qui a la plus grosse ?</span></div>
    <img src="{AFK}" alt="AFK Games" style="height:34px;object-fit:contain">
  </header>
  <div style="flex:1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.75fr);gap:22px;padding:0 36px">
    <div style="display:flex;flex-direction:column;gap:22px">
      <section style="{card}">{step(1,"Mode de jeu")}<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">{modes}</div>
        <p style="margin:12px 0 0;font:500 14px Figtree;color:{t['muted']}">Enchères : le plus gros parieur relève le défi.</p></section>
      <section style="{card}">{step(2,"Joueurs")}
        <div style="display:flex;gap:18px;align-items:center;padding:16px;border-radius:18px;background:{t['track']}">
          <div style="width:112px;height:112px;border-radius:14px;background:#fff;flex:none;display:flex;align-items:center;justify-content:center;color:#222;font-size:11px">QR code</div>
          <div><div style="font:700 13px Figtree;color:{t['muted']}">Code de la partie</div><div style="font:800 58px 'Bricolage Grotesque',sans-serif;letter-spacing:.06em;line-height:1.05;color:{t['text']}">3ZNDU</div><div style="font:500 13px Figtree;color:{t['muted']}">Scanne ou tape le code pour lever ton panneau.</div></div>
        </div>
        <div style="display:flex;gap:14px;flex-wrap:wrap;margin-top:18px">{pads}</div></section>
    </div>
    <div style="display:flex;flex-direction:column;gap:22px">
      <section style="{card}">{step(3,"Réglages")}
        <div style="display:flex;gap:44px;flex-wrap:wrap">{vu("Manches",["3","5","8","10"],"5")}{vu("Durée du défi",["30 s","60 s","90 s"],"60 s")}{vu("Temps pour surenchérir",["10 s","20 s","∞"],"20 s")}</div>
        <div style="display:flex;gap:26px;flex-wrap:wrap;margin-top:20px">{sw("Annonces à la voix",1)}{sw("Ambiance sonore",1)}{sw("Jokers",0)}</div></section>
      <section style="{card}">{step(4,"Catégories")}<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px">{''.join(tile(*p) for p in PACKS)}</div>
        <p style="margin:12px 0 0;font:500 13px Figtree;color:{t['muted']}">La jauge montre combien de catégories sont cochées. › ouvre le pack pour choisir une par une.</p></section>
    </div>
  </div>
  <footer style="display:flex;align-items:center;justify-content:space-between;gap:18px;padding:18px 36px;margin-top:24px;background:{t['panel']};border-top:1px solid {t['line']}">
    <span style="display:flex;align-items:center;gap:18px;font:600 15px Figtree;color:{t['muted']}"><button style="display:flex;align-items:center;gap:10px;padding:10px 16px;border-radius:999px;border:2px solid {t['line']};background:transparent;color:{t['text']};font:800 15px Figtree">Tester le micro<span style="display:flex;align-items:center;gap:2px;height:26px" aria-hidden="true">{wave}</span></button>Classique, 3 joueurs, 5 manches de 60 secondes, 192 catégories</span>
    <button style="padding:16px 40px;border-radius:18px;border:0;background:{t['a']};color:{t['at']};font:800 22px 'Bricolage Grotesque',sans-serif;box-shadow:0 6px 0 {t['ad']}">Ouvrir les enchères</button>
  </footer>
</div>'''
  html=f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Piste v3 — {t['name']}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Figtree:wght@500;600;700;800&display=swap">
<style>
body{{margin:0;background:{t['bg']}}}
button{{cursor:pointer}}
</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1280,"height":1000}}}}'>
class Component extends DCLogic {{
  renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''
  open(os.path.join(R,'project',fn+'.dc.html'),'w',encoding='utf-8').write(html)
p=os.path.join(R,'project','canvas.json'); d=json.load(open(p,encoding='utf-8'))
d['pages']=[{"id":"v3","name":"Pistes v3"},{"id":"v2","name":"Pistes v2"},{"id":"v1","name":"Pistes v1"}]
for i,fn in enumerate(P):
  x=i*1360
  d['boards'][fn+'.dc.html']={"x":x,"y":0,"w":1280,"h":1000,"title":P[fn]['name'],"expand":"fill","page":"v3"}
  if fn+'.dc.html' not in d['order']: d['order'].append(fn+'.dc.html')
  d['notes']['n3'+str(i)]={"x":x,"y":1080,"w":480,"text":P[fn]['name']+" — "+P[fn]['note'],"fill":["purple","blue","orange"][i],"page":"v3"}
d['notes']['t3']={"x":0,"y":-300,"text":"Pistes v3 : toutes les idées réunies, 3 palettes","kind":"title1","maxW":3920,"page":"v3"}
d['launch']={"view":"canvas","page":"v3"}
json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False)
print("ok")
