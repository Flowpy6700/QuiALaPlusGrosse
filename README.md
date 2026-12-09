# 🍆 Qui a la plus grosse ?

> …liste de mots. Annonce, surenchéris, et prouve-le **au micro** en 60 secondes.

Jeu d'ambiance pensé pour le **stream** : un écran principal (PC / OBS / TV) et des joueurs qui
jouent soit **sur le même écran**, soit **depuis leur téléphone** (QR code, lien ou code).
100 % HTML / CSS / JavaScript, **aucun serveur à installer** : il s'héberge gratuitement sur GitHub Pages.

---

## 📜 Règles du jeu

1. Une **catégorie** tombe au hasard parmi celles activées (ex : *Couleurs*).
2. Chacun son tour, les joueurs annoncent **combien de mots** de cette catégorie ils sont capables de
   citer en **une minute** : le 1er dit 4, le 2e dit 5, le 3e dit 6…
   Chaque annonce doit être **plus grosse** que la précédente.
3. Un joueur qui ne peut pas (ou ne veut pas) surenchérir dit **« Je m'arrête »** : il se retire de la manche.
4. Quand il ne reste **qu'un joueur**, un décompte **3, 2, 1** se lance, puis il a **60 secondes** pour
   citer ses mots **au micro**. Chaque mot reconnu dans le dictionnaire fait monter le compteur en direct.
5. **Score :**
   - objectif atteint ou dépassé → il gagne **autant de points que de mots validés** (dépasser = bonus) ;
   - objectif raté → il **perd** les points de son annonce.
6. **Fin de manche :** la liste des mots s'affiche. Les mots que le dictionnaire n'a pas reconnus peuvent
   être **acceptés par vote** des autres joueurs (majorité de 👍). L'hôte peut aussi trancher (✔️ / ✖️)
   ou retirer un mot validé par erreur.
7. Après le nombre de manches choisi : **classement final** et podium 🏆.

---

## 🚀 Lancer une partie

### 1. Écran principal (l'hôte)
Ouvre `index.html` → **Créer une partie** (ou directement `host.html`).

Dans le salon :
- **Code**, **lien** et **QR code** pour que les joueurs rejoignent depuis leur téléphone ;
- **Ajouter un joueur local** : pour les joueurs qui jouent sur le même écran (ils parlent dans le micro du PC) ;
- **Réglages** : nombre de manches, durée du défi (60 s par défaut), temps pour surenchérir (0 = illimité) ;
- **Catégories** : coche celles à utiliser, ou **crée tes propres catégories** (voir plus bas) ;
- **Tester le micro** : vérifie que la reconnaissance vocale entend bien.

On peut **mélanger** joueurs locaux et joueurs sur téléphone dans la même partie.

### 2. Joueurs sur téléphone
- Scanner le **QR code**, ou
- ouvrir le **lien** de la partie, ou
- aller sur `play.html` (ou *Rejoindre une partie* sur l'accueil) et taper le **code**.

Ils choisissent un **pseudo**, peuvent **tester leur micro**, puis attendent le lancement.
Pendant la partie, leur téléphone sert de manette : boutons d'enchères, micro pendant le défi, votes.
En cas de coupure, le téléphone **se reconnecte tout seul** et retrouve son score.

### 3. Pendant le défi
- Joueur **local** → c'est le micro de l'écran principal qui écoute.
- Joueur **sur téléphone** → c'est le micro de son téléphone ; les mots s'affichent en direct sur l'écran principal.
- L'hôte dispose d'un champ **« Ajouter un mot au clavier »** (secours si le micro plante, ou modération)
  et d'un bouton **Terminer**.

---

## 🌐 Héberger le jeu sur GitHub Pages (gratuit)

1. Crée un dépôt sur GitHub (ex : `qui-a-la-plus-grosse`).
2. Envoie les fichiers de ce dossier :
   ```bash
   git remote add origin https://github.com/<ton-pseudo>/qui-a-la-plus-grosse.git
   git branch -M main
   git push -u origin main
   ```
3. Sur GitHub : **Settings → Pages → Build and deployment → Source : Deploy from a branch**,
   branche `main`, dossier `/ (root)` → **Save**.
4. Après 1-2 minutes, le jeu est en ligne sur
   `https://<ton-pseudo>.github.io/qui-a-la-plus-grosse/`

C'est tout : le QR code et le lien générés par l'écran hôte pointeront automatiquement vers cette adresse.

### Tester en local sur ton PC
- **Jeu 100 % local** (tout le monde sur le même écran) : double-cliquer sur `host.html` suffit.
- **Avec des téléphones** : les téléphones doivent pouvoir ouvrir la page → utilise GitHub Pages,
  ou lance un petit serveur dans le dossier :
  ```bash
  npx serve .            # ou : python -m http.server 8000
  ```
  ⚠️ Sur téléphone, le micro n'est autorisé qu'en **HTTPS** (ou `localhost`). Avec une adresse
  `http://192.168.x.x`, le micro du téléphone sera bloqué : GitHub Pages (HTTPS) est la solution la plus simple.

---

## 📚 Catégories

14 catégories sont fournies (nombre de réponses acceptées, variantes non comptées) :

| Catégorie | Réponses | Remarques |
|---|---|---|
| 🎨 Couleurs | 136 | « bleu » et « bleu marine » sont deux réponses différentes |
| 💧 Marques d'eau | 85 | eaux plates **et** pétillantes |
| 🥤 Sodas | 89 | marques + types (limonade, tonic…). Zero / Light / Max = même marque. Pas d'Oasis/Ice Tea (non gazeux) ni Red Bull/Monster |
| 🥐 Viennoiseries | 50 | pain au chocolat = chocolatine (compté une fois) |
| 🚗 Marques de voiture | 122 | |
| 👩‍🎤 Chanteuses internationales | ≈145 | |
| 👨‍🎤 Chanteurs internationaux | ≈208 | |
| 🎙️ Chanteurs francophones | ≈160 | France, Belgique, Suisse, Québec, Afrique |
| 🎤 Chanteuses francophones | ≈125 | |
| 🕷️ Films Marvel | 79 | MCU + X-Men, Spider-Man Sony, Venom, Blade, 4 Fantastiques… |
| 🦇 Films DC Comics | 48 | |
| 🦸 Super-héros & super-héroïnes | ≈190 | Marvel, DC et autres ; anti-héros acceptés (Deadpool, Venom…) |
| 💡 Films Pixar | 31 | |
| 🏰 Films Disney (hors Pixar) | 116 | animation + suites + prises de vues réelles ; un remake = même titre = 1 seule réponse |

Pour les films : titres **français et anglais** acceptés, sous-titre seul accepté (« Le Soldat de l'hiver »),
et les suites se disent avec le numéro, en chiffre ou en lettres (« Iron Man 2 » / « Iron Man deux »).

### Ajouter une catégorie sans toucher au code
Dans le salon de l'écran hôte → **➕ Créer une catégorie perso** : nom, emoji et liste de mots.
Elle est enregistrée dans le navigateur (localStorage) de l'écran hôte — pas besoin que les joueurs l'aient.

### Ajouter une catégorie dans le code (pour tout le monde)
Dans `js/categories.js`, copier le bloc existant :

```js
{
  id: "fruits",            // identifiant unique, sans espace
  name: "Fruits",          // nom affiché
  emoji: "🍓",
  words: `pomme, poire, banane, pamplemousse/pomelo, fruit de la passion/maracuja`
}
```

**Format de la liste de mots :**
| Écriture | Effet |
|---|---|
| `pomme, poire` | mots séparés par des virgules (ou des retours à la ligne) |
| `marron/brun` | **variantes** du même mot : dire l'un OU l'autre valide le mot, **compté une seule fois** |
| `bleu marine` | les expressions de plusieurs mots sont reconnues |

Pas besoin d'écrire les variantes de majuscules, d'accents, de tirets, d'apostrophes ou de pluriel simple
(`Bleus`, `bléu`, `aigue marine` = `aigue-marine`…) : c'est géré automatiquement.

---

## 🎤 Comment les mots sont validés

1. Le navigateur transforme la voix en texte (**Web Speech API**, en français `fr-FR`).
2. Le texte est **normalisé** : minuscules, sans accents, tirets/apostrophes → espaces, pluriel en s/x retiré.
3. Il est découpé et comparé au dictionnaire de la catégorie, en cherchant d'abord les **expressions
   les plus longues** (« bleu marine » avant « bleu »).
4. **Tolérance aux fautes** de la reconnaissance vocale : 1 lettre d'écart à partir de 5 lettres,
   2 lettres à partir de 9 (`turquoize` → turquoise, `fuschia` → fuchsia).
5. Les mots de liaison (« euh », « et », « le », « alors »…) sont ignorés.
6. Les **doublons** ne comptent pas (un petit son l'indique).
7. Les mots inconnus sont mis de côté pour le **vote de fin de manche**.
8. Si la reconnaissance propose plusieurs interprétations, les alternatives sont aussi testées pour
   « rattraper » un mot mal entendu.

### Navigateurs compatibles (reconnaissance vocale)
| Navigateur | Support |
|---|---|
| Google Chrome (PC, Mac, Android) | ✅ recommandé |
| Microsoft Edge | ✅ |
| Safari (Mac, iPhone, iPad) | ✅ (iOS 14.5+) |
| Firefox | ❌ pas de reconnaissance vocale → saisie au clavier proposée |

La reconnaissance vocale de Chrome/Edge passe par les serveurs de Google/Microsoft : il faut une connexion internet.

---

## 🧱 Architecture technique

```
qui-a-la-plus-grosse/
├── index.html          Accueil (créer / rejoindre + règles)
├── host.html           Écran principal : salon, enchères, défi, votes, scores
├── play.html           Manette joueur sur téléphone
├── css/style.css       Style (thème sombre néon, pensé pour le stream)
├── js/
│   ├── categories.js   Dictionnaire des catégories  ← à compléter
│   ├── matcher.js      Normalisation + comparaison des mots au dictionnaire
│   ├── common.js       Micro (Web Speech API), sons, réseau, utilitaires
│   ├── host.js         Logique de jeu (l'hôte fait autorité)
│   └── player.js       Logique de la manette joueur
└── vendor/
    ├── peerjs.min.js   PeerJS 1.5.5 (MIT) — connexion pair-à-pair WebRTC
    └── qrcode.js       qrcode-generator 2.0.4 (MIT) — génération du QR code
```

- **Pas de serveur de jeu** : l'écran hôte est le « serveur ». Les téléphones s'y connectent en
  **WebRTC pair-à-pair** grâce à [PeerJS](https://peerjs.com). Le code de la partie sert d'identifiant :
  le serveur public gratuit de PeerJS ne sert qu'à la mise en relation, les données du jeu passent
  ensuite directement entre les appareils.
- L'hôte garde tout l'état de la partie, analyse les mots et diffuse l'état à chaque changement.
- Si l'hôte recharge la page, les joueurs, scores et code sont conservés (sessionStorage) et la partie
  peut être **reprise** depuis le salon.
- Sons générés en WebAudio (aucun fichier audio). Bouton 🔊 pour couper le son.

---

## 🛠️ Dépannage

| Problème | Solution |
|---|---|
| « Micro refusé » | Cliquer sur l'icône 🔒 / 🎤 de la barre d'adresse et autoriser le micro, puis « Relancer le micro ». |
| Le micro du téléphone ne marche pas | Vérifier que le site est en **HTTPS** (GitHub Pages). Sur iPhone, utiliser Safari. Appuyer sur « 🎤 Activer le micro ». |
| « Partie introuvable » sur le téléphone | Vérifier le code et que l'écran hôte est bien ouvert et affiche « ● En ligne ». |
| « Problème réseau » sur l'hôte | Certains réseaux (entreprise, école) bloquent WebRTC / PeerJS. Cliquer sur « réessayer » ou changer de réseau (4G). Le jeu 100 % local fonctionne sans réseau de jeu. |
| Les mots arrivent par paquets | Normal : la reconnaissance valide les mots après une très courte pause. Le texte en cours s'affiche en gris (💬). |
| Le chrono ralentit | Garder l'onglet de l'écran hôte **visible** (les navigateurs ralentissent les onglets en arrière-plan). Dans OBS, capturer la fenêtre plutôt que de mettre l'onglet en arrière-plan. |

---

## 🗺️ Idées pour la suite

- [ ] Continuer à enrichir les catégories
- [ ] Annoncer les enchères **à la voix** (« 7 ! », « stop ! »)
- [ ] Mode overlay transparent pour OBS (fond chroma / transparent)
- [ ] Historique des manches et statistiques en fin de partie
- [ ] Catégories partagées via un fichier JSON importable / exportable
- [ ] Choix de la langue de reconnaissance (fr-CA, fr-BE, en-US…)
- [ ] Serveur PeerJS perso si le serveur public est trop lent

---

## 📄 Licences

- Code du jeu : à toi 🙂 (ajoute la licence de ton choix, ex. MIT).
- [PeerJS](https://github.com/peers/peerjs) — MIT.
- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) — MIT, Kazuhiko Arase.
  « QR Code » est une marque déposée de DENSO WAVE INCORPORATED.
