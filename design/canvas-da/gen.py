import json,sys,os
R=sys.argv[1]
AUB="/_blob/95c98e5be0ab210ac22f4da746adb4ab"; AFK="/_blob/17b206b21270ebba809834d552e8aacb"
T={
"Main":dict(title="Néon arcade",font="Bungee&family=Inter:wght@400;600;700;800",disp="'Bungee',sans-serif",body="'Inter',sans-serif",dispcase="none",dispsize="22px",
  bg="#07040d",bgimg="radial-gradient(circle at 15% -10%,rgba(255,46,136,.28),transparent 45%),radial-gradient(circle at 110% 110%,rgba(57,255,176,.14),transparent 40%),#07040d",
  card="#120b1d",bd="1px solid rgba(255,46,136,.35)",rad="8px",sh="0 0 0 1px rgba(255,46,136,.08),0 0 28px rgba(255,46,136,.12)",
  text="#f7f2ff",muted="#b3a6c7",acc="#ff2e88",acct="#ffffff",acc2="#39ffb0",acc2t="#07040d",sel="background:rgba(255,46,136,.16);color:#ffffff;border:1px solid #ff2e88;box-shadow:0 0 18px rgba(255,46,136,.55)",
  off="background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.12)",cta="background:#ff2e88;color:#fff;box-shadow:0 0 26px rgba(255,46,136,.7);border:0",code="#39ffb0"),
"PlateauTV":dict(title="Plateau télé",font="Anton&family=Barlow:wght@400;600;700;800",disp="'Anton',sans-serif",body="'Barlow',sans-serif",dispcase="uppercase",dispsize="24px",
  bg="#0a1130",bgimg="radial-gradient(ellipse at 50% -20%,rgba(255,200,61,.28),transparent 55%),radial-gradient(circle at 0% 100%,rgba(255,77,109,.18),transparent 40%),#0a1130",
  card="#121c48",bd="1px solid #2b3c80",rad="12px",sh="0 10px 30px rgba(0,0,0,.35)",
  text="#f4f6ff",muted="#aab4dc",acc="#ffc83d",acct="#1a1200",acc2="#ff4d6d",acc2t="#ffffff",sel="background:#ffc83d;color:#1a1200;border:1px solid #ffc83d",
  off="background:rgba(255,255,255,.04);border:1px solid #2b3c80",cta="background:linear-gradient(180deg,#ffd45c,#f2a900);color:#1a1200;border:0;box-shadow:0 6px 0 #a87400",code="#ffc83d"),
"PopSticker":dict(title="Pop sticker",font="Luckiest+Guy&family=Nunito:wght@400;600;700;800;900",disp="'Luckiest Guy',sans-serif",body="'Nunito',sans-serif",dispcase="none",dispsize="24px",
  bg="#fff1dc",bgimg="radial-gradient(#f3d9b6 1.5px,transparent 1.5px) 0 0/22px 22px,#fff1dc",
  card="#ffffff",bd="3px solid #1b1030",rad="18px",sh="6px 6px 0 #1b1030",
  text="#1b1030",muted="#5b4b6f",acc="#7b2ff7",acct="#ffffff",acc2="#ffcf26",acc2t="#1b1030",sel="background:#7b2ff7;color:#fff;border:3px solid #1b1030;box-shadow:3px 3px 0 #1b1030",
  off="background:#fff;border:3px solid #1b1030",cta="background:#ffcf26;color:#1b1030;border:3px solid #1b1030;box-shadow:5px 5px 0 #1b1030",code="#7b2ff7"),
"SoireeChic":dict(title="Soirée chic",font="Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600",disp="'Space Grotesk',sans-serif",body="'Inter',sans-serif",dispcase="none",dispsize="21px",
  bg="#0f0d12",bgimg="#0f0d12",
  card="#17141c",bd="1px solid #2a2531",rad="14px",sh="none",
  text="#efeaf5",muted="#a399b0",acc="#b48cff",acct="#140d22",acc2="#e8c27a",acc2t="#140d22",sel="background:#b48cff;color:#140d22;border:1px solid #b48cff",
  off="background:transparent;border:1px solid #2f2937",cta="background:#efeaf5;color:#140d22;border:0",code="#e8c27a"),
}
NOTES={"Main":"Le style actuel poussé plus loin : fond presque noir, rose fluo et vert acide qui brillent, titres en lettres d'arcade. Très « stream », très soirée.",
"PlateauTV":"Comme un jeu télé : bleu nuit, projecteurs dorés, gros titres en capitales serrées, bouton Lancer en or qui s'enfonce. Fait « émission » à l'écran.",
"PopSticker":"Fond crème, contours noirs épais, ombres décalées comme des autocollants, violet aubergine et jaune. Drôle, cartoon, colle à l'humour du jeu.",
"SoireeChic":"Sobre et élégant : fond graphite, un seul violet doux et une touche dorée, typo moderne, beaucoup d'air. Le plus lisible, le moins « fun »."}
MODES=[("Classique",1),("Solo",0),("Défi du jour",0),("Duo enchères",0),("Duo simultané",0),("Coop",0)]
PACKS=[("🎮","Jeux vidéo","12/12"),("🎬","Films","12/12"),("📺","Séries & télé","9/9"),("🎵","Musique","12/12"),("🍔","Manger & boire","18/21"),("🌍","Géographie","13/13"),("⚽","Sport","10/10"),("🧠","Culture G","18/18"),("🔞","Adulte","0/24")]
for f,t in T.items():
  def seg(vals,on):
    return '<div style="display:inline-flex;border-radius:%s;overflow:hidden;%s">'%(t['rad'],t['off'])+''.join('<button style="padding:9px 14px;border:0;font:700 14px %s;%s">%s</button>'%(t['body'],(t['sel'] if v==on else 'background:transparent;color:%s'%t['muted']),v) for v in vals)+'</div>'
  modes=''.join('<button style="padding:14px 8px;border-radius:%s;font:700 14px %s;color:%s;%s">%s</button>'%(t['rad'],t['body'],t['text'],(t['sel'] if s else t['off']),n) for n,s in MODES)
  def tile(e,n,c):
    a,b=c.split('/'); st='all' if a==b else ('none' if a=='0' else 'some')
    box={'all':'background:%s;color:%s'%(t['acc'],t['acct']),'some':'background:%s;color:%s'%(t['acc2'],t['acc2t']),'none':'background:transparent;border:2px solid %s'%t['muted']}[st]
    mk={'all':'✓','some':'–','none':''}[st]
    return '<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:%s;%s;%s"><span style="width:20px;height:20px;border-radius:5px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:13px;flex:none;%s">%s</span><span style="flex:1;font-weight:700;font-size:14px">%s %s</span><span style="font-size:12px;color:%s">%s ›</span></div>'%(t['rad'],t['off'],'opacity:.6' if st=='none' else '',box,mk,e,n,t['muted'],c)
  tiles=''.join(tile(*p) for p in PACKS)
  card='background:%s;border:%s;border-radius:%s;box-shadow:%s;padding:20px;box-sizing:border-box'%(t['card'],t['bd'],t['rad'],t['sh'])
  hd=lambda n,l:'<h2 style="display:flex;align-items:center;gap:10px;margin:0 0 14px;font:400 %s %s;text-transform:%s;letter-spacing:.02em"><span style="width:30px;height:30px;border-radius:50%%;background:%s;color:%s;font:800 15px %s;display:inline-flex;align-items:center;justify-content:center">%s</span>%s</h2>'%(t['dispsize'],t['disp'],t['dispcase'],t['acc'],t['acct'],t['body'],n,l)
  opt=lambda l,d,on:'<div style="display:flex;gap:10px;padding:12px;border-radius:%s;%s"><span style="width:20px;height:20px;border-radius:5px;box-sizing:border-box;flex:none;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:13px;%s">%s</span><span><b style="display:block;font-size:14px">%s</b><span style="font-size:12px;color:%s">%s</span></span></div>'%(t['rad'],t['off'],('background:%s;color:%s'%(t['acc'],t['acct'])) if on else 'border:2px solid %s'%t['muted'],'✓' if on else '',l,t['muted'],d)
  html=f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Piste de DA — {t['title']}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family={t['font']}&display=swap">
<style>
body{{margin:0;background:{t['bg']}}}
a{{color:{t['acc']}}}a:hover{{color:{t['acc2']}}}
button{{cursor:pointer}}
</style>
</helmet>
<div style="width:100%;min-height:900px;box-sizing:border-box;font-family:{t['body']};color:{t['text']};background:{t['bgimg']};display:flex;flex-direction:column">
  <header style="display:flex;align-items:center;justify-content:space-between;padding:18px 32px">
    <div style="display:flex;align-items:center;gap:12px"><img src="{AUB}" alt="" style="width:40px;height:40px;object-fit:contain"><span style="font:400 26px {t['disp']};text-transform:{t['dispcase']}">Qui a la plus <span style="color:{t['acc']}">grosse</span> ?</span></div>
    <div style="display:flex;align-items:center;gap:14px;font-size:13px;color:{t['muted']}">Code <b style="font:400 22px {t['disp']};letter-spacing:.12em;color:{t['code']}">3ZNDU</b><img src="{AFK}" alt="AFK Games" style="height:30px;object-fit:contain"></div>
  </header>
  <div style="flex:1;padding:0 32px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.9fr);gap:20px;align-items:start">
    <div style="display:flex;flex-direction:column;gap:20px">
      <section style="{card}">{hd(1,'Mode de jeu')}<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">{modes}</div>
        <p style="margin:10px 0 0;font-size:13px;color:{t['muted']}">Enchères : un joueur relève le défi.</p></section>
      <section style="{card}">{hd(2,'Joueurs')}
        <div style="display:flex;gap:14px;align-items:center;margin-bottom:14px"><div style="width:92px;height:92px;border-radius:10px;background:#fff;flex:none;display:flex;align-items:center;justify-content:center;color:#111;font-size:11px;{('border:3px solid #1b1030' if f=='PopSticker' else '')}">QR code</div>
          <div><div style="font-size:12px;color:{t['muted']}">Code de la partie</div><div style="font:400 32px {t['disp']};letter-spacing:.12em;color:{t['code']}">3ZNDU</div><a href="#" style="font-size:13px;font-weight:700">Copier le lien</a></div></div>
        <div style="display:flex;flex-direction:column;gap:6px">
          <div style="display:flex;justify-content:space-between;padding:9px 12px;border-radius:{t['rad']};{t['off']};font-weight:700;font-size:14px">Rafy <span style="font-weight:600;font-size:12px;color:{t['acc2'] if f!='PopSticker' else '#1a8a52'}">connecté</span></div>
          <div style="display:flex;justify-content:space-between;padding:9px 12px;border-radius:{t['rad']};{t['off']};font-weight:700;font-size:14px">Flowpy <span style="font-weight:600;font-size:12px;color:{t['muted']}">sur cet écran</span></div>
        </div></section>
    </div>
    <div style="display:flex;flex-direction:column;gap:20px">
      <section style="{card}">{hd(3,'Réglages')}
        <div style="display:flex;flex-wrap:wrap;gap:18px 28px">
          <div><div style="font-size:13px;font-weight:600;color:{t['muted']};margin-bottom:6px">Manches</div>{seg(['3','5','8','10'],'5')}</div>
          <div><div style="font-size:13px;font-weight:600;color:{t['muted']};margin-bottom:6px">Durée du défi</div>{seg(['30 s','60 s','90 s'],'60 s')}</div>
          <div><div style="font-size:13px;font-weight:600;color:{t['muted']};margin-bottom:6px">Surenchère</div>{seg(['10 s','20 s','∞'],'20 s')}</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:16px">{opt('Annonces à la voix','Dire « 7 ! » ou « stop ! »',1)}{opt('Ambiance sonore','Tambour, record, tension',1)}{opt('Jokers','Un par joueur, au hasard',0)}</div></section>
      <section style="{card}">{hd(4,'Catégories')}<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">{tiles}</div>
        <p style="margin:12px 0 0;font-size:12px;color:{t['muted']}">Case = tout le pack · › = choisir les catégories une par une</p></section>
    </div>
  </div>
  <footer style="margin-top:20px;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px 32px;border-top:{t['bd']};background:{t['card']}">
    <span style="display:flex;align-items:center;gap:16px;font-size:14px;color:{t['muted']}"><button style="padding:10px 16px;border-radius:{t['rad']};font:700 14px {t['body']};color:{t['text']};{t['off']}">Tester le micro</button>Classique · 2 joueurs · 5 manches · 60 s · 192 catégories</span>
    <button style="padding:15px 34px;border-radius:{t['rad']};font:400 20px {t['disp']};text-transform:{t['dispcase']};{t['cta']}">Lancer la partie</button>
  </footer>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1280,"height":900}}}}'>
class Component extends DCLogic {{
  renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''
  open(os.path.join(R,'project',f+'.dc.html'),'w',encoding='utf-8').write(html)
order=list(T)
boards={}; notes={"t1":{"x":0,"y":-300,"text":"Pistes de direction artistique","kind":"title1","maxW":2640}}
for i,f in enumerate(order):
  x=(i%2)*1360; y=(i//2)*1700
  boards[f+'.dc.html']={"x":x,"y":y,"w":1280,"h":900,"title":chr(65+i)+" — "+T[f]['title'],"expand":"fill"}
  notes['n'+f]={"x":x,"y":y+960,"w":460,"text":chr(65+i)+" — "+T[f]['title']+". "+NOTES[f],"fill":["pink","blue","orange","purple"][i]}
idx={"v":3,"createdOnFiles":{"v":1,"at":"2026-12-20T02:00:00Z"},"title":"Qui a la plus grosse — pistes de DA","launch":{"view":"canvas"},"pages":[],"boards":boards,"order":[f+'.dc.html' for f in order],"notes":notes,"designSystems":[]}
json.dump(idx,open(os.path.join(R,'project','canvas.json'),'w',encoding='utf-8'),ensure_ascii=False)
print("ok")
