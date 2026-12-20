import json,sys,os
R=sys.argv[1]
AUB="/_blob/95c98e5be0ab210ac22f4da746adb4ab"; AFK="/_blob/17b206b21270ebba809834d552e8aacb"
# icônes (traits) par mode
IC={
"Classique":'<path d="M4 20h10M7 16l9-9M12 4l8 8M14 6l4-4 4 4-4 4"/>',
"Solo":'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
"Défi du jour":'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
"Duo enchères":'<path d="M5 19L19 5M14 5h5v5M5 5l5 5M14 14l5 5M19 14v5h-5"/>',
"Duo simultané":'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
"Coop":'<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2 20c1-4 4-5 6-5s5 1 6 5M12 20c1-4 2-5 4-5s5 1 6 5"/>'}
# formes géométriques pleines (piste quiz)
GEO={"Classique":'<path d="M12 3l9 17H3z"/>',"Solo":'<circle cx="12" cy="12" r="9"/>',"Défi du jour":'<rect x="4" y="4" width="16" height="16" rx="2"/>',
"Duo enchères":'<path d="M12 2l10 10-10 10L2 12z"/>',"Duo simultané":'<path d="M12 2l3 7h7l-5.5 4.5 2 7.5L12 16.5 5.5 21l2-7.5L2 9h7z"/>',"Coop":'<path d="M7 3h10l5 9-5 9H7l-5-9z"/>'}
MODES=["Classique","Solo","Défi du jour","Duo enchères","Duo simultané","Coop"]
MAXS={"Classique":"sans limite","Solo":"1 joueur","Défi du jour":"solo","Duo enchères":"4 max","Duo simultané":"4 max","Coop":"3 max"}
PACKS=[("🎮","Jeux vidéo","12/12"),("🎬","Films","12/12"),("📺","Séries & télé","9/9"),("🎵","Musique","12/12"),("🍔","Manger & boire","18/21"),("🌍","Géographie","13/13"),("⚽","Sport","10/10"),("🧠","Culture G","18/18"),("🔞","Adulte","0/24")]
PLAYERS=[("Rafy","R"),("Flowpy","F"),("Marzo","M")]
T={
"ShowPop":dict(title="Show pop",font="Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Nunito:wght@600;700;800",disp="'Bricolage Grotesque',sans-serif",body="'Nunito',sans-serif",
  bg="radial-gradient(circle at 8% 12%,rgba(255,79,154,.55),transparent 28%),radial-gradient(circle at 92% 8%,rgba(46,197,255,.45),transparent 26%),radial-gradient(circle at 80% 95%,rgba(255,176,32,.45),transparent 30%),radial-gradient(#ffffff22 1.5px,transparent 1.5px) 0 0/26px 26px,#2a0f4d",
  head="#ffffff",card="background:#ffffff;border-radius:24px;box-shadow:0 8px 0 rgba(0,0,0,.28)",text="#1d0b33",muted="#5e4d75",
  tiles=[("#ff4f9a","#fff"),("#ffb020","#1d0b33"),("#2ec5ff","#06233a"),("#7c4dff","#fff"),("#ff7a45","#1d0b33"),("#22c58b","#06261a")],
  selring="outline:4px solid #1d0b33;outline-offset:2px",tilerad="18px",num="background:#1d0b33;color:#fff",
  codebox="background:#ffd23f;color:#1d0b33;border-radius:16px;transform:rotate(-2deg)",segon="background:#1d0b33;color:#fff",segoff="background:#f1ecf7;color:#5e4d75",
  chipon="background:#fff0f6;border:2px solid #ff4f9a",chipoff="background:#f6f3fa;border:2px solid transparent;opacity:.6",box="#ff4f9a",box2="#ffb020",
  cta="background:#ff4f9a;color:#fff;box-shadow:0 6px 0 #b8216a;border-radius:18px",bar="background:#1d0b33;color:#d9cdec",barbtn="background:#ffffff1a;color:#fff;border-radius:12px",
  avatar=["#ff4f9a","#2ec5ff","#ffb020"],avtext=["#fff","#06233a","#1d0b33"],icon="stroke",dispw="800",note="Inspirée de l'énergie des jeux de soirée sur écran partagé : fond violet avec de grosses taches de couleur, cartes blanches épaisses, chaque mode a sa couleur et son icône, avatars ronds des joueurs, code de la partie énorme sur une étiquette jaune."),
"ArèneQuiz":dict(title="Arène quiz",font="Rubik:wght@500;600;700;800;900",disp="'Rubik',sans-serif",body="'Rubik',sans-serif",
  bg="radial-gradient(circle at 100% 0%,#6d3cff 0,transparent 40%),linear-gradient(160deg,#4b1fd1,#2b0f8a)",
  head="#ffffff",card="background:#ffffff;border-radius:14px;box-shadow:0 4px 0 rgba(0,0,0,.2)",text="#1b1240",muted="#544a78",
  tiles=[("#e8305b","#fff"),("#1a6fe0","#fff"),("#d99a00","#1b1240"),("#1f9d55","#fff"),("#8a2be2","#fff"),("#e8670c","#fff")],
  selring="box-shadow:0 0 0 4px #1b1240 inset,0 4px 0 rgba(0,0,0,.25)",tilerad="10px",num="background:#4b1fd1;color:#fff",
  codebox="background:#1b1240;color:#fff;border-radius:12px",segon="background:#4b1fd1;color:#fff",segoff="background:#eeebf7;color:#544a78",
  chipon="background:#f3efff;border:2px solid #4b1fd1",chipoff="background:#f5f5f8;border:2px solid transparent;opacity:.6",box="#4b1fd1",box2="#d99a00",
  cta="background:#1f9d55;color:#fff;box-shadow:0 5px 0 #146b39;border-radius:12px",bar="background:#ffffff;color:#544a78;box-shadow:0 -4px 0 rgba(0,0,0,.12)",barbtn="background:#eeebf7;color:#1b1240;border-radius:10px",
  avatar=["#e8305b","#1a6fe0","#1f9d55"],avtext=["#fff","#fff","#fff"],icon="fill",dispw="900",note="Inspirée de la clarté des quiz géants projetés en classe : violet vif, cartes blanches nettes, chaque mode = une couleur franche + une forme géométrique (triangle, rond, carré…), typo ronde très grasse. Ultra lisible de loin, sur une télé."),
"NéonClub":dict(title="Néon club",font="Unbounded:wght@600;700;800&family=Inter:wght@400;500;600;700",disp="'Unbounded',sans-serif",body="'Inter',sans-serif",
  bg="radial-gradient(ellipse at 15% 0%,rgba(255,61,139,.35),transparent 45%),radial-gradient(ellipse at 100% 30%,rgba(124,77,255,.35),transparent 45%),radial-gradient(ellipse at 50% 120%,rgba(255,138,61,.25),transparent 50%),#0b0614",
  head="#ffffff",card="background:linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.12);border-radius:20px;box-shadow:inset 0 1px 0 rgba(255,255,255,.15),0 20px 40px rgba(0,0,0,.35)",text="#f6f1ff",muted="#b9aed0",
  tiles=[("rgba(255,61,139,.16)","#ff7fb3"),("rgba(46,197,255,.14)","#7fdcff"),("rgba(255,176,32,.14)","#ffd27a"),("rgba(124,77,255,.18)","#b9a0ff"),("rgba(255,138,61,.15)","#ffb085"),("rgba(34,197,139,.15)","#7fe8c0")],
  selring="box-shadow:0 0 0 2px #ff3d8b,0 0 24px rgba(255,61,139,.6)",tilerad="16px",num="background:linear-gradient(135deg,#ff3d8b,#ff8a3d);color:#fff",
  codebox="background:linear-gradient(135deg,#ff3d8b,#7c4dff);color:#fff;border-radius:14px;box-shadow:0 0 30px rgba(255,61,139,.45)",segon="background:linear-gradient(135deg,#ff3d8b,#ff8a3d);color:#fff",segoff="background:rgba(255,255,255,.05);color:#b9aed0",
  chipon="background:rgba(255,61,139,.12);border:1px solid rgba(255,61,139,.5)",chipoff="background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);opacity:.6",box="#ff3d8b",box2="#ffb020",
  cta="background:linear-gradient(135deg,#ff3d8b,#ff8a3d);color:#fff;box-shadow:0 0 30px rgba(255,61,139,.55);border-radius:16px",bar="background:rgba(11,6,20,.85);color:#b9aed0;border-top:1px solid rgba(255,255,255,.1)",barbtn="background:rgba(255,255,255,.08);color:#fff;border-radius:12px",
  avatar=["#ff3d8b","#7c4dff","#ff8a3d"],avtext=["#fff","#fff","#fff"],icon="stroke",dispw="700",note="La version premium de l'ambiance actuelle : fond nuit avec lueurs rose, violet et orange, cartes en verre dépoli, icônes lumineuses, typo large et moderne, dégradé rose-orange sur les éléments actifs. Garde l'esprit soirée/stream, en plus soigné."),
}
for f,t in T.items():
  def icon(m,col):
    if t['icon']=='fill': return '<svg width="30" height="30" viewBox="0 0 24 24" fill="%s" aria-hidden="true">%s</svg>'%(col,GEO[m])
    return '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">%s</svg>'%(col,IC[m])
  modes=''.join('<button style="display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 6px 12px;border:0;border-radius:%s;background:%s;color:%s;font:800 14px %s;%s">%s<span>%s</span><span style="font-size:11px;font-weight:600;opacity:.85">%s</span></button>'%(t['tilerad'],t['tiles'][i][0],t['tiles'][i][1],t['body'],(t['selring'] if i==0 else ''),icon(m,t['tiles'][i][1]),m,MAXS[m]) for i,m in enumerate(MODES))
  def seg(vals,on): return '<div style="display:inline-flex;gap:4px;padding:4px;border-radius:14px;%s">'%t['segoff']+''.join('<button style="padding:8px 13px;border:0;border-radius:10px;font:800 14px %s;%s">%s</button>'%(t['body'],(t['segon'] if v==on else 'background:transparent;color:inherit'),v) for v in vals)+'</div>'
  def tile(e,n,c):
    a,b=c.split('/'); st='all' if a==b else ('none' if a=='0' else 'some')
    bx={'all':'background:%s;color:#fff'%t['box'],'some':'background:%s;color:#1d0b33'%t['box2'],'none':'border:2px solid %s'%t['muted']}[st]
    return '<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;%s"><span style="width:22px;height:22px;border-radius:7px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:13px;flex:none;%s">%s</span><span style="font-size:18px">%s</span><span style="flex:1;font-weight:800;font-size:14px">%s</span><span style="font-size:12px;font-weight:700;color:%s">%s ›</span></div>'%((t['chipon'] if st!='none' else t['chipoff']),bx,{'all':'✓','some':'–','none':''}[st],e,n,t['muted'],c)
  tiles=''.join(tile(*p) for p in PACKS)
  hd=lambda n,l:'<h2 style="display:flex;align-items:center;gap:10px;margin:0 0 14px;font:%s 20px %s;color:%s"><span style="width:30px;height:30px;border-radius:10px;%s;font:800 15px %s;display:inline-flex;align-items:center;justify-content:center">%s</span>%s</h2>'%(t['dispw'],t['disp'],t['text'],t['num'],t['body'],n,l)
  avs=''.join('<div style="display:flex;flex-direction:column;align-items:center;gap:6px;width:64px"><span style="width:52px;height:52px;border-radius:50%%;background:%s;color:%s;display:flex;align-items:center;justify-content:center;font:%s 22px %s">%s</span><span style="font-size:13px;font-weight:700">%s</span></div>'%(t['avatar'][i],t['avtext'][i],t['dispw'],t['disp'],ini,n) for i,(n,ini) in enumerate(PLAYERS))
  avs+=''.join('<div style="display:flex;flex-direction:column;align-items:center;gap:6px;width:64px"><span style="width:48px;height:48px;border-radius:50%%;border:2px dashed %s;color:%s;display:flex;align-items:center;justify-content:center;font-size:22px">+</span><span style="font-size:12px;color:%s">libre</span></div>'%(t['muted'],t['muted'],t['muted']) for _ in range(2))
  opt=lambda l,d,on:'<div style="display:flex;gap:10px;padding:12px;border-radius:14px;%s"><span style="width:22px;height:22px;border-radius:7px;box-sizing:border-box;flex:none;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:13px;%s">%s</span><span><b style="display:block;font-size:14px">%s</b><span style="font-size:12px;color:%s">%s</span></span></div>'%((t['chipon'] if on else t['chipoff']),('background:%s;color:#fff'%t['box']) if on else 'border:2px solid %s'%t['muted'],'✓' if on else '',l,t['muted'],d)
  card=t['card']+';padding:20px;box-sizing:border-box;color:'+t['text']
  html=f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Piste de DA v2 — {t['title']}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family={t['font']}&display=swap">
<style>
body{{margin:0;background:#0b0614}}
a{{color:{t['box']}}}a:hover{{text-decoration:none}}
button{{cursor:pointer}}
</style>
</helmet>
<div style="width:100%;min-height:960px;box-sizing:border-box;font-family:{t['body']};background:{t['bg']};display:flex;flex-direction:column">
  <header style="display:flex;align-items:center;justify-content:space-between;padding:18px 32px;color:{t['head']}">
    <div style="display:flex;align-items:center;gap:14px"><img src="{AUB}" alt="" style="width:54px;height:54px;object-fit:contain;transform:rotate(-12deg)"><span style="font:{t['dispw']} 28px {t['disp']};letter-spacing:-.01em">Qui a la plus grosse ?</span></div>
    <img src="{AFK}" alt="AFK Games" style="height:34px;object-fit:contain">
  </header>
  <div style="flex:1;padding:0 32px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.85fr);gap:20px;align-items:start">
    <div style="display:flex;flex-direction:column;gap:20px">
      <section style="{card}">{hd(1,'Mode de jeu')}<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">{modes}</div>
        <p style="margin:12px 0 0;font-size:13px;color:{t['muted']}">Enchères : un joueur relève le défi.</p></section>
      <section style="{card}">{hd(2,'Joueurs')}
        <div style="display:flex;gap:16px;align-items:center">
          <div style="width:104px;height:104px;border-radius:14px;background:#fff;border:2px solid #0001;flex:none;display:flex;align-items:center;justify-content:center;color:#222;font-size:11px">QR code</div>
          <div style="display:flex;flex-direction:column;gap:8px;align-items:flex-start"><span style="font-size:12px;font-weight:700;color:{t['muted']}">Code de la partie</span>
            <span style="padding:6px 16px;font:{t['dispw']} 40px {t['disp']};letter-spacing:.12em;{t['codebox']}">3ZNDU</span>
            <a href="#" style="font-size:13px;font-weight:800">Copier le lien</a></div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:18px">{avs}</div>
      </section>
    </div>
    <div style="display:flex;flex-direction:column;gap:20px">
      <section style="{card}">{hd(3,'Réglages')}
        <div style="display:flex;flex-wrap:wrap;gap:16px 26px">
          <div><div style="font-size:13px;font-weight:700;color:{t['muted']};margin-bottom:6px">Manches</div>{seg(['3','5','8','10'],'5')}</div>
          <div><div style="font-size:13px;font-weight:700;color:{t['muted']};margin-bottom:6px">Durée du défi</div>{seg(['30 s','60 s','90 s'],'60 s')}</div>
          <div><div style="font-size:13px;font-weight:700;color:{t['muted']};margin-bottom:6px">Surenchère</div>{seg(['10 s','20 s','∞'],'20 s')}</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:16px">{opt('Annonces à la voix','Dire « 7 ! » ou « stop ! »',1)}{opt('Ambiance sonore','Tambour, record, tension',1)}{opt('Jokers','Un par joueur, au hasard',0)}</div></section>
      <section style="{card}">{hd(4,'Catégories')}<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">{tiles}</div>
        <p style="margin:12px 0 0;font-size:12px;color:{t['muted']}">Case = tout le pack · › = choisir les catégories une par une</p></section>
    </div>
  </div>
  <footer style="margin-top:22px;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 32px;{t['bar']}">
    <span style="display:flex;align-items:center;gap:16px;font-size:14px;font-weight:600"><button style="padding:10px 16px;border:0;font:800 14px {t['body']};{t['barbtn']}">Tester le micro</button>Classique · 3 joueurs · 5 manches · 60 s · 192 catégories</span>
    <button style="padding:15px 36px;border:0;font:{t['dispw']} 20px {t['disp']};{t['cta']}">Lancer la partie</button>
  </footer>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1280,"height":960}}}}'>
class Component extends DCLogic {{
  renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''
  open(os.path.join(R,'project',f.replace('è','e').replace('é','e')+'.dc.html'),'w',encoding='utf-8').write(html)
# index : pistes v1 sur leur page, v2 sur une nouvelle page
p=os.path.join(R,'project','canvas.json'); d=json.load(open(p,encoding='utf-8'))
d['pages']=[{"id":"v2","name":"Pistes v2 (inspirées des jeux de soirée)"},{"id":"v1","name":"Pistes v1"}]
for k in d['boards']: d['boards'][k]['page']='v1'
for k in d['notes']: d['notes'][k]['page']='v1'
for i,f in enumerate(T):
  fn=f.replace('è','e').replace('é','e')+'.dc.html'; x=i*1360
  d['boards'][fn]={"x":x,"y":0,"w":1280,"h":960,"title":"v2 — "+T[f]['title'],"expand":"fill","page":"v2"}
  if fn not in d['order']: d['order'].append(fn)
  d['notes']['n2'+str(i)]={"x":x,"y":1020,"w":480,"text":T[f]['title']+" — "+T[f]['note'],"fill":["pink","purple","orange"][i],"page":"v2"}
d['notes']['t2']={"x":0,"y":-300,"text":"Pistes v2 : inspirées des jeux de soirée en ligne","kind":"title1","maxW":3920,"page":"v2"}
d['launch']={"view":"canvas","page":"v2"}
json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False)
print("ok", [k for k in d['boards'] if d['boards'][k]['page']=='v2'])
