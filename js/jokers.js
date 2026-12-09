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
  { id: "double",    emoji: "💥", name: "Mots doubles",        reveal: "choice",    desc: "Les points de la manche comptent double pour celui qui fait le défi (gain ou perte)." },
  { id: "ban",       emoji: "⛔", name: "Bannissement",        reveal: "now", target: true, desc: "Le joueur visé ne participe pas à cette manche (ni enchères, ni défi). Il peut voter." },
  { id: "theme",     emoji: "🌀", name: "Changement de thème", reveal: "now",       desc: "La catégorie tirée est remplacée par une autre, au hasard." },
  { id: "forced",    emoji: "👉", name: "Ce sera toi",         reveal: "now", target: true, desc: "Pas d'enchères : le joueur visé fait le défi et doit citer au moins 30 mots (les 3/4 de la liste si la catégorie est petite)." },
  { id: "chrono",    emoji: "⏱️", name: "Chrono raccourci",    reveal: "challenge", desc: "Le temps du défi est divisé par 2. Révélé au début du défi !" },
  { id: "bonus",     emoji: "⏳", name: "Temps bonus",         reveal: "challenge", desc: "Le temps du défi est doublé. Révélé au début du défi." },
  { id: "letter",    emoji: "🔤", name: "Lettre interdite",    reveal: "challenge", desc: "Une lettre est tirée au hasard : les mots qui commencent par elle ne comptent pas. Révélée au début du défi." },
  { id: "dupe",      emoji: "🚫", name: "Doublon puni",        reveal: "choice",    desc: "Chaque mot répété pendant le défi coûte −1 point à celui qui le fait." },
  { id: "thief",     emoji: "🕵️", name: "Voleur",              reveal: "choice",    desc: "Tu prends la moitié des points gagnés par celui qui fait le défi (sans effet si c'est toi qui le fais)." },
  { id: "freeze",    emoji: "🧊", name: "Gel",                 reveal: "end", target: true, desc: "Le score du joueur visé ne bouge pas pendant cette manche (ni gain, ni perte). Révélé à la fin." },
  { id: "insurance", emoji: "🩹", name: "Assurance",           reveal: "choice",    desc: "Si tu fais le défi et que tu échoues, tu ne perds que la moitié des points." },
  { id: "allin",     emoji: "🎲", name: "Double ou rien",      reveal: "choice",    desc: "Si tu fais le défi : réussite = points ×2, échec = perte ×2." },
  { id: "bet",       emoji: "💰", name: "Pari contre",         reveal: "choice",    desc: "Tu paries que celui qui fait le défi va échouer : s'il échoue, tu gagnes les points qu'il perd." },
  { id: "pick",      emoji: "🎯", name: "Catégorie au choix",  reveal: "now",       desc: "Tu choisis la catégorie de la manche parmi 3 propositions." },
  { id: "swap",      emoji: "🔀", name: "Échange",             reveal: "now", target: true, minRounds: 10, desc: "Tu échanges ton score avec celui du joueur visé." },
  { id: "steal",     emoji: "🃏", name: "Vol de joker",        reveal: "now", target: true, desc: "Tu prends le joker caché du joueur visé, sans savoir lequel c'est. Tu pourras l'utiliser à une prochaine manche." },
  { id: "shield",    emoji: "🛡️", name: "Bouclier",            reveal: "passive",   desc: "Passif : annule automatiquement le premier joker qui te vise." },
  { id: "mirror",    emoji: "🪞", name: "Miroir",              reveal: "passive",   desc: "Passif : renvoie automatiquement le premier joker qui te vise à celui qui l'a lancé." },
];
window.QALPG_JOKER = (id) => window.QALPG_JOKERS.find(j => j.id === id) || null;
