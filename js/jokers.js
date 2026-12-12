/*
 * Jokers : chaque joueur en reçoit un, tiré au hasard, en début de partie (un seul pour toute la partie).
 * Il peut l'activer pendant la phase « 🃏 Jokers », au début de n'importe quelle manche.
 *
 * Champs :
 *  - target  : le joker vise un autre joueur (à choisir)
 *  - reveal  : quand l'effet est montré à tout le monde
 *      "now"       annoncé dès l'activation
 *      "challenge" révélé au début du défi (chrono, lettre…)
 *      "choice"    le joueur choisit : annoncer tout de suite, ou surprise à la fin de la manche
 *      "end"       révélé à la fin de la manche (surprise)
 *      "passive"   ne s'active pas : se déclenche tout seul quand quelqu'un te vise
 *  - minRounds : distribué seulement si la partie compte au moins ce nombre de manches
 */
window.QALPG_JOKERS = [
  { id: "double",    emoji: "💥", name: "Mots doubles",        reveal: "choice",    desc: "Les points de la manche comptent double pour le joueur qui parle (gagnés ou perdus)." },
  { id: "ban",       emoji: "⛔", name: "Bannissement",        reveal: "now", target: true, desc: "Choisis un joueur : il ne joue pas cette manche." },
  { id: "theme",     emoji: "🌀", name: "Changement de thème", reveal: "now",       desc: "On change de catégorie." },
  { id: "forced",    emoji: "👉", name: "Ce sera toi",         reveal: "now", target: true, desc: "Choisis un joueur : pas d'enchères, il doit citer 30 mots." },
  { id: "chrono",    emoji: "⏱️", name: "Chrono raccourci",    reveal: "challenge", desc: "Le joueur qui parle n'a que la moitié du temps." },
  { id: "bonus",     emoji: "⏳", name: "Temps bonus",         reveal: "challenge", desc: "Le joueur qui parle a deux fois plus de temps." },
  { id: "letter",    emoji: "🔤", name: "Lettre interdite",    reveal: "challenge", desc: "Une lettre est tirée au hasard : les mots qui commencent par elle ne comptent pas." },
  { id: "dupe",      emoji: "🚫", name: "Doublon puni",        reveal: "choice",    desc: "Chaque mot répété fait perdre 1 point au joueur qui parle." },
  { id: "thief",     emoji: "🕵️", name: "Voleur",              reveal: "choice",    desc: "Si un autre joueur gagne des points, tu lui en prends la moitié." },
  { id: "freeze",    emoji: "🧊", name: "Gel",                 reveal: "end", target: true, desc: "Choisis un joueur : son score ne bouge pas cette manche." },
  { id: "insurance", emoji: "🩹", name: "Assurance",           reveal: "choice",    desc: "Si tu rates ton défi, tu ne perds que la moitié." },
  { id: "allin",     emoji: "🎲", name: "Double ou rien",      reveal: "choice",    desc: "Si c'est toi qui parles : réussi = points × 2, raté = perte × 2." },
  { id: "bet",       emoji: "💰", name: "Pari contre",         reveal: "choice",    desc: "Tu paries que le joueur qui parle va rater. S'il rate, tu gagnes ce qu'il perd." },
  { id: "pick",      emoji: "🎯", name: "Catégorie au choix",  reveal: "now",       desc: "Tu choisis la catégorie parmi 3." },
  { id: "swap",      emoji: "🔀", name: "Échange",             reveal: "now", target: true, minRounds: 10, desc: "Choisis un joueur : vous échangez vos scores." },
  { id: "steal",     emoji: "🃏", name: "Vol de joker",        reveal: "now", target: true, desc: "Choisis un joueur : tu lui prends son joker." },
  { id: "shield",    emoji: "🛡️", name: "Bouclier",            reveal: "passive",   desc: "Rien à faire : il bloque le premier joker lancé contre toi." },
  { id: "mirror",    emoji: "🪞", name: "Miroir",              reveal: "passive",   desc: "Rien à faire : le premier joker lancé contre toi revient à celui qui l'a lancé." },
];
window.QALPG_JOKER = (id) => window.QALPG_JOKERS.find(j => j.id === id) || null;
