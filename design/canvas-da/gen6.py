import json,sys,os
R=sys.argv[1]
exec(open(os.path.join(R,'gen5.py'),encoding='utf-8').read())
INK="#2d1846"
def aub(col,h,mood=0,cap="#5cbf3f"):
  w=int(h*80/130)
  mouth='<path d="M30 84 q10 10 20 0" stroke="#2d1846" stroke-width="4" fill="none" stroke-linecap="round"/>' if mood==0 else '<ellipse cx="40" cy="86" rx="6" ry="7" fill="#2d1846"/>'
  return f'<svg width="{w}" height="{h}" viewBox="0 0 80 130" aria-hidden="true"><path d="M37 4 h6 v18 h-6z" fill="{cap}" stroke="#2d1846" stroke-width="3"/><path d="M40 24 C62 24 74 52 72 82 C70 112 56 126 40 126 C24 126 10 112 8 82 C6 52 18 24 40 24Z" fill="{col}" stroke="#2d1846" stroke-width="4"/><path d="M18 34 C24 16 56 16 62 34 C54 28 48 36 40 28 C32 36 26 28 18 34Z" fill="{cap}" stroke="#2d1846" stroke-width="4" stroke-linejoin="round"/><circle cx="30" cy="66" r="5.5" fill="#2d1846"/><circle cx="50" cy="66" r="5.5" fill="#2d1846"/><circle cx="32" cy="64" r="1.8" fill="#fff"/><circle cx="52" cy="64" r="1.8" fill="#fff"/>{mouth}<ellipse cx="20" cy="78" rx="5" ry="3.5" fill="#ff7eb6" opacity=".6"/><ellipse cx="60" cy="78" rx="5" ry="3.5" fill="#ff7eb6" opacity=".6"/></svg>'
FONTS_A="family=Lilita+One&family=Nunito:wght@700;800&family=Caveat+Brush"
PCOL=["#7a35b8","#b04fd6","#5b2a96"]
# ---------- A1 : le marché aux enchères ----------
cssA1=css1.replace(".pg{position:relative;width:1280px;height:900px;overflow:hidden;background:#8fdcf5;",".pg{position:relative;width:1280px;height:900px;overflow:hidden;background:repeating-linear-gradient(0deg,rgba(255,255,255,.12) 0 2px,transparent 2px 46px),repeating-linear-gradient(90deg,rgba(255,255,255,.12) 0 2px,transparent 2px 46px),#3fb3a4;")+'''
.slate{position:absolute;left:440px;top:120px;width:400px;box-sizing:border-box;background:#2e4d3f;border:12px solid #b4723a;outline:4px solid #2d1846;border-radius:10px;box-shadow:0 9px 0 #2d1846;padding:14px 18px;display:flex;gap:16px;align-items:center;transform:rotate(1.5deg)}
.slate .qr{width:108px;height:108px;background:#fff;border-radius:6px;flex:none;display:flex;align-items:center;justify-content:center;font:700 11px Nunito;color:#2d1846}
.chalk{font-family:'Caveat Brush',cursive;color:#f4f1e6}
.tags{display:flex;flex-direction:column;gap:9px;margin-bottom:12px}
.tags>div{display:flex;align-items:center;gap:8px}
.tags .lb{font:800 13px Nunito;width:92px;line-height:1.1}
.tags .row{display:flex;gap:8px}
.tags button{position:relative;border:3px solid #2d1846;background:#fff;border-radius:6px 14px 14px 6px;padding:3px 9px 3px 18px;font:400 16px 'Lilita One';color:#2d1846;box-shadow:0 3px 0 #2d1846}
.tags button:before{content:"";position:absolute;left:6px;top:50%;width:7px;height:7px;margin-top:-5px;border-radius:50%;border:2px solid #2d1846;background:#3fb3a4}
.tags button.on{background:#ffd84a;transform:rotate(-4deg) translateY(-2px)}
.counter{position:absolute;left:0;right:0;bottom:0;height:330px;background:repeating-linear-gradient(180deg,#c98447 0 40px,#b4723a 40px 43px);border-top:5px solid #2d1846}
.counter:before{content:"";position:absolute;left:0;right:0;top:0;height:24px;background:#8c5426;border-bottom:4px solid #2d1846}
.crates{position:absolute;left:470px;top:478px;width:780px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.crate{position:relative;height:88px;border:4px solid #2d1846;border-radius:8px;background:repeating-linear-gradient(180deg,#e3a866 0 24px,#2d1846 24px 27px);box-shadow:0 5px 0 #2d1846;padding:8px;box-sizing:border-box}
.crate .lab{background:#fff;border:3px solid #2d1846;border-radius:8px;padding:4px 8px;display:flex;align-items:center;gap:6px;font:400 16px 'Lilita One'}
.crate .lab button{margin-left:auto;width:24px;height:24px;border-radius:50%;border:3px solid #2d1846;background:#ffd84a;font:800 13px Nunito;padding:0;line-height:1}
.crate .lvl{display:flex;align-items:center;gap:6px;margin-top:8px}
.crate .lvl span{flex:1;height:14px;background:#fff;border:3px solid #2d1846;border-radius:8px;overflow:hidden}
.crate .lvl i{display:block;height:100%;background:#7a35b8}
.crate .lvl small{font:800 12px Nunito;background:#fff;border-radius:6px;padding:0 4px;border:2px solid #2d1846}
.crate.none{opacity:.55}
.ptag{margin-top:-6px;background:#ffd84a;border:3px solid #2d1846;border-radius:6px 14px 14px 6px;padding:2px 12px;font:400 17px 'Lilita One';box-shadow:0 3px 0 #2d1846}
'''
awn=''.join(f'<rect x="{i*80}" y="0" width="40" height="70" fill="#e8453c"/><rect x="{i*80+40}" y="0" width="40" height="70" fill="#fff"/><path d="M{i*80} 70 a20 20 0 0 0 40 0z" fill="#e8453c" stroke="#2d1846" stroke-width="3"/><path d="M{i*80+40} 70 a20 20 0 0 0 40 0z" fill="#fff" stroke="#2d1846" stroke-width="3"/>' for i in range(17))
def tagsA():
  out=''
  for lb,vals,k in [("Manches",SET[0][1],1),("Durée du défi",SET[1][1],1),("Surenchère",SET[2][1],1)]:
    out+=f'<div><div class="lb">{lb}</div><div class="row">'+''.join(f'<button class="{"on" if i==k else ""}">{v}</button>' for i,v in enumerate(vals))+'</div></div>'
  return out
crates=''.join(f'<div class="crate {"none" if a==0 else ""}"><div class="lab">{e} {n}<button aria-label="Ouvrir {n}">›</button></div><div class="lvl"><span><i style="width:{int(100*a/b)}%;{"background:#ff8a3d" if 0<a<b else ""}"></i></span><small>{a}/{b}</small></div></div>' for e,n,a,b in PACKS)
vendA=''.join(f'<div class="veg" style="left:{46+i*112}px;top:{618-(i*14)}px">{aub(PCOL[i],100+i*14,1 if i==2 else 0)}<span class="ptag">{i+1}. {n}</span></div>' for i,n in enumerate(PL))
bodyA1=f'''<div class="pg">
<svg style="position:absolute;left:0;top:0" width="1280" height="96" aria-hidden="true">{awn}<rect x="0" y="0" width="1280" height="70" fill="none" stroke="#2d1846" stroke-width="4"/></svg>
<div class="counter"></div>
<div style="position:absolute;left:36px;top:88px;display:flex;align-items:center;gap:6px"><img src="{AUB}" alt="" style="width:60px;height:60px;object-fit:contain;transform:rotate(-14deg)"><span style="font:400 38px 'Lilita One';color:#fff;text-shadow:3px 0 0 #2d1846,-3px 0 0 #2d1846,0 3px 0 #2d1846,0 -3px 0 #2d1846,0 6px 0 #2d1846">Qui a la plus grosse ?</span></div>
<img src="{AFK}" alt="AFK Games" style="position:absolute;right:40px;top:96px;height:28px">
<div class="wob" style="left:36px;top:160px;width:380px;transform:rotate(-1deg)"><h2><i>1</i>Mode de jeu</h2><div class="md">{modes1}</div></div>
<div class="slate"><div class="qr">QR code</div><div><div class="chalk" style="font-size:24px">Code de la partie</div><div style="font:400 78px 'Lilita One';color:#f4f1e6;line-height:1;letter-spacing:.04em">3ZNDU</div><div class="chalk" style="font-size:19px;opacity:.85">Scanne ou tape-le sur ton téléphone</div></div></div>
<div class="wob" style="left:864px;top:120px;width:380px;transform:rotate(1deg)"><h2><i>3</i>Réglages</h2><div class="tags">{tagsA()}</div><div class="tg">{tg1}</div></div>
<div style="position:absolute;left:40px;top:470px;font:400 24px 'Lilita One';color:#fff;text-shadow:0 3px 0 #2d1846;display:flex;align-items:center;gap:10px"><i style="font-style:normal;width:32px;height:32px;border-radius:50%;background:#ffd84a;border:3px solid #2d1846;display:inline-flex;align-items:center;justify-content:center;font-size:17px;color:#2d1846;text-shadow:none">2</i>Les vendeurs</div>
{vendA}
<div class="veg" style="left:384px;top:640px"><div style="width:70px;height:96px;border-radius:40px;border:4px dashed #fff;display:flex;align-items:center;justify-content:center;font:400 34px 'Lilita One';color:#fff">+</div><span class="ptag" style="background:#fff;margin-top:6px;font-size:14px">place libre</span></div>
<div style="position:absolute;left:470px;top:440px;font:400 24px 'Lilita One';color:#fff;text-shadow:0 3px 0 #2d1846;display:flex;align-items:center;gap:10px"><i style="font-style:normal;width:32px;height:32px;border-radius:50%;background:#ffd84a;border:3px solid #2d1846;display:inline-flex;align-items:center;justify-content:center;font-size:17px;color:#2d1846;text-shadow:none">4</i>L'étal des catégories</div>
<div class="crates" style="top:482px">{crates}</div>
<div class="mic"><button>🎤 Tester le micro</button>Classique, 3 joueurs, 5 manches de 60 s</div>
<button class="go">Ouvrir les enchères !</button>
</div>'''
open(os.path.join(R,'project','V5Marche.dc.html'),'w',encoding='utf-8').write(page("Piste A1 — Le marché aux enchères",FONTS_A,cssA1,bodyA1))

# ---------- A2 : le comice de la plus grosse ----------
cssA2=css1+'''
.ban{position:absolute;left:250px;top:18px;width:780px;height:86px}
.ros{position:absolute;left:420px;top:130px;width:430px;height:300px}
.tape{display:flex;flex-direction:column;gap:8px;margin-bottom:12px}
.tape .lb{font:800 13px Nunito;margin-bottom:4px}
.tape .strip{position:relative;display:flex;height:34px;background:#ffd84a;border:3px solid #2d1846;border-radius:4px;background-image:repeating-linear-gradient(90deg,#2d1846 0 2px,transparent 2px 12px);background-size:100% 12px;background-repeat:repeat-x;background-color:#ffd84a}
.tape button{flex:1;border:0;border-left:2px solid #2d1846;background:transparent;font:400 16px 'Lilita One';color:#2d1846;padding-top:8px}
.tape button:first-child{border-left:0}
.tape button.on{background:#ff5d6c;color:#fff;box-shadow:inset 0 0 0 3px #2d1846}
.ribbon{display:inline-flex;flex-direction:column;align-items:center}
.ent{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.ent .c{border:3px solid #2d1846;border-radius:12px;background:#fff;box-shadow:0 4px 0 #2d1846;padding:6px 10px 8px;position:relative}
.ent .c .n{display:flex;align-items:center;gap:6px;font:400 16px 'Lilita One'}
.ent .c .n button{margin-left:auto;width:26px;height:26px;border-radius:50%;border:3px solid #2d1846;background:#2f6fe0;color:#fff;font:800 13px Nunito;padding:0}
.ent .c.none{opacity:.55}
'''
def rosette(col,txt,size,center=""):
  pts=''.join(f'<ellipse cx="50" cy="20" rx="11" ry="20" fill="{col}" stroke="#2d1846" stroke-width="3" transform="rotate({a} 50 50)"/>' for a in range(0,360,30))
  return f'<svg width="{size}" height="{int(size*1.4)}" viewBox="0 0 100 140" aria-hidden="true"><path d="M30 80 L18 138 L34 126 L44 140 L50 86Z" fill="{col}" stroke="#2d1846" stroke-width="3"/><path d="M70 80 L82 138 L66 126 L56 140 L50 86Z" fill="{col}" stroke="#2d1846" stroke-width="3"/>{pts}<circle cx="50" cy="50" r="30" fill="#fff" stroke="#2d1846" stroke-width="3"/><text x="50" y="62" text-anchor="middle" font-family="Lilita One" font-size="34" fill="#2d1846">{txt}</text></svg>'
RC=["#2f6fe0","#ff5d6c","#ffd84a"]
def tapeA():
  out=''
  for lb,vals,k in SET:
    out+=f'<div><div class="lb">{lb}</div><div class="strip">'+''.join(f'<button class="{"on" if i==k else ""}">{v}</button>' for i,v in enumerate(vals))+'</div></div>'
  return out
ent=''.join(f'<div class="c {"none" if a==0 else ""}"><div class="n">{e} {n}<button aria-label="Ouvrir {n}">›</button></div><div class="gauge" style="display:flex;align-items:center;gap:6px;margin-top:5px"><span style="flex:1;height:10px;border:3px solid #2d1846;border-radius:8px;background:#eef3ff;overflow:hidden"><i style="display:block;height:100%;width:{int(100*a/b)}%;background:{"#2f6fe0" if a==b else "#ff8a3d"}"></i></span><small style="font:800 12px Nunito">{a}/{b}</small></div></div>' for e,n,a,b in PACKS)
contest=''
for i,n in enumerate(PL):
  h=96+i*26
  contest+=f'<div class="veg" style="left:{96+i*104}px;top:{800-h-70}px;align-items:center">{aub(PCOL[i],h,1 if i==2 else 0)}<div style="margin-top:-10px">{rosette(RC[i],str(i+1),44)}</div><span class="nm" style="margin-top:-6px;font-size:16px">{n}</span></div>'
ticks=''.join(f'<line x1="0" y1="{y}" x2="{14 if y%50==0 else 8}" y2="{y}" stroke="#2d1846" stroke-width="2"/>' for y in range(0,330,10))
bodyA2=f'''<div class="pg" style="background:#a9e4ff">
<svg style="position:absolute;inset:0" width="1280" height="900" aria-hidden="true">
 <path d="M0 470 C300 430 700 500 1280 450 V900 H0Z" fill="#79d45a" stroke="#2d1846" stroke-width="4"/>
 <g stroke="#2d1846" stroke-width="3" fill="#fff">{''.join(f'<rect x="{x}" y="428" width="14" height="60" rx="3"/>' for x in range(20,1280,70))}<rect x="0" y="440" width="1280" height="10"/><rect x="0" y="466" width="1280" height="10"/></g>
 <g fill="#fff" stroke="#2d1846" stroke-width="4"><path d="M90 160 a24 24 0 0 1 44 -12 a28 28 0 0 1 52 8 a20 20 0 0 1 2 38 h-96 a18 18 0 0 1 -2 -34z"/></g>
</svg>
<svg class="ban" viewBox="0 0 780 86" aria-hidden="true"><path d="M0 20 L60 20 L40 50 L60 80 L0 80Z" fill="#c22c3a" stroke="#2d1846" stroke-width="4"/><path d="M780 20 L720 20 L740 50 L720 80 L780 80Z" fill="#c22c3a" stroke="#2d1846" stroke-width="4"/><path d="M50 6 Q390 -6 730 6 L730 70 Q390 58 50 70Z" fill="#ff5d6c" stroke="#2d1846" stroke-width="4"/></svg>
<div style="position:absolute;left:250px;top:24px;width:780px;text-align:center;font:400 42px 'Lilita One';color:#fff;text-shadow:0 4px 0 #2d1846">Qui a la plus grosse ?</div>
<img src="{AUB}" alt="" style="position:absolute;left:36px;top:6px;width:96px;height:96px;object-fit:contain;transform:rotate(-14deg)">
<img src="{AFK}" alt="AFK Games" style="position:absolute;right:40px;top:40px;height:30px;filter:invert(1) brightness(.3)">
<div class="wob" style="left:36px;top:130px;width:360px"><h2><i>1</i>Catégorie du concours</h2><div class="md">{modes1}</div></div>
<div class="ros">
 <svg width="300" height="300" viewBox="0 0 100 100" style="position:absolute;left:0;top:0" aria-hidden="true">{''.join(f'<ellipse cx="50" cy="16" rx="9" ry="16" fill="#2f6fe0" stroke="#2d1846" stroke-width="1.6" transform="rotate({a} 50 50)"/>' for a in range(0,360,20))}<circle cx="50" cy="50" r="33" fill="#fff" stroke="#2d1846" stroke-width="1.6"/><circle cx="50" cy="50" r="29" fill="none" stroke="#2f6fe0" stroke-width="1" stroke-dasharray="2 2"/></svg>
 <div style="position:absolute;left:0;top:96px;width:300px;text-align:center"><div style="font:800 13px Nunito">Code de la partie</div><div style="font:400 62px 'Lilita One';line-height:1;letter-spacing:.03em">3ZNDU</div></div>
 <div style="position:absolute;left:300px;top:70px;width:120px;text-align:center"><div style="width:112px;height:112px;background:#fff;border:3px solid #2d1846;border-radius:10px;display:flex;align-items:center;justify-content:center;font:700 11px Nunito;box-shadow:0 4px 0 #2d1846">QR code</div><div style="font:800 12px Nunito;margin-top:8px">Inscris-toi depuis ton téléphone</div></div>
</div>
<div class="wob" style="left:870px;top:118px;width:374px"><h2><i>3</i>Le règlement</h2><div class="tape">{tapeA()}</div><div class="tg">{tg1}</div></div>
<div style="position:absolute;left:40px;top:500px;font:400 24px 'Lilita One';color:#fff;text-shadow:0 3px 0 #2d1846;display:flex;align-items:center;gap:10px"><i style="font-style:normal;width:32px;height:32px;border-radius:50%;background:#ffd84a;border:3px solid #2d1846;display:inline-flex;align-items:center;justify-content:center;font-size:17px;color:#2d1846;text-shadow:none">2</i>Les concurrents</div>
<svg style="position:absolute;left:46px;top:500px" width="40" height="330" aria-hidden="true"><rect x="0" y="0" width="28" height="330" fill="#ffd84a" stroke="#2d1846" stroke-width="3"/>{ticks}</svg>
{contest}
<div class="veg" style="left:420px;top:660px"><div style="width:62px;height:90px;border-radius:36px;border:4px dashed #2d1846;background:rgba(255,255,255,.5);display:flex;align-items:center;justify-content:center;font:400 30px 'Lilita One'">+</div><span class="nm" style="margin-top:8px;font-size:14px">place libre</span></div>
<div class="wob" style="left:500px;top:508px;width:744px;padding:12px 16px"><h2 style="margin-bottom:8px"><i>4</i>Les épreuves</h2><div class="ent">{ent}</div></div>
<div class="mic" style="left:500px;bottom:34px"><button>🎤 Tester le micro</button></div>
<button class="go" style="background:#ff5d6c;color:#fff">Ouvrir les enchères !</button>
</div>'''
open(os.path.join(R,'project','V5Comice.dc.html'),'w',encoding='utf-8').write(page("Piste A2 — Le concours de la plus grosse",FONTS_A,cssA2,bodyA2))

# ---------- B1 / B2 : plateaux ----------
def swap(s,m):
  for a,b in m: s=s.replace(a,b)
  return s
host='''<div style="position:absolute;left:150px;bottom:150px;display:flex;flex-direction:column;align-items:center"><div style="background:#fff;color:#2a0f5e;border-radius:16px;padding:8px 12px;font:800 14px Archivo;margin-bottom:6px;position:relative">Il reste une place !</div><img src="AUBX" alt="" style="width:110px;height:130px;object-fit:contain;transform:rotate(-8deg)"></div>'''.replace("AUBX",AUB)
B1m=[("#8e0c2a","#0d2470"),("#b8173c","#1a3a9e"),("#d0234a","#2a52c4"),("#1d2a8c","#6a0f3a"),("linear-gradient(#3a4dd1,#2534a8)","linear-gradient(#a3174f,#7a0f3a)")]
cssB1=swap(css2,B1m)
bodyB1=body2.replace('<div class="mic2">',host+'<div class="mic2">').replace('<div class="lbl">Code de la partie</div>','<div class="lbl">Code de la partie · record à battre : 42 mots</div>'.replace(" · ",", "))
open(os.path.join(R,'project','V5PrimeTime.dc.html'),'w',encoding='utf-8').write(page("Piste B1 — Prime time bleu et or","family=Bungee&family=Archivo:wght@600;700;800",cssB1,bodyB1))
B2m=[("#8e0c2a","#3b0d5c"),("#b8173c","#5a1a86"),("#d0234a","#7a2bb0"),("#1d2a8c","#0e5c66"),("linear-gradient(#3a4dd1,#2534a8)","linear-gradient(#139aa6,#0b6f78)"),
 (".desk{position:absolute;width:250px;box-sizing:border-box;background:#22145a;border:4px solid #ffc83d",".desk{position:absolute;width:250px;box-sizing:border-box;background:#22145a;border:4px solid #ff5fa2"),
 ("box-shadow:0 8px 0 #5c3d00}","box-shadow:0 8px 0 #8a1c52}"),
 (".desk h2{margin:0 0 12px;font:400 19px 'Bungee',sans-serif;color:#ffd24a}",".desk h2{margin:0 0 12px;font:400 19px 'Bungee',sans-serif;color:#ff8cc0}"),
 (".wall .t{background:#22145a;border:3px solid #ffc83d",".wall .t{background:#22145a;border:3px solid #ff5fa2"),
 (".go2{position:absolute;right:40px;bottom:46px;border:0;border-radius:20px;background:#ffc83d;color:#2a0f5e;padding:18px 34px;font:400 24px 'Bungee',sans-serif;box-shadow:0 8px 0 #7a5200,0 0 30px rgba(255,200,61,.5)}",
  ".go2{position:absolute;right:40px;bottom:46px;border:0;border-radius:20px;background:#ff5fa2;color:#fff;padding:18px 34px;font:400 24px 'Bungee',sans-serif;box-shadow:0 8px 0 #8a1c52,0 0 30px rgba(255,95,162,.6)}"),
 ("border-top:8px solid #ffc83d}","border-top:8px solid #ff5fa2}"),
 (".lit button.on{background:#ffc83d;border-color:#fff1b8",".lit button.on{background:#ff5fa2;border-color:#ffd0e6;color:#fff"),
 (".lit button.on small{color:#5c3d00}",".lit button.on small{color:#fff}"),
 (".wall .t .n button{margin-left:auto;border:0;background:#ffc83d",".wall .t .n button{margin-left:auto;border:0;background:#ff5fa2"),
 (".mic2 button{align-self:flex-start;border:3px solid #ffc83d",".mic2 button{align-self:flex-start;border:3px solid #ff5fa2")]
cssB2=swap(css2,B2m)
bodyB2=body2.replace('<div class="mic2">',host+'<div class="mic2">')
open(os.path.join(R,'project','V5Cabaret.dc.html'),'w',encoding='utf-8').write(page("Piste B2 — Cabaret violet et rose","family=Bungee&family=Archivo:wght@600;700;800",cssB2,bodyB2))

p=os.path.join(R,'project','canvas.json'); d=json.load(open(p,encoding='utf-8'))
if not any(x['id']=='v5' for x in d['pages']): d['pages'].insert(0,{"id":"v5","name":"Déclinaisons A et B"})
N=[("V5Marche","A1 — Le marché aux enchères","Le jeu est une enchère et la mascotte un légume : le salon devient un étal de marché. Store rayé, ardoise à la craie pour le code, réglages en étiquettes de prix, catégories en cagettes qui se remplissent, joueurs en aubergines « vendeurs » avec leur numéro.","green",0,0),
 ("V5Comice","A2 — Le concours de la plus grosse","Un comice agricole où l'on mesure les légumes : la question du jeu prise au pied de la lettre. Banderole, grande rosette avec le code, joueurs en aubergines de tailles différentes à côté d'un mètre ruban, réglages sur un mètre jaune, rosettes 1, 2, 3.","orange",1360,0),
 ("V5PrimeTime","B1 — Prime time bleu et or","Le plateau télé en bleu roi et or, sol bordeaux, avec l'aubergine en présentatrice qui annonce les places libres et le record à battre affiché sous le code.","blue",0,1250),
 ("V5Cabaret","B2 — Cabaret violet et rose","Le plateau télé version cabaret : rideau violet, néons roses, sol turquoise. Plus « soirée », moins « émission du samedi ».","purple",1360,1250)]
for fn,t,txt,fill,x,y in N:
  d['boards'][fn+'.dc.html']={"x":x,"y":y,"w":1280,"h":900,"title":t,"expand":"fill","page":"v5"}
  if fn+'.dc.html' not in d['order']: d['order'].append(fn+'.dc.html')
  d['notes']['n5'+fn]={"x":x,"y":y+960,"w":480,"text":t+" — "+txt,"fill":fill,"page":"v5"}
d['notes']['t5']={"x":0,"y":-300,"text":"Déclinaisons : cartoon (A) et plateau télé (B)","kind":"title1","maxW":2640,"page":"v5"}
d['launch']={"view":"canvas","page":"v5"}
json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False)
print("ok")
