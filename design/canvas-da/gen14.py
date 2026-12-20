import json,sys,os
R=sys.argv[1]
exec(open(os.path.join(R,'gen13.py'),encoding='utf-8').read())
LBL='<div class="lbl" style="left:500px;top:{t}px">Catégories <small style="font:800 15px Nunito">· 104 choisies sur 131 · touche un pack pour voir le détail</small></div>'
def stt(a,b): return "none" if a==0 else ("part" if a<b else "")
# ---- 1 : cagettes, produits dedans ----
css1=cssB+f'''
.k1 .crates{{position:absolute;left:500px;top:600px;width:744px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 14px}}
.k1 .crt{{position:relative;height:52px;box-sizing:border-box;border:4px solid {D};border-radius:6px;background:repeating-linear-gradient(180deg,#e3a866 0 14px,#c98a4c 14px 16px);box-shadow:0 5px 0 {D};display:flex;align-items:center;gap:8px;padding:0 8px 0 6px;color:{D};text-align:left}}
.k1 .crt .in{{display:flex;align-items:center;justify-content:center;width:58px;height:36px;border-radius:4px;background:#5b3412;box-shadow:inset 0 3px 0 #0005;font-size:15px;letter-spacing:-2px;white-space:nowrap;flex:none}}
.k1 .crt{{min-width:0}} .k2 .jar{{min-width:0}}
.k1 .crt b{{flex:1;min-width:0;font:400 17px 'Lilita One';background:#fff4e0;border:2px solid {D};border-radius:5px;padding:1px 7px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}
.k1 .crt .ct{{position:absolute;right:-8px;top:-12px;font:800 11px Nunito;background:#79d45a;border:2px solid {D};border-radius:999px;padding:0 6px;transform:rotate(6deg)}}
.k1 .crt.part .ct{{background:#ff9a3c}}
.k1 .crt.none{{opacity:.55;filter:grayscale(.7)}}
.k1 .crt.none .ct{{background:#fff}}
'''
def c1(e,n,a,b):
  pr="" if a==0 else (PRODUCE[n][:2] if a<b else PRODUCE[n])
  return f'<button class="crt {stt(a,b)}"><span class="in">{pr}</span><b>{n}</b><span class="ct">{a}/{b}</span></button>'
cats1=LBL.format(t=556)+'<div class="crates">'+''.join(c1(*p) for p in PACKS)+'</div>'
# ---- 2 : bocaux qui se remplissent ----
JAR=["#e8453c","#ffd84a","#3b7bd6","#7a35b8","#ff9a3c","#3fb3a4","#79d45a","#ff5d9e","#2d1846"]
css2=cssB+f'''
.k2 .jars{{position:absolute;left:500px;top:596px;width:744px;display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:8px}}
.k2 .jar{{position:relative;height:186px;color:{D};padding:0;background:none;border:0;box-shadow:none}}
.k2 .jar .lid{{position:absolute;left:12px;right:12px;top:0;height:16px;border:3px solid {D};border-radius:5px;box-sizing:border-box}}
.k2 .jar .gl{{position:absolute;left:2px;right:2px;top:13px;bottom:30px;border:3px solid {D};border-radius:14px 14px 18px 18px;background:#ffffffd0;overflow:hidden;box-shadow:0 4px 0 {D}}}
.k2 .jar .fill{{position:absolute;left:0;right:0;bottom:0;opacity:.85}}
.k2 .jar .em{{position:absolute;left:0;right:0;top:14px;text-align:center;font-size:24px;line-height:1.05;filter:drop-shadow(0 2px 0 #fff)}}
.k2 .jar .sh{{position:absolute;left:8px;top:10px;width:6px;height:44px;border-radius:4px;background:#fff9}}
.k2 .jar .nm{{position:absolute;left:0;right:0;bottom:0;height:26px;display:flex;align-items:center;justify-content:center;text-align:center;font:400 13px/1 'Lilita One';color:#fff;text-shadow:0 2px 0 {D}}}
.k2 .jar .ct{{position:absolute;left:50%;bottom:36px;transform:translateX(-50%) rotate(-4deg);background:#fff;border:2px solid {D};border-radius:5px;padding:0 5px;font:800 12px Nunito;white-space:nowrap}}
.k2 .jar.none .gl{{background:#ffffff70}} .k2 .jar.none .em{{opacity:.35;filter:grayscale(1)}}
'''
def c2(i,e,n,a,b):
  pct=round(100*a/b); col=JAR[i]
  em='<br>'.join(PRODUCE[n])
  return f'<button class="jar {stt(a,b)}"><span class="lid" style="background:{col}"></span><span class="gl"><span class="fill" style="height:{pct}%;background:{col}"></span><span class="sh"></span><span class="em">{em}</span></span><span class="ct">{a}/{b}</span><span class="nm">{n}</span></button>'
cats2=LBL.format(t=552)+'<div class="jars">'+''.join(c2(i,*p) for i,p in enumerate(PACKS))+'</div>'
# ---- 3 : le rayon, étiquettes prix ----
css3=cssB+f'''
.k3 .shelf{{position:absolute;left:500px;width:744px;height:94px}}
.k3 .board{{position:absolute;left:0;right:0;bottom:30px;height:14px;background:#b4723a;border:3px solid {D};border-radius:3px;box-shadow:0 4px 0 {D}}}
.k3 .row{{position:absolute;left:0;right:0;top:0;bottom:0;display:flex;justify-content:space-around}}
.k3 .it{{position:relative;width:146px;height:100%;color:{D};padding:0;background:none;border:0;box-shadow:none}}
.k3 .it .pr{{position:absolute;left:0;right:0;bottom:44px;text-align:center;font-size:30px;letter-spacing:-6px;line-height:1}}
.k3 .it .tg{{position:absolute;left:1px;right:1px;bottom:0;height:30px;box-sizing:border-box;display:flex;align-items:center;gap:4px;background:#ffd84a;border:2px solid {D};border-top:0;border-radius:0 0 6px 6px;padding:0 5px;font:400 13px 'Lilita One';white-space:nowrap}}
.k3 .it .tg span{{flex:1;overflow:hidden;text-overflow:ellipsis}}
.k3 .it .tg i{{font:800 11px Nunito;font-style:normal;background:#fff;border-radius:4px;padding:0 4px}}
.k3 .it.part .tg{{background:#ff9a3c}}
.k3 .it.none .tg{{background:#fff;color:#2d184690}} .k3 .it.none .pr{{opacity:.3;filter:grayscale(1)}}
.k3 .it.none .tg::after{{content:"";position:absolute;left:8px;right:8px;top:50%;border-top:2px solid #e8453c;transform:rotate(-4deg)}}
'''
def c3(e,n,a,b):
  pr="" if a==0 else (PRODUCE[n][:2] if a<b else PRODUCE[n])
  if a==0: pr=PRODUCE[n]
  return f'<button class="it {stt(a,b)}"><span class="pr">{pr}</span><span class="tg"><span>{n}</span><i>{a}/{b}</i></span></button>'
sh=lambda top,items:f'<div class="shelf" style="top:{top}px"><div class="board"></div><div class="row">{"".join(c3(*p) for p in items)}</div></div>'
cats3=LBL.format(t=552)+sh(590,PACKS[:5])+sh(690,PACKS[5:])
def mk(cls,cats):
  return base(cardB,cats,548).replace('<div class="mm">',f'<div class="mm vb {cls}">',1)
import re
def fix(b):
  # remove duplicate default label inserted by base() since our cats carry their own
  return re.sub(r'<div class="lbl" style="left:500px;top:548px">Catégories <small[^<]*</small></div>\n','',b,count=1)
boards=[("V9Cagettes.dc.html","Comptoir + cagettes","1 · Les cagettes",css1,fix(mk("k1",cats1))),
        ("V9Bocaux.dc.html","Comptoir + bocaux","2 · Les bocaux",css2,fix(mk("k2",cats2))),
        ("V9Rayon.dc.html","Comptoir + rayon","3 · Le rayon",css3,fix(mk("k3",cats3)))]
for fn,title,_,css,body in boards:
  open(os.path.join(R,'project',fn),'w',encoding='utf-8').write(page(title,FONTS_B,css,body))
p=os.path.join(R,'project','canvas.json'); d=json.load(open(p,encoding='utf-8'))
if not any(pg['id']=='v8' for pg in d['pages']): d['pages'].insert(0,{"id":"v8","name":"Comptoir : catégories"})
d['launch']={"view":"canvas","page":"v8"}
for i,(fn,_,t,_,_) in enumerate(boards):
  d['boards'][fn]={"x":(i%2)*1360,"y":(i//2)*1250,"w":1280,"h":900,"title":t,"expand":"fill","page":"v8"}
  if fn not in d['order']: d['order'].append(fn)
d['notes']['t8']={"x":0,"y":-300,"text":"Le comptoir validé : 3 façons de montrer les catégories","kind":"title1","maxW":2640,"page":"v8","w":240}
N={"n9a":(0,960,"1 · Les cagettes : la version A que tu aimais, avec les produits rangés dans la cagette. Pleine si tout le pack est coché, un peu remplie si une partie, vide et grise sinon."),
   "n9b":(1360,960,"2 · Les bocaux : chaque pack est un bocal qui se remplit de sa couleur selon le nombre de catégories cochées. On voit d'un coup d'œil ce qui est pris, comme une jauge."),
   "n9c":(0,2210,"3 · Le rayon : deux étagères de magasin, chaque pack a son étiquette prix avec le compte. Un pack non pris est barré en rouge, comme une promo terminée.")}
for k,(x,y,t) in N.items():
  d['notes'][k]={"x":x,"y":y,"w":520,"text":t,"fill":"green","page":"v8"}
for k in ['t8',*N]:
  if k not in d['noteOrder']: d['noteOrder'].append(k)
json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=2)
print("ok14")
