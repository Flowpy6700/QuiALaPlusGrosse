# Visuels vidéo : « Qui a la plus grosse ? » (mode classique)

Tous les fichiers sont en 1920×1080. Le fond est violet, comme dans le jeu.

| Dossier | Contenu |
|---|---|
| `videos/` | Un MP4 par scène (30 i/s), et `00-TOUT-ENCHAINE.mp4` qui enchaîne toutes les scènes |
| `videos-sans-texte/` | Les mêmes vidéos sans la légende du haut, si tu mets tes propres sous-titres |
| `gifs/` | Les mêmes animations en GIF, plus légères (960 px, 15 i/s) |
| `images/` | Une image fixe par scène, en PNG |
| `images-sans-texte/` | Les images fixes sans légende |
| `source/` | Les fichiers qui génèrent les animations (`scenes.html` et `render.js`) |

## Correspondance avec les règles (texte à lire en voix off)

| Clip | Durée | Règle |
|---|---|---|
| 00-intro | 5 s | Titre, logo et « AFK Games présente » |
| 01-categorie | 6 s | 1. Une catégorie tombe au hasard (ex : Couleurs). |
| 02-encheres | 9 s | 2. Chacun son tour, les joueurs annoncent combien de mots ils sont capables de citer en une minute (4… 5… 6…). Chaque annonce doit être plus grosse que la précédente. |
| 03-stop | 10 s | 3. Si tu ne peux pas surenchérir, tu dis stop et tu te retires de la manche. |
| 04-micro | 11 s | 4. Le dernier joueur restant lance le décompte 3, 2, 1 et doit citer ses mots au micro. Chaque mot reconnu fait monter le compteur. |
| 05-points-gagne | 8 s | 5. Objectif atteint : tu gagnes les points de ton annonce, et chaque mot en plus vaut 2 points (10 annoncés, 12 cités → +14). |
| 06-points-rate | 8 s | 5 (suite). Raté : tu perds 1 point par mot manquant (annonce 50, tu en dis 25 → −25). |
| 07-vote | 9 s | 6. À la fin, les joueurs votent pour accepter (ou non) les mots que le dictionnaire n'a pas reconnus. |
| 08-outro | 6 s | « À vous de jouer ! », l'adresse du site et le logo AFK Games |

Astuce de montage : la fin de chaque clip reste figée environ 1,5 s. Tu peux donc ralentir ou allonger la dernière image pour suivre ta voix.

## Modifier ou regénérer

1. Ouvre `source/scenes.html?scene=02-encheres&play=1` dans Chrome ou Edge pour voir une animation en boucle.
2. Les textes, prénoms et chiffres se trouvent dans `scenes.html`.
3. Pour tout regénérer : `node render.js all` depuis le dossier `source`. Il faut Edge et ffmpeg.
   - Pour aussi produire les versions sans texte : `VARIANTS=normal,sans-texte node render.js all`.
   - Pour une seule scène : `node render.js all 03-stop`.
