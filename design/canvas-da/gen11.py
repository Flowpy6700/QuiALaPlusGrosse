import json,sys,os
R=sys.argv[1]
exec(open(os.path.join(R,'gen10.py'),encoding='utf-8').read())
WORDS=["Paris","Lyon","Marseille","Lille","Nantes","Bordeaux"]
cssT='''
.mt{position:relative;width:720px;height:460px;overflow:hidden;background:#3fb3a4;font-family:Nunito,sans-serif;color:#2d1846}
.mt .floor{position:absolute;left:0;right:0;bottom:0;height:120px;background:repeating-linear-gradient(180deg,#c98447 0 40px,#b4723a 40px 43px);border-top:5px solid #2d1846}
.mt .star{position:absolute;left:96px;top:96px;transform-origin:50% 100%;animation:bob 1.2s ease-in-out infinite}
@keyframes bob{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg) translateY(-4px)}}
.mt .mouth{transform-origin:110px 168px;animation:talk .28s ease-in-out infinite alternate}
@keyframes talk{from{transform:scaleY(.25)}to{transform:scaleY(1.15)}}
.mt .w{position:absolute;left:250px;top:200px;background:#fff;border:3px solid #2d1846;border-radius:16px;padding:6px 14px;font:400 24px 'Lilita One';box-shadow:0 4px 0 #2d1846;opacity:0;animation:fly 3.6s ease-out infinite}
@keyframes fly{0%{opacity:0;transform:translate(0,0) scale(.4) rotate(0)}10%{opacity:1;transform:translate(30px,-10px) scale(1) rotate(-4deg)}80%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1.05) rotate(var(--r))}}
.mt .w.ok{background:#79d45a}
.mt .mic{position:absolute;left:40px;bottom:30px;display:flex;align-items:center;gap:12px;border:4px solid #2d1846;border-radius:20px;background:#ffd84a;padding:10px 18px;font:400 22px 'Lilita One';box-shadow:0 6px 0 #2d1846}
.mt .mic .wv{display:flex;align-items:center;gap:3px;height:28px}
.mt .mic .wv i{width:5px;border-radius:3px;background:#2d1846;animation:vu .5s ease-in-out infinite alternate}
@keyframes vu{from{height:6px}to{height:26px}}
.mt .say{position:absolute;right:40px;bottom:40px;font:800 16px Nunito;color:#fff;text-shadow:0 2px 0 #2d1846}
@media (prefers-reduced-motion:reduce){.mt *{animation:none!important}.mt .w{opacity:1}}
'''
mouthSvg='''<svg width="220" height="300" viewBox="0 0 220 300" aria-hidden="true">
<path d="M102 10 h16 v40 h-16z" fill="#5cbf3f" stroke="#2d1846" stroke-width="5"/>
<path d="M110 50 C170 50 204 120 198 190 C192 262 152 294 110 294 C68 294 28 262 22 190 C16 120 50 50 110 50Z" fill="#7a35b8" stroke="#2d1846" stroke-width="6"/>
<path d="M52 72 C66 32 154 32 168 72 C146 58 132 80 110 62 C88 80 74 58 52 72Z" fill="#5cbf3f" stroke="#2d1846" stroke-width="6" stroke-linejoin="round"/>
<circle cx="80" cy="130" r="12" fill="#2d1846"/><circle cx="140" cy="130" r="12" fill="#2d1846"/><circle cx="84" cy="126" r="4" fill="#fff"/><circle cx="144" cy="126" r="4" fill="#fff"/>
<ellipse cx="56" cy="158" rx="12" ry="8" fill="#ff7eb6" opacity=".6"/><ellipse cx="164" cy="158" rx="12" ry="8" fill="#ff7eb6" opacity=".6"/>
<g class="mouth"><ellipse cx="110" cy="168" rx="22" ry="20" fill="#2d1846"/><ellipse cx="110" cy="178" rx="12" ry="7" fill="#ff5d6c"/></g>
</svg>'''
dirs=[(330,-150,"6deg"),(380,-40,"-5deg"),(300,-210,"-8deg"),(400,-110,"4deg"),(260,-250,"9deg"),(420,10,"-3deg")]
words=''.join(f'<span class="w{" ok" if i%2==0 else ""}" style="--dx:{dx}px;--dy:{dy}px;--r:{r};animation-delay:{i*0.6}s">{w}</span>' for i,(w,(dx,dy,r)) in enumerate(zip(WORDS,dirs)))
wv=''.join(f'<i style="animation-delay:{i*0.07}s"></i>' for i in range(8))
bodyT=f'''<div class="mt">
<div class="floor"></div>
<div class="star">{mouthSvg}</div>
{words}
<button class="mic">🎤 Parle, je t'écoute<span class="wv" aria-hidden="true">{wv}</span></button>
<div class="say">En vert : les mots que le jeu a reconnus</div>
</div>'''
pageT=page("Test du micro animé",FONTS_A,cssT,bodyT).replace('"width":1280,"height":900','"width":720,"height":460')
open(os.path.join(R,'project','V7MicTest.dc.html'),'w',encoding='utf-8').write(pageT)
p=os.path.join(R,'project','canvas.json'); d=json.load(open(p,encoding='utf-8'))
d['boards']['V7MicTest.dc.html']={"x":1360,"y":1250,"w":720,"h":460,"title":"Test du micro animé","expand":"fill","page":"v6"}
if 'V7MicTest.dc.html' not in d['order']: d['order'].append('V7MicTest.dc.html')
d['notes']['n7m']={"x":1360,"y":1770,"w":480,"text":"Test du micro — quand on clique sur Tester le micro, l'aubergine parle : sa bouche bouge au rythme de la voix et chaque mot entendu sort de sa bouche dans une bulle qui s'envole. En vert, les mots que le jeu a bien reconnus.","fill":"purple","page":"v6"}
if 'n7m' not in d['noteOrder']: d['noteOrder'].append('n7m')
json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=2)
print("ok11")
