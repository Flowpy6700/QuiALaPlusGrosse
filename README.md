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
   - objectif atteint → il gagne **les points de son annonce**, et chaque mot **en plus** vaut **2 points**
     (annonce 10, il en dit 13 → 10 + 3 × 2 = **+16**) ;
   - objectif raté → il perd **1 point par mot manquant** (annonce 50, il en dit 25 → **−25**).
6. **Fin de manche :** la liste des mots s'affiche. Les mots que le dictionnaire n'a pas reconnus peuvent
   être **acceptés par vote** des autres joueurs (majorité de 👍). L'hôte peut aussi trancher (✔️ / ✖️)
   ou retirer un mot validé par erreur.
7. Après le nombre de manches choisi : **classement final** et podium 🏆.

---

## 🚀 Lancer une partie

### 1. Écran principal (l'hôte)
Ouvre `index.html` → **Créer une partie** (ou directement `host.html`).

Dans le salon :
- **Code**, **lien** et **QR code** pour que les joueurs rejoignent depuis leur téléphone. Les boutons **Copier le code** et **Copier le lien** permettent de les partager séparément ;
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
- **Fin du temps** : la phrase commencée avant la fin n'est pas coupée. L'écran affiche « ⏱️ Temps écoulé ! Analyse des derniers mots… »
  pendant 1 à 4 secondes : le micro arrête d'écouter (ce qui est dit **après** la fin ne compte pas), mais tout ce qui a été dit
  **avant** la fin est analysé et compté, puis on passe à la vérification.

### Annonces à la voix 🗣️
- Pendant ton tour d'enchère, dis ton annonce : **« 7 ! »**, « j'en cite douze », « vingt et un », « quatre-vingt-dix », **« plus un »** / « plus deux » (au-dessus de l'annonce actuelle), ou **« stop ! »** / « je passe » / « je m'arrête » / « je me couche ».
- Les **boutons restent toujours là** : on parle ou on clique, au choix.
- **Joueur sur l'écran principal** : le micro du PC écoute pendant son tour. **Joueur sur téléphone** : son micro écoute pendant son tour (sur iPhone, appuyer sur « 🎤 Annoncer à la voix »). Bouton « Plutôt cliquer » pour couper la voix sur son téléphone (mémorisé).
- Une annonce **trop basse** est refusée avec un message (« « 3 », c'est trop bas : il faut au moins 6 »). Le premier joueur ne peut pas dire « stop ».
- Homophones courants acceptés quand on dit juste le nombre (« cette » → 7). « Oui » n'est jamais pris pour « huit ».
- Case **🗣️ Annonces à la voix** dans le salon pour désactiver la fonction pour tout le monde.

### Ambiance sonore 🥁
- **3-2-1** : roulement de tambour qui monte, un coup grave par chiffre, cymbale au « go ».
- **Objectif atteint** : petit « ding-ding » ; **annonce dépassée** : fanfare « record » + bandeau 🔥 « Annonce dépassée ! ».
- **10 dernières secondes** : battement de cœur de plus en plus grave et rapide, note aiguë qui monte d'un demi-ton chaque seconde (double à 5 s, plus forte à 3 s).
- Sons **graves et courts** pour gêner le moins possible le micro. Les téléphones jouent l'ambiance, **sauf celui du joueur qui parle**.
- Case **🥁 Ambiance sonore** dans le salon (mémorisée) : décochée, on garde les bips simples. Le bouton 🔇 coupe tout.

### 4. Les jokers 🃏
Option du salon (**🃏 Jokers**, activée par défaut), **mode Classique uniquement**. Les textes affichés aux joueurs sont volontairement très courts (v29). En début de partie, chaque joueur reçoit **un joker tiré au hasard**, pour toute la partie.
Sur téléphone il reste **secret** ; les joueurs de l'écran principal ont leur joker affiché en clair (choix assumé pour le stream).

- À chaque manche, après le tirage de la catégorie, une **phase « 🃏 Jokers » de 15 s** : chacun active son joker ou le garde pour plus tard. On ne peut l'activer **qu'à ce moment-là**.
- Les jokers 🎯 visent un joueur. **Bouclier** et **Miroir** sont passifs : ils se déclenchent tout seuls quand on te vise.
- **Quand l'effet est montré** : certains sont annoncés tout de suite, d'autres au début du défi, d'autres à la fin. Pour les jokers « au choix », le joueur décide : **🔊 annoncer** (pour mettre la pression) ou **🤫 secret** (surprise à la fin de la manche).
- Le 🃏 à côté d'un nom dans les scores = ce joueur a encore son joker.

| Joker | Effet (texte affiché aux joueurs) | Révélé |
|---|---|---|
| 💥 Mots doubles | Les points de la manche comptent double pour le joueur qui parle (gagnés ou perdus). | au choix |
| ⛔ Bannissement | Choisis un joueur : il ne joue pas cette manche. | tout de suite |
| 🌀 Changement de thème | On change de catégorie. | tout de suite |
| 👉 Ce sera toi | Choisis un joueur : pas d'enchères, il doit citer 30 mots. | tout de suite |
| ⏱️ Chrono raccourci | Le joueur qui parle n'a que la moitié du temps. | au début du défi |
| ⏳ Temps bonus | Le joueur qui parle a deux fois plus de temps. | au début du défi |
| 🔤 Lettre interdite | Une lettre est tirée au hasard : les mots qui commencent par elle ne comptent pas. | au début du défi |
| 🚫 Doublon puni | Chaque mot répété fait perdre 1 point au joueur qui parle. | au choix |
| 🕵️ Voleur | Si un autre joueur gagne des points, tu lui en prends la moitié. | au choix |
| 🧊 Gel | Choisis un joueur : son score ne bouge pas cette manche. | à la fin |
| 🩹 Assurance | Si tu rates ton défi, tu ne perds que la moitié. | au choix |
| 🎲 Double ou rien | Si c'est toi qui parles : réussi = points × 2, raté = perte × 2. | au choix |
| 💰 Pari contre | Tu paries que le joueur qui parle va rater. S'il rate, tu gagnes ce qu'il perd. | au choix |
| 🎯 Catégorie au choix | Tu choisis la catégorie parmi 3. | tout de suite |
| 🔀 Échange | Choisis un joueur : vous échangez vos scores. (parties de 10 manches et plus) | tout de suite |
| 🃏 Vol de joker | Choisis un joueur : tu lui prends son joker. | tout de suite |
| 🛡️ Bouclier | Rien à faire : il bloque le premier joker lancé contre toi. | quand il se déclenche |
| 🪞 Miroir | Rien à faire : le premier joker lancé contre toi revient à celui qui l'a lancé. | quand il se déclenche |

**Règles de résolution** (dans l'ordre d'activation) : Bouclier/Miroir d'abord ; un seul « Ce sera toi », un seul changement de catégorie par manche (Catégorie au choix l'emporte sur Changement de thème ; les jokers en trop sont rendus à leur propriétaire) ; un joueur désigné par « Ce sera toi » ne peut pas être banni ; si tout le monde est banni, personne ne l'est. Calcul des points : doubles → double ou rien → assurance → doublons → voleur(s) → paris → gel.

### 5. Les modes de jeu 🎮
Le mode se choisit dans le salon, **en haut du bloc des joueurs et du QR code** (gros boutons **🎮 Mode de jeu**), ou directement depuis l'accueil en cliquant sur un mode (lien `host.html?mode=duo`, `race`, `coop` ou `classic`).

| Mode | Déroulement | Points |
|---|---|---|
| 🍆 **Classique** | enchères, le dernier joueur relève le défi (avec jokers) | annonce + 2 par mot en plus ; raté = −1 par mot manquant |
| ⚔️ **Duo — enchères** | 2 équipes (🔴 / 🔵) surenchérissent à tour de rôle ; n'importe quel membre de l'équipe peut annoncer ou dire stop ; l'équipe gagnante cite les mots **à deux**, sur une liste commune | même barème, pour toute l'équipe |
| 🏁 **Duo — en même temps** | pas d'enchères : les 2 équipes parlent **en même temps** sur **la même catégorie**, chacune sa liste (un même mot peut compter pour les deux) ; chaque équipe vote sur les mots non reconnus de l'autre | 1 mot validé = 1 point ; l'équipe qui a le plus de points à la fin gagne |
| 🤝 **Coop** | **3 joueurs maximum** (un 4e téléphone est refusé), tous parlent en même temps sur une liste commune ; l'hôte valide les mots non reconnus (✔️ / ✖️) | 1 mot = 1 point pour l'équipe ; **record par catégorie** gardé sur l'écran principal |
| 🎯 **Solo** | **1 joueur**, sans enchères : il cite un maximum de mots dans la catégorie avant la fin du chrono ; l'hôte valide les mots non reconnus | 1 mot = 1 point ; **record solo par catégorie** (sur ce PC et en ligne, page Records) |
| 📅 **Défi du jour** | page à part (`daily.html`), en solo, voir plus bas | nombre de mots cités |

- **Nombre de joueurs** : Coop **3 max**, Duo (les deux variantes) **4 max** (2 contre 2), Classique sans limite. Un mode qui a trop de joueurs est **grisé** dans le salon, et un téléphone de trop reçoit « La partie est complète » (`MODE_MAX` dans `js/host.js`).
- **Équipes** : à l'arrivée, chaque joueur va dans l'équipe la moins nombreuse ; l'hôte clique sur 🔴 / 🔵 à côté d'un nom (salon) pour le changer d'équipe. Il faut au moins un joueur par équipe (2 contre 2 conseillé).
- **Duo — en même temps** : les joueurs **de l'écran principal** doivent être **dans la même équipe** (un seul micro, qui ne peut pas savoir qui parle). Les autres parlent dans leur téléphone.
- Les jokers ne sont disponibles qu'en Classique.

### 6. Défi du jour 📅
Depuis l'accueil : **📅 Défi du jour** (`daily.html`).
1. Le joueur met son pseudo et clique : la **catégorie du jour** apparaît, puis **3, 2, 1**, et il a **60 s** pour citer un max de mots au micro.
2. À la fin : son score et **sa place dans le classement du jour**.
3. **Une seule partie par jour** et par navigateur (mémorisée sur l'appareil ; quitter la page en pleine partie garde le score atteint). La catégorie change **à minuit (heure de Paris)**.

- La catégorie du jour est **calculée à partir de la date**, pareil pour tout le monde, sans serveur (pas de catégories 🔞 ni de prénoms ; pas de répétition sur ~45 jours).
- Limite : sans serveur de comptes, « une partie par jour » se vérifie **par navigateur**. Changer de navigateur ou effacer ses données permet de rejouer ; impossible de bloquer par adresse IP depuis GitHub Pages.

#### Activer le classement en ligne (Supabase, gratuit)
> ✅ **Activé depuis la v38** : projet Supabase `qalpg` (région Europe). Pour effacer un score : Supabase › Table Editor › `daily_scores`.
> 🤝 Les **records Coop** utilisent la même base (table `coop_records` : catégorie, nombre de mots, pseudos). Pour effacer un faux record : Table Editor › `coop_records`.

GitHub Pages ne sert que des fichiers : pour un classement commun, les scores vont dans une petite base **Supabase**. Sans elle, le défi marche avec un classement limité à l'appareil.
1. Créer un compte et un projet sur [supabase.com](https://supabase.com) (offre gratuite).
2. **SQL Editor** › coller et exécuter :
   ```sql
   create table daily_scores (
     id bigint generated always as identity primary key,
     day date not null,
     pseudo text not null check (char_length(pseudo) between 1 and 20),
     score int not null check (score between 0 and 500),
     category text not null,
     device text not null,
     created_at timestamptz not null default now(),
     unique (day, device)              -- un score par appareil et par jour
   );
   alter table daily_scores enable row level security;
   create policy "lire les scores" on daily_scores for select using (true);
   create policy "ajouter le score du jour" on daily_scores for insert
     with check (day = (now() at time zone 'Europe/Paris')::date);
   ```
3. **Project Settings › API** : copier l'**URL du projet** et la clé **anon public** dans `js/daily-config.js` (`supabaseUrl`, `supabaseKey`), puis mettre en ligne. Cette clé est faite pour être publique ; la base n'accepte que l'ajout d'un score du jour et la lecture.
4. Limite : un joueur malin peut envoyer un faux score à la main (il n'y a pas de serveur pour vérifier). Pour un jeu entre amis / viewers, c'est suffisant ; on peut supprimer une ligne depuis le tableau Supabase.

---

### 7. Playtest 🧪

La page **playtest.html** (lien à partager aux testeurs, elle n'est pas affichée sur l'accueil) organise 5 semaines de test :
toutes les catégories en lignes, les 5 phases en colonnes. Chaque testeur choisit son pseudo et une catégorie encore grise, joue une partie,
puis remplit le formulaire : notes de 1 à 5 (détection des mots, fluidité, liste de réponses), fun, difficulté, mots pas détectés,
mots validés à tort, bugs, commentaire, et un verdict 🟢 Parfait / 🟠 Moyen / 🔴 Critique. La case prend la couleur du pire verdict.
Si un testeur renvoie un retour pour la même case, seul son dernier compte. En haut de la page, chacun choisit son pseudo (« 👤 Je suis ») ; un clic sur une case grise la lui réserve (📌), un nouveau clic permet de donner son retour ou de **libérer** la case. **Une case = une seule personne** (réservée ou déjà testée, personne d'autre ne peut la prendre), et **chaque testeur ne teste une catégorie qu'une seule fois**, toutes phases confondues : s'il a fait Jeux Rockstar Games en phase 1, il ne peut plus la prendre en phase 2 à 5 (ni par la case, ni par le formulaire). Le bloc **🏆 Classement des testeurs** liste tout le monde, classé par nombre de catégories testées (toutes phases confondues), avec les cases réservées en attente (📌). Le bouton **📊 Synthèse** liste les catégories 🟠/🔴 d'une phase
et copie tous les détails d'un clic.

Réglages (pseudos des testeurs, dates des phases) : `js/playtest-config.js`. Table Supabase à créer une fois (SQL Editor) :

```sql
create table playtest_feedback (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  phase smallint not null check (phase between 1 and 5),
  category_id text not null check (char_length(category_id) <= 80),
  category_name text check (char_length(category_name) <= 120),
  pseudo text not null check (char_length(pseudo) between 1 and 40),
  verdict text not null check (verdict in ('vert', 'orange', 'rouge')),
  detection smallint check (detection between 1 and 5),
  fluidite smallint check (fluidite between 1 and 5),
  liste smallint check (liste between 1 and 5),
  fun text check (fun in ('genial', 'sympa', 'bof', 'revoir')),
  difficulty text check (difficulty in ('facile', 'equilibree', 'dure')),
  mode text check (char_length(mode) <= 20),
  device text check (char_length(device) <= 20),
  players smallint check (players between 1 and 20),
  score smallint check (score between 0 and 999),
  missed_words text check (char_length(missed_words) <= 2000),
  wrong_words text check (char_length(wrong_words) <= 2000),
  bugs text check (char_length(bugs) <= 2000),
  comment text check (char_length(comment) <= 3000),
  app_version text check (char_length(app_version) <= 10)
);
alter table playtest_feedback enable row level security;
create policy "lire les retours" on playtest_feedback for select using (true);
create policy "ajouter un retour" on playtest_feedback for insert with check (true);
grant select, insert on playtest_feedback to anon;

create table playtest_claims (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  phase smallint not null check (phase between 1 and 5),
  category_id text not null check (char_length(category_id) <= 80),
  pseudo text not null check (char_length(pseudo) between 1 and 40),
  unique (phase, category_id)
);
alter table playtest_claims enable row level security;
create policy "lire les réservations" on playtest_claims for select using (true);
create policy "réserver une case" on playtest_claims for insert with check (true);
create policy "libérer une case" on playtest_claims for delete using (true);
grant select, insert, delete on playtest_claims to anon;

-- Captures d'écran du playtest (bucket public, images de 3 Mo max, dépôt seulement)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('playtest', 'playtest', true, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
create policy "playtest : deposer une capture" on storage.objects
  for insert to anon with check (bucket_id = 'playtest');
```

**Messages Discord du playtest.** Un robot, **Robergine** 🤖🍆, poste dans le salon des testeurs (fichiers `.github/workflows/playtest-discord.yml` et `scripts/discord-playtest.js`) :
- chaque matin à 10 h (heure de Paris), pendant les phases : jour X sur 7, catégories testées 🟢🟠🔴, réservées, libres, et le top 3 ;
- le lundi, le début de la nouvelle phase avec le bilan de la précédente ; le 1er février, le bilan final ;
- à la main (GitHub → Actions → « Playtest Discord » → Run workflow) : `test` (message sans notification), `accueil` (consignes, à lancer une fois) ou `quotidien`.

Secrets du dépôt (Settings → Secrets and variables → Actions) : `DISCORD_WEBHOOK` (l'adresse du webhook du salon, à ne jamais mettre dans le code) et, au choix, `DISCORD_ROLE_ID` (l'identifiant du rôle Playtester ; sans lui, le robot mentionne @everyone). Pour que la mention du rôle sonne, le rôle doit avoir l'option « Permettre à tout le monde de mentionner ce rôle ».

### 8. Records 🏆

La page **records.html** (bouton « 🏆 Records » sur l'accueil) montre les meilleurs scores de chaque catégorie dans **tous les modes** :
🍆 Classique, ⚔️ Duo — enchères, 🏁 Duo — en même temps, 🤝 Coop et 📅 Défi du jour, avec le nombre de mots, la durée en secondes,
les pseudos et la date. Filtres : mode, pack, durée, recherche (catégorie ou pseudo), « meilleurs scores » ou « tous les scores ».
Chaque manche terminée envoie son score (catégories intégrées seulement) dans la table `game_records` :

```sql
create table game_records (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  mode text not null check (mode in ('classique', 'duo', 'race', 'coop', 'solo')),
  category text not null check (char_length(category) <= 80),
  count smallint not null check (count between 1 and 500),
  duration smallint not null check (duration between 5 and 600),
  names text not null check (char_length(names) between 1 and 120),
  players smallint check (players between 1 and 20),
  team text check (char_length(team) <= 40),
  device text check (char_length(device) <= 60)
);
alter table game_records enable row level security;
create policy "lire les scores des manches" on game_records for select using (true);
create policy "ajouter le score d'une manche" on game_records for insert with check (true);
grant select, insert on game_records to anon;
```

Si la table a été créée avant le mode Solo (v63), autorise la valeur `solo` :

```sql
alter table game_records drop constraint game_records_mode_check;
alter table game_records add constraint game_records_mode_check check (mode in ('classique', 'duo', 'race', 'coop', 'solo'));
```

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

109 catégories sont fournies, rangées en **packs** (nombre de réponses acceptées, variantes non comptées).

### 📦 Packs
Dans le salon, les catégories sont regroupées par thème. Chaque pack a une case pour **tout cocher / tout décocher**,
un compteur (« 3/5 ») et une flèche pour l'ouvrir et (dé)cocher une catégorie précise. La sélection est **mémorisée**
d'une partie à l'autre. Une partie ne tire que parmi les catégories cochées.

| Pack | Catégories |
|---|---|
| 🎮 Jeux vidéo | Jeux vidéo (tous), Ubisoft, Rockstar, Call of Duty, Jeux Nintendo, Pokémon, Protagonistes de jeux vidéo, Champions de LoL, Agents de Valorant, Consoles |
| 🎬 Films & séries | Marvel, DC, Pixar, Disney, Films d'animation, Séries d'animation, Dessins animés de notre enfance, Netflix, Séries TV, Star Wars, Films d'horreur, Comédies françaises, Chaînes de télé |
| 🎌 Animés | Animés, Mangas, Personnages de One Piece, de Naruto, de Dragon Ball |
| 🦸 Personnages | Super-héros, Méchants, Harry Potter, Simpson, Personnages Disney, Contes & légendes, Personnages de BD franco-belge, Super-pouvoirs, Game of Thrones |
| 🎵 Musique | 4 catégories de chanteurs/chanteuses, Genres musicaux, Rappeurs français, Rappeurs US, Groupes et duos de musique, Danses |
| 📱 Internet & créateurs | Streamers, Streameuses, Réseaux sociaux & applis, Mèmes cultes d’Internet |
| 🍔 Manger & boire | Fruits, Viennoiseries, Fast-foods, Sodas, Marques d'eau, Légumes, Épices & herbes, Sauces, Pâtisseries, Spécialités françaises |
| 🌍 Géographie | Pays du monde, Capitales du monde, Villes de France, Régions, Départements |
| 🧠 Culture générale | Personnages historiques, Animaux, Matières scolaires, Maladies, Métiers, Planètes & astres, Instruments de musique, Races de chiens, Langues du monde, Dieux & créatures mythologiques, Philosophes, Peintres, Présidents français, Théories du complot, Dinosaures, Fleurs & plantes, Oiseaux, Inventions du 20e siècle |
| ⚽ Sport | Sports, Footballeurs, Clubs de foot, Marques de sport, Pilotes de Formule 1 |
| 🛍️ Marques | Marques de vêtements, Marques de jouets, Marques High-Tech, Enseignes de magasins, Marques de chaussures, Maquillage |
| 🎲 Divers | Couleurs, Voitures, Vêtements, Fêtes, Moyens de transport, Mots anglais utilisés en français, Prénoms masculins/féminins, Objets qui vibrent, Objets qu’on achète par deux, Objets qu’on perd tout le temps, Jeux de société, Choses qui fondent, Choses qui collent, Choses qu’on trouve dans une trousse |
| 🔞 Adulte | Alcools, Actrices X, Insultes, Sites pornographiques, Catégories pornographiques, Positions sexuelles, Sextoys, Synonymes de caca / pénis / vulve, Bières, Cocktails — **décoché par défaut**, « Tout cocher » ne le coche pas : il faut le cocher volontairement, Cigarettes, Cannabis, Drogues |
| ⭐ Mes catégories | tes catégories perso créées depuis l'écran |

Les packs sont définis dans `js/packs.js` (une catégorie sans pack atterrit dans 🎲 Divers).

### Liste des catégories

| Catégorie | Réponses | Remarques |
|---|---|---|
| 🎨 Couleurs | 136 | « bleu » et « bleu marine » sont deux réponses différentes |
| 📳 Objets qui vibrent | 156 | Objets qui vibrent en fonctionnement : appareils, outils, véhicules, instruments, et sextoys (vibro, œuf vibrant, satisfyer…). « Smartphone » et « téléphone portable » comptent pour une seule réponse. |
| 🧤 Objets qu’on achète par deux | 124 | Objets couramment vendus par paire, dont les objets assortis ou utilisés ensemble. |
| 🔑 Objets qu’on perd tout le temps | 158 | Objets courants qu’on égare ou qu’on oublie, à la maison ou en déplacement. |
| 💬 Personnages de BD franco-belge | 323 | Personnages et animaux nommés, de Tintin et Astérix aux séries plus récentes. |
| 🎸 Groupes et duos de musique | 484 | Duos, groupes, collectifs et formations, francophones et internationaux. |
| 🐸 Mèmes cultes d’Internet | 187 | Les appellations anglaises et françaises d’un même mème comptent une seule fois. |
| 🏎️ Pilotes de Formule 1 | 258 | Pilotes ayant pris le départ d’un Grand Prix du championnat du monde, toutes époques. |
| 🛒 Enseignes de magasins | 401 | Enseignes avec des magasins physiques, en France ou à l’international. |
| 🎲 Jeux de société | 383 | Jeux de plateau, jeux de cartes, jeux d’ambiance et classiques traditionnels. |
| 🍸 Cocktails | 264 | Classiques du bar, cocktails contemporains et variantes nommées. |
| 💃 Danses | 401 | Danses de salon, urbaines, scéniques et traditionnelles, ainsi que des mouvements et chorégraphies populaires (slow, tecktonik, twerk, griddy…) et bal folk. |
| ⚡ Super-pouvoirs | 160 | Capacités surnaturelles ou de science-fiction et leurs formulations synonymes. |
| 🫠 Choses qui fondent | 147 | Aliments, glace et matériaux qui fondent sous l’effet de la chaleur. |
| 🩹 Choses qui collent | 125 | Adhésifs, objets autocollants et matières naturellement collantes. |
| ✏️ Choses qu’on trouve dans une trousse | 178 | Trousses scolaires, de maquillage, de toilette, de secours ou de couture. |
| 💧 Marques d'eau | 85 | eaux plates **et** pétillantes |
| 🥤 Sodas | 89 | marques + types (limonade, tonic…). Zero / Light / Max = même marque. Pas d'Oasis/Ice Tea (non gazeux) ni Red Bull/Monster |
| 🥐 Viennoiseries | 72 | pain au chocolat = chocolatine (compté une fois) |
| 🚗 Marques de voiture | 122 | |
| 👩‍🎤 Chanteuses internationales | 442 | pop, R&B, rap, country, rock, latino, Italie, monde arabe, Inde, K-pop, opéra… |
| 👨‍🎤 Chanteurs internationaux | 677 | pop, rock, soul, country, latino, reggae, rap, afro, K-pop, Italie, monde arabe, Inde… (solo, pas les groupes) |
| 🎙️ Chanteurs francophones | 328 | France, Belgique, Suisse, Québec, Afrique |
| 🎤 Chanteuses francophones | 219 | |
| 🕷️ Films Marvel | 79 | MCU + X-Men, Spider-Man Sony, Venom, Blade, 4 Fantastiques… |
| 🦇 Films DC Comics | 48 | |
| 🦸 Super-héros & super-héroïnes | 192 | Marvel, DC et autres ; anti-héros acceptés (Deadpool, Venom…) |
| 💡 Films Pixar | 31 | |
| 🏰 Films Disney (hors Pixar) | 116 | animation + suites + prises de vues réelles ; un remake = même titre = 1 seule réponse |
| ⚡ Personnages d'Harry Potter | 160 | noms français et anglais (Rogue = Snape) ; Animaux fantastiques inclus |
| 🎮 Jeux vidéo Ubisoft | 108 | chaque épisode compte (Far Cry 3 ≠ Far Cry 4) |
| 🌟 Jeux Rockstar Games | 43 | GTA 5 = GTA V = GTA cinq |
| 🪖 Jeux Call of Duty | 37 | « Call of Duty » devant le titre facultatif ; MW2 (2009) et MWII (2022) = même titre |
| 📺 Séries Netflix | 173 | séries originales + séries vendues comme « Netflix » en France |
| 🍔 Fast-foods | 191 | burgers, poulet, pizza, tacos, sandwichs, sushis, cafés à emporter ; chaînes françaises et du monde entier |
| 🍷 Alcools | 258 | types, grandes marques et grandes appellations de vin ; **pas** les cocktails |
| 🎧 Genres musicaux | 384 | genres et sous-genres du monde entier |
| 🎥 Streamers & youtubeurs | 358 | **hommes uniquement** ; pseudo ou vrai nom ; francophones (tous les participants du ZEvent connus) et internationaux ; les membres d'un duo comptent, pas le nom du duo |
| 🎙️ Streameuses & youtubeuses | 183 | **femmes uniquement** (Horty, Maghla, Ultia…) ; Twitch et YouTube, participantes du ZEvent, francophones et internationales, VTubeuses incluses ; pseudo ou vrai nom |
| 💋 Actrices X | 225 | pack 🔞 ; noms de scène connus, France et international |
| 🤬 Insultes | 167 | pack 🔞 ; insultes courantes + insultes « à l'ancienne » (Haddock : bachi-bouzouk, moule à gaufres…). Masculin/féminin = 1 réponse. « espèce de », « sale », « gros »… ignorés. **Pas** d'insultes visant une origine, une religion, une orientation ou un handicap |
| 🔞 Sites pornographiques | 127 | pack 🔞 ; sites gratuits, payants, studios, plateformes de créateurs et de cams |
| 🔞 Catégories pornographiques | 146 | pack 🔞 ; mots français **ou** anglais = 1 réponse (fellation = blowjob). **Exclu** : tout ce qui évoque des mineurs, l'inceste, l'absence de consentement (caméra cachée, fuites, faux de célébrités) |
| 🔪 Films d'horreur | 331 | titres français ou anglais ; **chaque suite compte** : toutes les suites des grandes sagas (Saw 1 à 10, Scream 1 à 7, Halloween, Vendredi 13, Freddy, Chucky, Destination finale, Conjuring, Insidious, Paranormal Activity, American Nightmare, Resident Evil…) |
| 😂 Comédies françaises | 211 | **chaque suite compte** (Les Tuche 1 à 4, Taxi 1 à 5, Astérix, Ducobu 1 à 5, OSS 117 1 à 3, Qu'est-ce qu'on a fait au Bon Dieu 1 à 3…) |
| 📡 Chaînes de télé | 190 | françaises, belges, suisses, maghrébines et étrangères, actuelles et disparues (La Cinq, NT1) |
| 🤔 Philosophes | 215 | de l'Antiquité à aujourd'hui, nom seul accepté (Sartre = Jean-Paul Sartre) |
| 🎨 Peintres | 227 | des primitifs flamands au street art (Banksy, Invader) |
| 🇫🇷 Présidents français | 26 | présidents de la République (IIe à Ve) + Alain Poher (intérim) ; « Sarko », « VGE » acceptés. Petite catégorie : les enchères montent vite |
| 🛸 Théories du complot | 137 | noms courts acceptés (« terre plate », « reptiliens », « zone 51 ») ; les théories à caractère antisémite ou haineux ne sont **pas** dans la liste |
| 🥫 Sauces | 238 | « sauce » facultatif pour toutes (« samouraï », « big mac », « hannibal ») ; kebab & tacos, fast-foods, cuisine française et du monde, sauces sucrées |
| 🔞 Sextoys | 78 | pack 🔞 ; noms génériques et grandes marques |
| 💩 Synonymes de caca | 41 | pack 🔞 ; argot et termes savants (étron, fiente, colombin…) |
| 🍆 Synonymes de pénis | 52 | pack 🔞 ; argot (zgeg, chibre, popaul…) |
| 🌸 Synonymes de vulve | 38 | pack 🔞 ; argot (foufoune, schneck, craquette…) |
| 🍺 Bières | 240 | pack 🔞 ; marques **et** styles (IPA, blanche, stout…) |
| 🔥 Positions sexuelles | 113 | pack 🔞 ; nom français **ou** anglais = 1 réponse (levrette = doggy style, andromaque = cowgirl) |
| 🍓 Fruits | 136 | fruits à coque et tomate/rhubarbe inclus ; quelques variétés connues (Granny, Golden, Pink Lady…) |
| 🏙️ Villes de France | 367 | métropole, Corse et outre-mer ; « ville de » ignoré |
| 🗺️ Pays du monde | 197 | 193 pays de l'ONU + Vatican, Palestine, Kosovo, Taïwan ; Angleterre/Écosse/Pays de Galles = Royaume-Uni (1 réponse) |
| 🏛️ Capitales du monde | 196 | noms français (Pékin = Beijing) ; Bolivie : Sucre **et** La Paz comptent |
| 📜 Personnages historiques | 254 | de l'Antiquité au XXᵉ siècle, plus quelques icônes (Elvis, Coco Chanel) ; Louis XIV = Louis 14 = Louis quatorze |
| 🎌 Animés | 376 | séries et films japonais (Ghibli inclus) ; titre français, japonais ou anglais |
| 📚 Mangas | 435 | mangas (y compris ceux sans animé : Vagabond, Berserk, 20th Century Boys…) et grands manhwas (Solo Leveling, Tower of God) ; titre français, japonais ou anglais |
| 🕹️ Jeux vidéo | 1 452 | tous éditeurs et toutes époques ; **chaque épisode compte** (GTA 3, Vice City, San Andreas, GTA 4, 5, 6…), comme pour les films |
| 🏴‍☠️ Personnages de One Piece | 235 | noms courts acceptés (Luffy = Monkey D. Luffy) ; Baggy = Buggy |
| 🍥 Personnages de Naruto | 175 | Naruto, Shippuden et Boruto ; bijū inclus |
| 🐉 Personnages de Dragon Ball | 139 | toute la saga (DB, Z, GT, Super, films) ; Sangoku = Goku = Kakarot |
| 🐾 Animaux | 327 | mammifères, oiseaux, poissons, reptiles, insectes… ; mâle/femelle/petit comptent à part (vache, taureau, veau) |
| 📚 Matières scolaires | 109 | collège, lycée (spécialités), études sup., langues |
| 😈 Méchants | 357 | films, séries, dessins animés, jeux vidéo, mangas, contes |
| 🎉 Fêtes | 113 | fêtes de calendrier, religieuses (toutes religions), familiales (anniversaire, mariage…) et soirées |
| 👕 Vêtements | 190 | chaussures et couvre-chefs inclus ; pas les bijoux ni les sacs |
| 🦠 Maladies | 172 | infections, maladies chroniques, maladies mentales reconnues ; pas les blessures (entorse) |
| 🎞️ Films d'animation | 275 | toutes origines (Disney, Pixar, DreamWorks, Ghibli, français…) ; chaque suite compte |
| 🕹️ Protagonistes de jeux vidéo | 227 | personnages jouables principaux (Mario, Kratos, Lara Croft…) |
| ⚡ Pokémon | 1 025 | liste officielle (PokéAPI) : nom français **ou** anglais (Dracaufeu = Charizard), toutes générations |
| 🍄 Jeux Nintendo | 239 | jeux édités par Nintendo (Mario, Zelda, Pokémon, Kirby…) ; « Zelda Breath of the Wild » = 1 jeu ; chaque épisode compte |
| ⚔️ Champions de League of Legends | 171 | |
| 🎯 Agents de Valorant | 27 | petite catégorie : les enchères montent vite au maximum |
| 🕹️ Consoles de jeux | 112 | PS5 = PlayStation 5 ; les modèles (Slim, Pro, Lite, XL) comptent à part |
| 📺 Séries d'animation | 488 | séries TV de dessins animés, enfants **et** adultes (Simpson, South Park, Arcane…) ; **pas les films** |
| 🧸 Dessins animés de notre enfance | 783 | **séries TV uniquement (format épisodes), pas les films** : Kung Fu Panda ou Shrek vont dans Films d'animation. Séries diffusées en France (Club Dorothée, TF1/TFou, France 3/France 5/Okoo, Gulli, Canal J, Nickelodeon, Disney Channel, Cartoon Network, Fox Kids, M6 Kid…) |
| 🍩 Personnages des Simpson | 151 | noms français (Tahiti Bob, Edna Krapabelle) et anglais |
| 👷 Métiers | 401 | masculin/féminin = 1 réponse ; spécialités médicales comptent à part |
| 🪐 Planètes & astres | 96 | « Planètes » seules ne font que 8 réponses : planètes naines, lunes, astéroïdes, comètes, étoiles connues et constellations ajoutées |
| 🎸 Instruments de musique | 149 | les variantes (guitare électrique, saxophone ténor) comptent à part |
| 📲 Réseaux sociaux & applis | 134 | réseaux actuels et anciens (MSN, Skyblog), messageries, applis de rencontre, plateformes vidéo |
| 🏅 Sports | 214 | disciplines (saut en hauteur, ski de fond…) comptent à part |
| 🥕 Légumes | 143 | champignons, légumes secs et variétés connues (ratte, charlotte) acceptés |
| 🌿 Épices & herbes | 137 | épices, herbes aromatiques, mélanges (ras el hanout, herbes de Provence) |
| 🇫🇷 Régions françaises | 78 | régions actuelles, anciennes régions (avant 2016), provinces historiques et outre-mer ; « PACA » accepté |
| 🗺️ Départements français | 101 | par le **nom** ; « 93 » / « neuf trois » accepté pour la Seine-Saint-Denis |
| 🐕 Races de chiens | 205 | « berger belge malinois » = « malinois » |
| 🗣️ Langues du monde | 184 | langues vivantes, anciennes, régionales et inventées (klingon, elfique) |
| ⚡ Dieux & créatures mythologiques | 319 | grecs, romains, nordiques, égyptiens, hindous, japonais…, héros et créatures |
| ⚽ Footballeurs | 382 | nom seul ou nom complet = 1 réponse ; joueurs et joueuses, actuels et légendes |
| 🏟️ Clubs de foot | 253 | « PSG », « OM », « Barça » acceptés |
| 👟 Marques de sport | 183 | dont marques Decathlon (Kipsta, Kalenji…) |
| 🛍️ Marques de vêtements | 254 | prêt-à-porter, streetwear, luxe, enfants |
| 🧸 Marques de jouets | 152 | fabricants **et** gammes célèbres (Barbie, Hot Wheels, Nerf) |
| 💻 Marques High-Tech | 212 | informatique, téléphones, audio, photo, composants, électroménager connecté |
| 📺 Séries TV | 355 | toutes plateformes, séries françaises et étrangères, anciennes et récentes |
| 🌌 Star Wars : films & personnages | 255 | films (titre ou « épisode 4 ») et personnages ; **pas** les lieux ni les vaisseaux |
| 🏰 Personnages Disney | 1080 | classiques, Pixar, séries Disney (Gravity Falls, Kim Possible…), Disney Channel, films live ; **pas** Marvel ni Star Wars |
| 🎤 Rappeurs français | 216 | rappeurs, rappeuses et groupes (PNL, IAM, 113) |
| 🇺🇸 Rappeurs US | 512 | rappeurs, rappeuses et groupes (Migos, Wu-Tang Clan, N.W.A) : East Coast, West Coast, Sud, Chicago, nouvelle génération |
| 🚗 Moyens de transport | 194 | terre, air, mer, animaux de monte, engins (pelleteuse, dameuse) |
| 📖 Personnages de contes & légendes | 237 | Perrault, Grimm, Andersen, fables, légendes arthuriennes, contes du monde |
| 🇬🇧 Mots anglais utilisés en français | 462 | mots courants (week-end, parking, selfie…) |
| 👦 Prénoms masculins | ≈2 760 | fichier à part `js/categories-prenoms.js` ; **chaque orthographe = 1 point**, toutes débloquées d'un coup (voir plus bas) |
| 👧 Prénoms féminins | ≈2 755 | prénoms mixtes (Camille, Charlie…) dans les deux |
| 🦖 Dinosaures & préhistoire | 107 | dinosaures, reptiles marins et volants, mammouth, smilodon… |
| 🌸 Fleurs & plantes | 222 | fleurs, plantes d'intérieur, arbres, aromatiques |
| 💄 Maquillage : produits & marques | 135 | produits, accessoires et marques de maquillage |
| 🐉 Personnages de Game of Thrones | 168 | série + House of the Dragon, dragons et loups compris |
| 👟 Marques de chaussures | 144 | sport, luxe, ville ; quelques modèles cultes (Air Max, Stan Smith) |
| 💡 Inventions du 20e siècle | 155 | objets et découvertes de 1901 à 2000 |
| 🍰 Pâtisseries & gâteaux | 153 | pâtisseries françaises et du monde (hors viennoiseries) |
| 🥖 Spécialités gastronomiques françaises | 201 | plats régionaux, fromages, desserts et boissons |
| 🐦 Oiseaux | 206 | oiseaux de France et du monde |
| 🚬 Marques de cigarettes & tabac | 86 | pack 🔞 Adulte |
| 🌿 Variétés de cannabis | 108 | pack 🔞 Adulte |
| 💊 Drogues | 92 | substances et noms d'argot ; pack 🔞 Adulte |
| 👨‍👩‍👧 Membres de la famille | 130 | père, mère, cousin, belle-sœur, parrain… et l'argot (daron, frérot) ; pack 🧠 Culture générale |
| 🍦 Parfums de glace | 178 | pack 🍔 Manger & boire |
| 🧛 Monstres & créatures | 224 | pack 🦸 Personnages |
| 🦸‍♂️ Personnages Marvel | 232 | pack 🦸 Personnages |
| 🦇 Personnages DC Comics | 185 | pack 🦸 Personnages |
| 🏙️ Villes du monde | 466 | pack 🌍 Géographie |
| 📏 Unités de mesure | 183 | pack 🧠 Culture générale |
| 🐍 Choses longues | 232 | pack 🎲 Divers |
| 🫠 Choses molles | 192 | pack 🎲 Divers |
| 🌵 Choses qui piquent | 198 | pack 🎲 Divers |
| 🧳 Choses qu'on emmène en vacances | 222 | pack 🎲 Divers |
| 🏫 Choses qu'on trouve à l'école | 202 | pack 🎲 Divers |
| 🛒 Rayons & produits de supermarché | 185 | pack 🍔 Manger & boire |
| 😴 Choses qu'on fait au lit | 136 | pack 🎲 Divers |
| 🎉 Jeux d'enfance & de cour de récré | 154 | pack 🎲 Divers |
| 🍑 Synonymes de fesses | 67 | pack 🔞 Adulte |
| 🥜 Synonymes de testicules | 56 | pack 🔞 Adulte |
| 🔥 Endroits insolites pour faire l'amour | 149 | pack 🔞 Adulte |
| 🏟️ Villes des Jeux olympiques | 47 | pack 🌍 Géographie |
| 🚙 Types de voitures | 69 | pack 🎲 Divers |
| 🪖 Guerres & batailles | 113 | pack 🧠 Culture générale |
| 💎 Piercings | 66 | pack 🎲 Divers |
| 🐂 Red Bull & boissons énergisantes | 82 | pack 🍔 Manger & boire |
| 🚸 Panneaux de signalisation | 108 | pack 🎲 Divers |
| 💞 Shōjo (mangas & animés) | 83 | pack 🎌 Animés |
| 💇 Coupes de cheveux & coiffures | 160 | pack 🎲 Divers |
| 💰 Monnaies du monde | 122 | pack 🧠 Culture générale |
| 🗽 États des États-Unis | 55 | pack 🌍 Géographie |
| 🍿 Genres de films | 109 | pack 🎬 Films & séries |
| ☕ Cafés | 89 | pack 🍔 Manger & boire |
| 🌹 Parfums | 133 | pack 🛍️ Marques |
| 🥣 Céréales du petit-déjeuner | 77 | pack 🍔 Manger & boire |
| 👜 Marques de luxe | 140 | pack 🛍️ Marques |
| 🏋️ Exercices de musculation & sport | 123 | pack ⚽ Sport |
| 🚇 Stations de métro parisien | 275 | pack 🌍 Géographie |
| 🔫 Armes à feu | 116 | pack 🎲 Divers |
| 👹 Démons & entités démoniaques | 116 | pack 🧠 Culture générale |
| 🔌 Appareils électroniques | 145 | pack 🎲 Divers |
| 😂 Humoristes | 144 | pack 🎬 Films & séries |
| 🎢 Attractions Disney | 98 | pack 🎬 Films & séries |
| 📱 Marques & modèles de téléphones | 101 | pack 🛍️ Marques |
| 🧀 Fromages | 182 | pack 🍔 Manger & boire |
| 🍬 Bonbons & confiseries | 152 | pack 🍔 Manger & boire |
| 🍫 Marques de chocolat & de biscuits | 142 | pack 🍔 Manger & boire |
| 🍷 Vins & appellations | 240 | pack 🔞 Adulte |
| 🍝 Pâtes & plats italiens | 145 | pack 🍔 Manger & boire |
| 🌍 Plats du monde | 217 | pack 🍔 Manger & boire |
| 🎬 Acteurs & actrices français | 188 | pack 🎬 Films & séries |
| 🌟 Acteurs & actrices d'Hollywood | 238 | pack 🎬 Films & séries |
| 📺 Émissions de télé réalité | 87 | pack 🎬 Films & séries |
| 🌴 Candidats de télé réalité | 124 | pack 🎬 Films & séries |
| 💍 Seigneur des Anneaux & Hobbit : personnages et lieux | 122 | pack 🦸 Personnages |
| 🕵️ Films & personnages de James Bond | 92 | pack 🎬 Films & séries |
| ⚔️ Personnages de Kaamelott | 51 | pack 🦸 Personnages |
| 🎤 Tubes des années 2000 & 2010 | 180 | pack 🎵 Musique |
| 🎸 Groupes de rock | 247 | pack 🎵 Musique |
| 🌐 Sites internet & applis du quotidien | 305 | pack 📱 Internet & créateurs |
| 🏛️ Monuments du monde | 177 | pack 🌍 Géographie |
| 🏝️ Îles du monde | 203 | pack 🌍 Géographie |
| 🐠 Animaux marins & poissons | 177 | pack 🧠 Culture générale |
| 🦋 Insectes & petites bêtes | 129 | pack 🧠 Culture générale |
| 🌳 Arbres | 147 | pack 🧠 Culture générale |
| ⚛️ Éléments chimiques | 118 | pack 🧠 Culture générale |
| 🦴 Parties du corps & os | 178 | pack 🧠 Culture générale |
| 👑 Rois, reines & favorites de France | 85 | pack 🧠 Culture générale |
| 🏀 Joueurs de NBA | 162 | pack ⚽ Sport |
| 🎾 Joueurs & joueuses de tennis | 135 | pack ⚽ Sport |
| 🥊 Combattants MMA & boxe | 114 | pack ⚽ Sport |
| 🏅 Sportifs & sportives français | 179 | pack ⚽ Sport |
| 😱 Phobies | 98 | pack 🧠 Culture générale |
| 💀 Façons de mourir | 129 | pack 🎲 Divers |
| 🛁 Choses dans une salle de bain | 129 | pack 🎲 Divers |
| 🍳 Choses dans une cuisine | 134 | pack 🎲 Divers |
| 🧊 Choses dans un frigo | 145 | pack 🍔 Manger & boire |
| ⚪ Choses rondes | 185 | pack 🎲 Divers |
| 🔴 Choses rouges | 142 | pack 🎲 Divers |
| 💸 Choses qui coûtent cher | 200 | pack 🎲 Divers |
| 🔤 Mots qui commencent par Z ou W | 186 | pack 🎲 Divers |
| ⛓️ Fétiches & pratiques coquines | 120 | pack 🔞 Adulte |
| 🍈 Surnoms des seins | 97 | pack 🔞 Adulte |
| 🛏️ Synonymes de faire l'amour | 103 | pack 🔞 Adulte |

Pour les films : titres **français et anglais** acceptés, sous-titre seul accepté (« Le Soldat de l'hiver »),
et les suites se disent avec le numéro, en chiffre ou en lettres (« Iron Man 2 » / « Iron Man deux »).
**Suites** : chaque film d'une saga est une réponse à part. Il se dit par son titre ou par « saga + numéro » (« Saw 7 », « Freddy 3 », « Les Tuche 4 »), en chiffres ou en lettres — le jeu transforme « deux… douze » en chiffres partout.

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

Options d'une catégorie :
- `ignore: "espece sale gros"` : petits mots propres à la catégorie, ignorés (ni comptés, ni envoyés au vote) ;
- `spellingGroups: true` : les mots qui se prononcent pareil forment un groupe ; en trouver un débloque tout le groupe (utilisé pour les prénoms).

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
9. **Correspondance phonétique** (v16) : chaque réponse du dictionnaire a une **empreinte sonore** calculée
   automatiquement (« ch »/« sh », « k »/« c »/« qu », « au »/« eau »/« o », « y »/« i », lettres doublées et
   finales muettes, mots collés ou séparés…). Si le micro écrit un mot qui **se prononce pareil**, c'est la
   **bonne orthographe** qui s'affiche : `nino` → Ninho, `squeezy` → Squeezie, `embappé` → Mbappé,
   `rouje` → rouge, `bordo` → Bordeaux, `pikatchou` → Pikachu, `braking bad` → Breaking Bad.
   À partir de 6 sons, **1 son d'écart** est toléré, seulement si une seule réponse correspond.
   Si deux réponses différentes se prononcent pareil, aucune n'est choisie (le mot part au vote).
   Ça vaut pour **toutes** les catégories, y compris celles ajoutées plus tard et les catégories perso.
   Les interjections (« merde », « putain », « allez », « je sais pas »…) ne sont jamais prises pour une réponse.
10. **Noms coupés ou recollés** (v19) : la reconnaissance vocale coupe parfois un nom en morceaux
    (« kaka shi », « tsu nade », « orochi maru », « kha zix ») ou recolle deux mots (« rocklee », « leesin »).
    Quand des morceaux ne sont pas reconnus, le jeu essaie de **recoller 2 à 4 morceaux** et de les comparer aux
    réponses écrites sans espaces (avec la même tolérance aux fautes et au son) : « kaka shi » → Kakashi,
    « rocklee » → Rock Lee, « y tachi » → Itachi. Il ne recolle jamais par-dessus un mot déjà reconnu tout seul.
    Si le nom est coupé **entre deux phrases** du micro (« kaka »… puis « shi »), la fin non reconnue de la phrase
    précédente (2 mots max, moins de 5 s avant) est recollée au début de la suivante, et le morceau sort de la liste des votes.
11. **Une expression approximative n'avale jamais une bonne réponse** : si le premier mot est déjà une réponse exacte,
    le jeu ne le fusionne pas avec le suivant par approximation (« Rihanna Rosé » donne bien Rihanna **et** Rosé).
    Contrôle automatique : sur 13 682 paires de réponses dites à la suite (toutes catégories), 13 680 donnent bien les deux.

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
├── daily.html          Défi du jour (solo, classement)
├── records.html        Records Coop (record de chaque catégorie avec les pseudos)
├── css/style.css       Style (thème sombre néon, pensé pour le stream)
├── img/                Logos : aubergine.png (logo officiel du jeu, aussi icône d'onglet), afk-logo.png / afk-logo-rouge.png (AFK Games)
├── js/
│   ├── categories.js   Dictionnaire des catégories  ← à compléter
│   ├── categories-prenoms.js  Prénoms masculins / féminins (générés, voir plus bas)
│   ├── packs.js           Regroupement des catégories en packs
│   ├── jokers.js          Définition des 18 jokers
│   ├── matcher.js      Normalisation + comparaison des mots au dictionnaire
│   ├── common.js       Micro (Web Speech API), sons, réseau, utilitaires
│   ├── host.js         Logique de jeu (l'hôte fait autorité)
│   ├── player.js       Logique de la manette joueur
│   ├── daily.js        Défi du jour : catégorie du jour, partie solo, classement
│   ├── records.js      Page des records Coop (lecture de la table coop_records)
│   └── daily-config.js Adresse et clé publique Supabase du classement (vides = classement local)
├── vendor/
│   ├── peerjs.min.js   PeerJS 1.5.5 (MIT) — connexion pair-à-pair WebRTC
│   └── qrcode.js       qrcode-generator 2.0.4 (MIT) — génération du QR code
├── design/             Maquettes de la nouvelle DA du salon (canvas Claude) et leurs scripts, voir design/LISEZMOI.md
└── video/              Vidéo de présentation du jeu : images, GIF, vidéos, texte de la voix off (voir video/LISEZMOI.md)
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
| Je ne sais pas d'où vient le souci de micro | Bouton **« 🎤 Tester mon micro »** (écran de connexion ou salon) : il indique si c'est le micro qui est bloqué, la reconnaissance vocale (Dictée/Siri sur iPhone), ou le navigateur, avec le code d'erreur et la version (vérifier qu'elle correspond à la dernière). |
| « Micro refusé » | Cliquer sur l'icône 🔒 / 🎤 de la barre d'adresse et autoriser le micro, puis « Relancer le micro ». |
| Le micro du téléphone ne marche pas | Vérifier que le site est en **HTTPS** (GitHub Pages). Appuyer sur « 🎤 Activer le micro ». |
| **iPhone : « Micro refusé » alors qu'on a autorisé** | 1) Utiliser **Safari** (Chrome/Firefox sur iPhone ne font pas la reconnaissance vocale). 2) **Réglages › Général › Clavier › Dictée** doit être activée, et **Siri** activé (la reconnaissance vocale de Safari passe par la dictée d'Apple). 3) Dans Safari : **aA › Réglages du site web › Microphone › Autoriser**. 4) Si « Temps d'écran » est actif : vérifier que Siri & Dictée ne sont pas bloqués. |
| iPhone : diagnostic « reconnaissance vocale refusée (service-not-allowed) » | Le micro marche mais iOS bloque la dictée pour Safari. Vérifier : **Dictée activée** (Réglages › Général › Clavier), **Siri activé** (Réglages › Siri › Parler à Siri › « Appuyer sur le bouton latéral »), langue de Siri en français, **Temps d'écran** › Restrictions › Apps autorisées › Siri et Dictée. Puis redémarrer l'iPhone si besoin. *Cas réel en cours (iPhone du père de l'auteur) : Dictée active, Siri en français, toujours refusé → vérification de « Parler à Siri » en cours.* |
| **Secours : un micro de téléphone ne marche pas du tout** | Le joueur touche **« 🖥️ Parler dans le micro de l'écran principal »** sur son téléphone, ou l'hôte clique sur 🖥️ à côté de son nom (salon) / **« Passer sur le micro de l'écran »** pendant le défi. Si la reconnaissance est refusée sur le téléphone pendant le défi, l'écran principal prend le relais **tout seul**. Le joueur garde son téléphone pour les boutons et les votes ; « 📱 Réessayer avec mon micro » revient en arrière. |
| iPhone : « Micro en pause » | Safari refuse de relancer la reconnaissance sans nouveau toucher : toucher « 🎤 Relancer le micro ». |
| iPhone : le jeu est ouvert depuis une icône de l'écran d'accueil | iOS bloque la reconnaissance vocale dans ce mode : ouvrir le lien directement dans Safari. |
| iPhone : le micro ne démarre pas tout seul | Normal : Safari exige un toucher. Pendant le décompte, appuyer sur « 🎤 Activer le micro ». |
| « Partie introuvable » sur le téléphone | Vérifier le code et que l'écran hôte est bien ouvert et affiche « ● En ligne ». Le code **change à chaque nouvel écran hôte** (nouvel onglet) : utiliser le code affiché au moment où l'on rejoint. |
| « Problème réseau » sur l'hôte | Certains réseaux (entreprise, école) bloquent WebRTC / PeerJS. Cliquer sur « réessayer » ou changer de réseau (4G). Le jeu 100 % local fonctionne sans réseau de jeu. |
| Les mots arrivent par paquets | Normal : la reconnaissance valide les mots après une très courte pause. Le texte en cours s'affiche en gris (💬). |
| Le chrono ralentit | Garder l'onglet de l'écran hôte **visible** (les navigateurs ralentissent les onglets en arrière-plan). Dans OBS, capturer la fenêtre plutôt que de mettre l'onglet en arrière-plan. |

---

## 🧭 Suivi du projet (décisions & prochaines étapes)

> Section mise à jour à chaque échange : c'est la référence pour ne pas perdre le fil.

### Règles et décisions actées
- **Reconnaissance des réponses**
  - Une réponse et ses variantes (« marron/brun ») ne comptent **qu'une fois**.
  - Les **déclinaisons** ne comptent pas en plus (Coca Zero = Coca-Cola, Pepsi Max = Pepsi).
  - **Titres de films / jeux** : titres français et anglais acceptés, sous-titre seul accepté, suites dites avec le numéro en chiffre ou en lettres.
  - **Personnes** : nom complet ou nom de scène connu ; le prénom seul ne compte que s'il n'est pas ambigu (Hermione, Dobby).
  - Les petits mots autour d'une réponse sont ignorés (« euh », « eau », « gazeuse », « zero »…).
- **Moteur de reconnaissance**
  - Il essaie d'abord la forme **exacte** (Lucas ≠ Luca), puis sans pluriel, puis avec une petite tolérance aux fautes.
  - Un nom qui commence ou finit par un petit mot (« Le Soldat de l'hiver », « Jessie J ») n'est accepté que s'il est écrit tel quel dans le dictionnaire.
- **Prénoms**
  - Générés depuis les listes de prénoms de la bibliothèque open source [faker-js](https://github.com/faker-js/faker) (MIT), complétées à la main. Les données INSEE n'étaient pas accessibles depuis l'environnement de développement.
  - **Orthographes (décision de l'auteur)** : chaque orthographe compte comme un prénom. Dire « Lucas » débloque **d'un coup** Lucas, Luca, Lucca, Luka, Lukas → **+5**. Les orthographes débloquées s'affichent en **jaune**. Les groupes sont calculés automatiquement par une clé phonétique française (`phonetic()` dans `js/matcher.js`) ; Sarah ≠ Zahra, Anaïs ≠ Anne.
  - Les prénoms composés courants (Jean-Pierre, Marie-Claire…) comptent pour **un seul** prénom. Dire « Jean » puis « Pierre » avec une pause = 2 prénoms ; « Jean Pierre » d'un trait = Jean-Pierre.
- **Micro de l'écran principal pour un joueur sur téléphone** (`p.hostMic`, v28) : `hostMic(p)` dans `js/host.js` remplace `p.local` pour tout ce qui concerne le micro ; message `hostMic` du téléphone ; bascule automatique sur un `mic: denied…` pendant le décompte ou le défi.
- **iPhone** : Safari n'accepte de lancer la reconnaissance vocale que **directement** dans un toucher de l'écran. Le micro ne démarre donc pas tout seul au décompte sur iPhone : le joueur appuie sur « 🎤 Activer le micro ». (Bug corrigé en version 5 : le bouton faisait une attente avant de lancer le micro, ce que Safari refusait → « Micro refusé ».)
- **Numéro de version** : `APP_VERSION` dans `js/common.js` est affiché en haut à droite. À chaque mise en ligne, l'augmenter **et** remplacer `?v=N` dans les balises `<script>`/`<link>` des pages HTML, pour que les téléphones chargent les nouveaux fichiers au lieu de l'ancienne version en cache.
- **Jokers (décisions de l'auteur)** : un joker aléatoire par joueur et par partie ; activation obligatoirement pendant la phase jokers du début de manche ; jokers visibles pour les joueurs de l'écran principal ; « Ce sera toi » = 30 mots, ou les 3/4 de la liste si la catégorie est petite (Valorant : 21) ; Chrono raccourci = temps ÷ 2, Temps bonus = temps × 2 ; Échange réservé aux parties de 10 manches et plus ; certains jokers annoncés tout de suite, d'autres en surprise. Choix techniques à valider : Bouclier/Miroir passifs ; le Voleur prend vraiment la moitié du gain ; plusieurs voleurs se partagent cette moitié. Code : définitions dans `js/jokers.js`, logique dans `js/host.js` (`dealJokers`, `onJoker`, `resolveJokers`, `finalizeRound`) ; la main de chacun n'est envoyée qu'à son propriétaire.
- **Changer d'appli sur le téléphone** : le téléphone se reconnecte tout seul en ~1 s au retour sur le jeu (il garde sa place et son score grâce à son identifiant sauvegardé). Technique (`js/player.js`) : ping toutes les 3 s, reconnexion si l'hôte ne répond plus depuis 10 s, vérification immédiate au retour sur la page (`visibilitychange`, `pageshow`, `focus`, `online`), tentative abandonnée et relancée après 5 s. Côté hôte (`js/host.js`) : un joueur déconnecté reste **actif pendant 45 s** (« ⏳ reconnexion… ») : il ne passe pas automatiquement son tour d'enchère ; une connexion qui ne répond plus aux pings depuis 15 s est fermée.
  - **Règle anti-boucle** : le téléphone ignore les événements d'une ancienne connexion qu'il vient de remplacer (sinon sa fermeture relance une reconnexion, qui ferme la nouvelle… → profil qui « clignote », bug de la v12). Une connexion ouverte mais sans « welcome » de l'hôte après 5 s est relancée.
  - **Même joueur dans 2 onglets / 2 appareils** : la dernière page connectée garde le profil, l'autre reçoit `replaced` et affiche « Ton profil est maintenant utilisé ailleurs » au lieu de se battre pour la place.
- **Fin du temps (décision de l'auteur)** : la phrase en cours est terminée d'analyser et comptée après le chrono. Technique : phase `finishing` ; `Listener.finish()` (`js/common.js`) appelle `stop()` de la reconnaissance (qui coupe l'écoute mais renvoie le résultat final de l'audio déjà capté) ; si aucun résultat final n'arrive en 4 s, la dernière transcription provisoire est validée. Le téléphone prévient l'hôte avec le message `flushed` (sinon l'hôte passe à la suite après 6 s).
- **Dessins animés vs films (décision de l'auteur, v42)** : « Dessins animés de notre enfance » et « Séries d'animation » = **séries TV au format épisodes uniquement**. Les films (Kung Fu Panda, Shrek, Toy Story…) sont dans « Films d'animation ». Exceptions gardées car elles existent aussi en série : Les Schtroumpfs, Lucky Luke, Le Petit Prince, Winnie l'ourson, Pokémon.
- **Streamers / Streameuses (décision de l'auteur, v42)** : deux catégories séparées par genre. Horty (Hortyunderscore) = streameuse ; Djilsi = streamer. Participants du ZEvent ajoutés selon leur genre ; les pseudos dont le genre n'est pas certain ne sont pas ajoutés (à confirmer par l'auteur).
- **Sources des listes (v42)** : Wikipédia (meilleures ventes de jeux et de mangas, jeux considérés comme les meilleurs, animés par nombre d'épisodes, participants du ZEvent) et connaissances. Crunchyroll et ADN bloquent les robots (403), Anime-Sama ne répond pas : pour ces catalogues, l'auteur peut copier-coller une liste.
- **Lettres collées aux chiffres** : « Ben10 », « Foot2Rue » sont séparés avant la recherche (`baseNormalize` dans `js/matcher.js`).
- **Barème (décision de l'auteur, v29)** : objectif atteint = points de l'annonce + **2 par mot en plus** ; raté = **−1 par mot manquant** (annonce 50, 25 dits → −25). Fonction `roundPoints()` dans `js/host.js`.
- **Modes (v29, décisions de l'auteur)** : Duo en 2 variantes (enchères entre équipes / les deux équipes en même temps, même catégorie, l'équipe qui a le plus de points gagne) ; Coop 3 joueurs max, but = battre son record ; Compétition = **défi du jour** façon Cémantix (une partie par jour, classement du jour). Technique : `S.mode`, `S.speakers` (joueurs qui parlent), chaque mot trouvé a un groupe `g` (`"main"`, ou l'équipe `"A"`/`"B"` en « race ») ; en duo, `S.currentBidder` / `S.challenger` valent l'équipe (`"A"`/`"B"`) ; les jokers sont coupés hors Classique.
- **Logos (décision de l'auteur, v32)** : le jeu fait partie des **AFK Games** : le logo AFK est affiché sur l'accueil (« AFK Games présente », pied de page) et dans la barre du haut de chaque page. L'**aubergine dessinée** (`img/aubergine.png`) est le logo officiel du jeu : elle remplace l'emoji 🍆 (icône d'onglet, accueil, barre du haut, mode Classique).
- **Mots de remplissage par catégorie** (`ignore`) : ils ne sont jamais reconnus comme réponse, même approximativement (« la ville de Brest » ne valide plus « Lille »).
- **Pack 🎌 Animés à part** (décision de l'auteur), avec les personnages de One Piece, Naruto et Dragon Ball.
- **Pack 🔞 Adulte** : décoché par défaut (le jeu passe en stream), y compris pour les sélections déjà mémorisées.
- **Star Wars** : films et personnages seulement (pas les planètes ni les vaisseaux). **Personnages Disney** : sans Pixar, Marvel ni Star Wars.
- **Insultes** : pas d'insultes visant un groupe (origine, religion, orientation, handicap).
- **Classements à valider** : Christine and the Queens rangé chez les chanteurs (l'artiste se présente comme un homme) ; Céline Dion dans les francophones.

### À faire (demandé, pas encore développé)
- [ ] Nouvelle DA du salon (maquettes dans design/, page « Comptoir : étal de bocaux » du canvas : https://claude.ai/artifact/Muevg4bBnfC2Y1V3YicL3v). Validé : le marché minimaliste, les modes en planches clouées, la phrase du mode manuscrite, le **ticket de la partie** (flèches alignées), les catégories en **bocaux** et la vue **bocal ouvert** (on coche les catégories, le niveau descend, avec animation). Proposé : « Tester le micro » dans la même fenêtre, avec l'aubergine qui parle. L'ardoise du code de la partie est droite (plus inclinée). Reste à choisir entre l'étal calme (18 bocaux de la même couleur) et une étagère de 9 grands bocaux à la fois (les deux versions sont gardées dans le canvas), puis à appliquer la DA au jeu.
- [ ] Micro iPhone : vérifier sur l'iPhone concerné si le correctif v28 suffit (relance après une pause, détection de l'icône écran d'accueil). Le secours « micro de l'écran principal » est en place.
- [ ] Tester en conditions réelles (micro + téléphones) et ajouter les variantes mal reconnues (voir « 👂 Ce que le micro a entendu » en fin de manche).

### Historique des versions

À chaque modification, mets à jour ce README pour décrire le changement, puis pousse sur GitHub le commit qui contient les deux.

| Version | Contenu |
|---|---|
| 1 | Jeu jouable : salon, QR code, enchères, défi au micro, votes, scores ; catégorie Couleurs |
| 2 | Marques d'eau, Sodas |
| 3 | Viennoiseries, Voitures, Chanteurs/Chanteuses, Films Marvel/DC/Pixar/Disney, Super-héros ; titres longs reconnus |
| 4 | Harry Potter, Ubisoft, Rockstar, Call of Duty, Netflix, Fast-foods, Alcools, Genres musicaux, Prénoms masculins/féminins ; recherche exacte prioritaire |
| 5 | Correctif micro iPhone (démarrage direct au toucher) + messages d'aide selon la cause du refus |
| 6 | Diagnostic micro détaillé (« Tester mon micro », aussi avant de rejoindre), numéro de version affiché en haut à droite, chargement forcé des nouveaux fichiers (`?v=6`) |
| 7 | Streamers & youtubeurs, Streameuses & youtubeuses |
| 8 | **Packs** de catégories (accordéon, tout cocher/décocher, mémorisé) ; pack 🔞 Adulte décoché par défaut ; Actrices X, Insultes ; prénoms : chaque orthographe = 1 point, débloquées d'un coup |
| 9 | 17 catégories : Fruits, Villes de France, Pays, Capitales, Personnages historiques, Animés, One Piece, Naruto, Dragon Ball, Animaux, Matières scolaires, Méchants, Fêtes, Vêtements, Maladies, Films d'animation, Protagonistes de jeux vidéo ; packs 🎌 Animés, 🌍 Géographie, 🧠 Culture générale |
| 10 | 13 catégories : Pokémon, Jeux Nintendo, LoL, Valorant, Consoles, Séries d'animation, Dessins animés de notre enfance, Simpson, Métiers, Planètes & astres, Instruments, Réseaux sociaux, Sports ; pack ⚽ Sport |
| 11 | Fin du temps : la phrase en cours au moment du « 0 » est analysée et comptée (phase « Analyse des derniers mots… ») au lieu d'être perdue |
| 12 | Reconnexion automatique quand un joueur change d'appli ou verrouille son téléphone ; 45 s de grâce avant d'être considéré absent |
| 13 | Correctif : profil qui clignotait (reconnexion en boucle après une coupure) ; un même joueur ouvert dans 2 onglets ne se bat plus pour la place |
| 14 | **Jokers** : 18 jokers (un par joueur, tiré au hasard), phase d'activation au début de chaque manche, annonces, effets sur le défi et les scores |
| 15 | 21 catégories : Légumes, Épices & herbes, Régions, Départements, Races de chiens, Langues, Mythologie, Footballeurs, Clubs de foot, Marques de sport, de vêtements, de jouets, High-Tech, Séries TV, Star Wars, Personnages Disney, Contes & légendes, Rappeurs français, Rappeurs US, Moyens de transport, Mots anglais ; pack 🛍️ Marques |
| 16 | **Correspondance phonétique** automatique (mot mal écrit par le micro → bonne orthographe) pour toutes les catégories ; Sites pornographiques, Catégories pornographiques, Positions sexuelles (pack 🔞) |
| 17 | Films d'horreur, Comédies françaises, Chaînes de télé, Philosophes, Peintres, Présidents français, Théories du complot, Sauces, Sextoys, Bières |
| 18 | **Toutes les suites** des sagas de films (horreur, comédies, animation, Pixar, Disney) ; un film se dit par son titre **ou** par son numéro (« Saw 7 » = Saw 3D, « Freddy 3 », « Shrek 3 ») ; nombres en lettres = en chiffres partout (« Saw sept » = « Saw 7 ») |
| 19 | Noms **coupés ou recollés** par le micro reconnus (« kaka shi » → Kakashi, « rocklee » → Rock Lee), y compris à cheval sur deux phrases ; une approximation n'avale plus une bonne réponse voisine |
| 20 | **Ambiance sonore** : roulement de tambour pendant le 3-2-1 (+ cymbale au départ), son « objectif atteint » puis fanfare « record » quand l'annonce est dépassée (+ bandeau 🔥), battement de cœur qui accélère et note qui monte pendant les 10 dernières secondes ; case « 🥁 Ambiance sonore » dans le salon |
| 21 | **Annonces à la voix** pendant les enchères (« 7 ! », « douze », « vingt et un », « plus un », « stop ! », « je passe ») ; les boutons restent utilisables ; case « 🗣️ Annonces à la voix » dans le salon, et chaque joueur peut couper la voix sur son téléphone |
| 22 | Nouvelle catégorie « Objets qui vibrent » dans le pack Divers |
| 23 | Catégorie « Actrices X » étendue à 225 réponses |
| 24 | Nouvelles catégories « Objets qu’on achète par deux » et « Objets qu’on perd tout le temps » |
| 25 | Sept nouvelles catégories : BD franco-belge, groupes et duos de musique, mèmes bilingues, Formule 1, enseignes, jeux de société et cocktails |
| 26 | Cinq nouvelles catégories : danses, super-pouvoirs, choses qui fondent, choses qui collent et contenu d’une trousse |
| 27 | Bouton « Copier le code » dans le salon, à côté du code de la partie |
| 28 | **Secours micro** : un joueur sur téléphone peut parler dans le micro de l'écran principal (bouton sur le téléphone, 🖥️ côté hôte, bascule automatique si la reconnaissance est refusée pendant le défi) ; iPhone : un refus après une pause devient « Micro en pause » (toucher pour relancer), détection de l'icône écran d'accueil, version d'iOS dans le diagnostic ; **+289 réponses** dans 27 catégories existantes (couleurs, objets qui vibrent, choses qui fondent/collent, chanteuses, voitures, animaux, réseaux sociaux…) |
| 29 | **Nouveau barème** (annonce + 2 par mot en plus, −1 par mot manquant) ; **textes des jokers simplifiés** ; **modes de jeu** : ⚔️ Duo enchères, 🏁 Duo en même temps, 🤝 Coop (3 max, records), 📅 **Défi du jour** (`daily.html`, une partie par jour, classement Supabase à activer) |
| 30 | Choix du mode en **gros boutons** dans le salon, à côté des joueurs et du QR code ; modes cliquables depuis l'accueil ; liens et QR code avec le numéro de version (évite l'ancienne page gardée en cache par le navigateur) |
| 31 | Limite de joueurs par mode (Coop 3, Duo 4) : les modes qui ont trop de joueurs sont grisés dans le salon ; un joueur de trop est refusé |
| 32 | Logos : aubergine officielle à la place de l'emoji 🍆 (onglet, accueil, barre du haut, mode Classique) ; logo **AFK Games** sur l'accueil et dans la barre du haut |
| 33 | Trois catégories dans le pack 🔞 Adulte : **Synonymes de caca**, **Synonymes de pénis**, **Synonymes de vulve** ; **Streameuses & youtubeuses** passe de 87 à 156 réponses |
| 34 | **Mots affichés pendant la phrase** : quand un joueur enchaîne une longue phrase, chaque mot reconnu est validé tout de suite (sauf le dernier, qui peut encore changer) et la phrase finale le confirme sans doublon ; **Dessins animés de notre enfance** 182 → 325, **Danses** 270 → 401, **Fast-foods** 97 → 191, **Chanteurs internationaux** 208 → 677, **Objets qui vibrent** 83 → 156 (sextoys ajoutés) |
| 35 | **Mots de liaison** : « de », « mais », « car », « ça », « ok », « bref »… dits dans une phrase ne valident plus une réponse par erreur (« dé », « maïs » restent acceptés quand l'accent est entendu) ; correction de *V/H/S* (« V », « H » ou « S » validaient le film) et du doublon afrobeat ; **Chanteuses internationales** 163 → 442, **Chanteuses francophones** 146 → 219, **Chanteurs francophones** 167 → 328, **Objets qu'on achète par deux** 82 → 124, **Objets qu'on perd** 108 → 158, **Choses qui fondent** 107 → 147, **Viennoiseries** 50 → 72, **Sauces** 164 → 238 (« big mac », « napolitaine »… comptent sans dire « sauce » ; Hannibal, fromagère, deluxe, rémoulade, pistou…) |
| 36 | **Rappeurs US** 309 → 512 (West Coast 90's, Memphis, Houston, New Orleans, Chicago drill, rappeuses, nouvelle génération) |
| 37 | **Dessins animés de notre enfance** 325 → 822 (séries et films d'animation comptés : Shrek, Rugrats, Les Shadoks, Pingu…) ; **Personnages Disney** 319 → 1080 (Pixar, séries Disney, Disney Channel, Pirates des Caraïbes, Descendants…) |
| 38 | **Classement en ligne du Défi du jour activé** (Supabase : un score par appareil et par jour, 0 à 500, jour en cours uniquement) |
| 39 | **Enchères : plus de clic à la place d'un autre** (chaque tour a un numéro, double-clic ignoré ; l'écran principal ne répond pour un joueur sur téléphone qu'après « Répondre à sa place ») |
| 40 | **Records Coop en ligne avec les pseudos** (table Supabase `coop_records` : record mondial par catégorie, affiché « Record à battre : 42 (🌍 Léa, Max) » ; catégories perso et hors-ligne : record gardé sur le PC, avec les pseudos) |
| 41 | Catégories **Mangas** (254) et **Jeux vidéo** (590, chaque épisode compte) |
| 42 | **Dessins animés** : séries uniquement, ~270 films retirés, ~230 séries des chaînes jeunesse ajoutées (783) ; **Séries d'animation** 209 → 488 ; **Streamers** 193 → 343 et **Streameuses** 156 → 183 (participants du ZEvent, Horty chez les streameuses, Djilsi chez les streamers) ; **Jeux vidéo** 590 → 1 452, **Mangas** 254 → 435, **Animés** 244 → 374 (listes Wikipédia) ; lettres collées aux chiffres reconnues (« Ben10 », « Foot2Rue ») |
| 43 | **Streamers** : Horty et autres créateurs ajoutés ; **Page « 🏆 Records Coop »** (`records.html`) : record de chaque catégorie avec tous les pseudos de l'équipe, anciens records, « Le plus de records », recherche par catégorie ou pseudo ; liens depuis l'accueil et la fin de manche Coop |
| 44 | **12 nouvelles catégories** : Dinosaures, Fleurs & plantes, Maquillage, Personnages de Game of Thrones, Marques de chaussures, Inventions du 20e siècle, Pâtisseries, Spécialités françaises, Oiseaux ; pack Adulte : Marques de cigarettes, Variétés de cannabis, Drogues |
| 45 | **40 nouvelles catégories** : Fromages, Bonbons, Chocolats & biscuits, Pâtes & plats italiens, Plats du monde, Vins, Acteurs français, Acteurs d'Hollywood, Émissions et candidats de télé réalité, Seigneur des Anneaux, James Bond, Kaamelott, Tubes 2000-2010, Groupes de rock, Sites & applis, Monuments, Îles, Animaux marins, Insectes, Arbres, Éléments chimiques, Parties du corps, Rois de France, NBA, Tennis, MMA & boxe, Sportifs français, Phobies, Façons de mourir, Salle de bain, Cuisine, Frigo, Choses rondes / rouges / chères, Mots en Z ou W ; Adulte : Fétiches, Surnoms des seins, Synonymes de faire l'amour |
| 46 | Catégorie **Membres de la famille** (130) |
| 47 | **17 nouvelles catégories** : Parfums de glace, Monstres, Marvel, DC, Villes du monde, Unités de mesure, Choses longues/molles/qui piquent, Vacances, École, Supermarché, Au lit, Jeux de récré, + 3 adultes |
| 48 | **Noms japonais** mieux reconnus quand le micro les coupe (« kaka chi », « tsou na dé », « chan ks ») dans Animés, Mangas, One Piece, Naruto, Dragon Ball, Pokémon ; variantes ajoutées (One Piece, Bleach, Death Note, Mewtwo…) ; « je sais pas » ne valide plus Saï ; **mots non reconnus** envoyés en ligne (catégorie + texte, sans pseudo) et page `missed.html` pour compléter les listes |
| 49 | **23 nouvelles catégories** : Villes des JO, Types de voitures, Guerres & batailles, Piercings, Red Bull & boissons énergisantes, Panneaux, Shōjo, Coupes de cheveux, Monnaies, États des USA, Genres de films, Cafés, Parfums, Céréales, Marques de luxe, Musculation, Métro parisien, Armes à feu, Démons, Appareils électroniques, Humoristes, Attractions Disney, Téléphones |
| 50 | Catégories agrandies grâce à des recherches (Wikipédia) : Métro parisien 275 → 323 (toutes les stations), Simpson 151 → 192, Kaamelott 51 → 126, Dragon Ball 141 → 189, Dinosaures 107 → 282, Marques de voiture 141 → 289, Seigneur des Anneaux 122 → 237 |
| 51 | Recherches suite : Humoristes 144 → 299 (catégorie Wikipédia + humoristes femmes), Joueurs NBA 162 → 290 (All-Stars + Français de NBA), Tennis 135 → 188 (vainqueurs de Grand Chelem + Français) |
| 52 | Recherches suite : Phobies 98 → 230 (liste Wikipédia), Sports de combat 114 → 280 (champions UFC + combattants français), Films Disney 124 → 166, Fruits 143 → 172 (fruits exotiques et oubliés), Insectes 129 → 292 (papillons, coléoptères, libellules, fourmis…) |
| 53 | Catégories agrandies : Légumes 147 → 328 (variétés, champignons, légumes oubliés), Oiseaux 206 → 444 (espèces européennes et exotiques), Instruments de musique 152 → 383 (instruments du monde, électroniques, percussions), Animaux marins & poissons 177 → 437 (requins, cétacés, coquillages, poissons de mer et d'eau douce) |
| 54 | Passage de toutes les catégories (1re partie, dans l'ordre du fichier) : 32 catégories agrandies, dont Couleurs 307, Sodas 149, Viennoiseries 138, Ubisoft 232, Alcools 347, Insultes 296, Personnages historiques 429, Animaux 462, Méchants 356, Vêtements 268, Maladies 258, et les 6 catégories de synonymes adultes ; mots trop vagues écartés, variante « ça » de Pennywise retirée (Monstres) |
| 55 | Passage de toutes les catégories (2e partie) : 37 catégories agrandies, dont Consoles 207, Planètes & astres 164, Régions 130, Langues 237, Mythologie 411, Marques (sport 242, vêtements 320, jouets 217, high-tech 267), Séries TV 456, Star Wars 316, Contes 299, Philosophes 283, Peintres 286, Théories du complot 233, Objets qu'on perd 263, Super-pouvoirs 251, Choses qui collent 207 |
| 56 | Passage de toutes les catégories (3e partie) : 22 catégories agrandies, dont Inventions 271, Pâtisseries 226, Spécialités françaises 335, Bonbons 217, Chocolat & biscuits 217, Plats du monde 299, Acteurs d'Hollywood 305, Émissions de télé réalité 190, James Bond 152, Tubes 2000-2010 285, Groupes de rock 326, Sites internet 295, Monuments 237, Îles 276, Rois & reines 150, Sportifs français 263 |
| 57 | Passage complet des catégories, 4e partie : 54 catégories agrandies (+4 409 réponses), dont Villes du monde, Séries d'animation, Appareils électroniques, Cigarettes, Cannabis, Mèmes, Armes à feu, Monstres |
| 58 | Rangement des catégories : Star Wars, James Bond et Seigneur des Anneaux séparés en personnages / films / lieux (6 nouvelles catégories) ; Séries d'animation réservée aux ados & adultes, sans doublon avec les Dessins animés ; nouveaux packs Séries & télé, Univers & sagas, Nature & animaux, Objets & choses du quotidien ; Piercings et Choses qu'on fait au lit passent en Adulte |
| 59 | Jeux vidéo Star Wars : nouvelle catégorie (59 jeux) dans le pack Jeux vidéo ; Star Wars : films & séries ne contient plus les jeux |
| 60 | 9 nouvelles catégories : Jeux mobiles (277), Personnages Pixar (240), Séries françaises (216), Mots qui commencent par Q / K / X / Y, Mots de 3 lettres (251, petits mots comme « les », « que », « pas » acceptés), Mots qui finissent par -ette ; nouveau pack Lettres & mots ; nouvelle option « allow » par catégorie (Bref compte dans Séries françaises) |
| 61 | Page Playtest (playtest.html) : 5 phases d'une semaine (28 déc. → 31 janv.), tableau catégories × phases coloré 🟢🟠🔴, formulaire de retour guidé, détails par case et synthèse copiable ; table Supabase playtest_feedback |
| 62 | Page Records pour tous les modes (Classique, Duo, Duo en même temps, Coop, Défi du jour) avec durée en secondes, filtres mode / pack / durée / recherche ; chaque manche enregistre son score (table game_records) ; Playtest : pseudos des 8 testeurs (ordre alphabétique), « Je suis » + réservation d'une case en un clic (📌) et possibilité de la libérer (table playtest_claims) ; captures d'écran et « ce que le micro a écrit » dans le formulaire (bucket Storage playtest) ; consignes « Comment tester » réécrites (s'enregistrer, réessayer un mot, capturer l'écran de fin) |
| 63 | Nouveau mode 🎯 Solo : un seul joueur, sans enchères, un maximum de mots dans la catégorie, record solo par catégorie (sur ce PC et en ligne, table game_records) ; filtre Solo sur la page Records ; Playtest : ajout du testeur Fawell |
| 64 | Ordre des modes dans le salon : Classique, Solo, Défi du jour / Duo — enchères, Duo — en même temps, Coop (grille de 3 colonnes) ; même ordre des filtres sur la page Records |
| 65 | Salon réorganisé en 4 blocs numérotés : 1 Mode de jeu, 2 Joueurs (QR code + code), 3 Réglages (boutons 3/5/8/10, 30/60/90 s… + case « autre », options en cartes), 4 Catégories (packs en tuiles avec case à 3 états ; « › » ouvre le pack sous les tuiles pour cocher ses catégories une par une) ; barre fixe en bas avec le résumé de la partie et « Lancer la partie » |
| 66 | Salon : l'adresse du jeu dans le bloc Joueurs passe à la ligne au lieu de dépasser du cadre |
| 67 | Salon : bouton « 🎤 Tester le micro » déplacé dans la barre du bas, à côté du résumé de la partie |
| 68 | Playtest : BaSaruu et Nuage ajoutés à la liste des pseudos |
| 69 | Playtest : 5 cases réservées au maximum par personne et par phase (une case compte tant que le retour n'est pas donné) |
| 70 | Playtest : la limite de 5 cases compte toutes les phases ; il faut donner un retour pour en débloquer une nouvelle |
| 71 | Playtest : mode Solo dans le formulaire (modes dans l'ordre du jeu), recherche sans accents, liens des captures jamais coupés, page rafraîchie toute seule (retour sur l'onglet + chaque minute), bonne semaine même juste après minuit, pseudo et phase lisibles sur téléphone |
| 72 | Playtest : Kilico ajouté à la liste des testeurs |
| 73 | Mots qui commencent par X : 57 → 115 réponses (XL, XS, X-Wing, X-Factor, X-Or, Xhaka, Xperia, Xsara, Xerneas, XXXTentacion, villes, prénoms…) ; « x box », « xbox one » et « xbox 360 » comptent pour Xbox |
| 74 | Mots non reconnus des dernières parties ajoutés après vérification : Streamers (FastGoodCuisine, Aziatomik, IbraTV, Greg Guillotin, HugoPosay, Nisqyy, Brawks), Applis du quotidien (Safari, Chrome, Firefox, App Store, Play Store, Calculatrice, Horloge, Photos, Appareil photo, Réglages), Animés (Shugo Chara, Kowloon Generic Romance, « docteur stone », « apothicaire »), Assassin's Creed III / Revelations / Rogue / Unity / Syndicate / Mirage, Capucine Anav, la Sorcière rouge, « bernois », « staff », « bouledogue », « middle part » ; correctif : un chiffre différent n'est plus toléré comme une faute (Assassin's Creed 3 ne compte plus pour le 2) |
| 75 | Natoo retirée des Streamers (elle est dans Streameuses & youtubeuses) ; Candidats de télé-réalité : Léa Mary et Ad Laurent |
| 76 | Playtest : Gouzou ajoutée à la liste des testeurs |
| 77 | Playtest : chaque testeur ne peut tester une catégorie qu'une fois (toutes phases), une case ne peut être prise que par une personne (plus de « retour quand même »), classement des testeurs par nombre de catégories testées |
| 78 | Playtest : bouton « ▶️ Jouer » qui ouvre le jeu (mode Solo) dans un nouvel onglet ; robot Discord Robergine (point du matin, accueil) |
| 79 | Solo : plus besoin d'ajouter un joueur, la partie se lance directement sur l'écran (avec le pseudo du playtest s'il est choisi) |

---

## 🗺️ Idées pour la suite

- [ ] Continuer à enrichir les catégories
- [x] Annoncer les enchères **à la voix** (« 7 ! », « stop ! ») — fait en v21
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
- Noms des Pokémon : liste tirée des données de [PokéAPI](https://github.com/PokeAPI/pokeapi) (BSD-3-Clause). Pokémon et les noms de personnages appartiennent à Nintendo / Game Freak / The Pokémon Company ; les autres noms de marques, œuvres et personnages cités dans les catégories appartiennent à leurs propriétaires respectifs. Le jeu n'utilise que leurs noms, sans image ni logo.
- Prénoms : générés à partir des listes de [faker-js](https://github.com/faker-js/faker) (MIT).
