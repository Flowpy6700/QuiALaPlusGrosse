/*
 * Écran hôte : c'est lui qui fait autorité sur la partie.
 * Il garde l'état, reçoit les actions des téléphones (PeerJS) et des joueurs locaux,
 * analyse les mots dits au micro et diffuse l'état à tout le monde.
 */
(function () {
  const { $, esc, uid, makeCode, renderInto, Sound, Listener, askMicPermission, Net } = window.QALPG;
  const M = window.QALPGMatcher;

  const LS_SETTINGS = "qalpg-settings";
  const LS_CUSTOM = "qalpg-custom-cats";
  const SS_STATE = "qalpg-host-state";

  /* ===================== État ===================== */
  const defaults = { rounds: 5, duration: 60, bidTime: 20, disabled: [], adultOn: [], jokers: true, voiceBids: true, mode: "classic" };
  const settings = Object.assign({}, defaults, safeJSON(localStorage.getItem(LS_SETTINGS)) || {});
  // Migration (v8) : on mémorise désormais les catégories DÉCOCHÉES, pour que les nouvelles
  // catégories ajoutées dans une mise à jour soient cochées d'office.
  if (settings.enabled !== undefined) { delete settings.enabled; settings.disabled = []; }
  if (!Array.isArray(settings.disabled)) settings.disabled = [];
  if (!Array.isArray(settings.adultOn)) settings.adultOn = [];
  let customCats = safeJSON(localStorage.getItem(LS_CUSTOM)) || [];

  const S = {
    code: null,
    phase: "lobby",       // lobby | draw | bidding | countdown | challenge | review | roundEnd | gameEnd
    players: [],          // {id, name, score, local, connected}
    round: 0,
    totalRounds: settings.rounds,
    duration: settings.duration,
    usedCats: [],
    category: null,       // {id, name, emoji}
    order: [],            // ordre de parole de la manche
    currentBidder: null,
    highestBid: 0,
    highestBidder: null,
    passed: [],
    bidRemaining: null,
    challenger: null,
    target: 0,
    countdown: 0,
    remaining: 0,
    found: [],            // {word, said, removed}
    rejected: [],         // {w, votes:{pid:bool}, forced:null|true|false}
    dupes: 0,
    interim: "",
    heard: [],            // phrases entendues (transcription)
    micState: "",
    lastEvent: null,      // {type, word, at} pour les animations
    result: null,
    // jokers (informations publiques ; la main de chacun reste privée, voir `hand`)
    jkHolders: [],        // joueurs qui ont encore un joker
    jkDeciders: [],       // joueurs qui doivent décider pendant la phase jokers
    jkDecided: [],
    jkRemaining: 0,
    announce: [],         // annonces de jokers de la manche
    notes: [],            // effets révélés au début du défi (chrono, lettre…)
    banned: [],
    letter: null,         // lettre interdite (révélée au début du défi)
    letterHits: [],
    curDuration: 60,      // durée du défi de cette manche (après jokers)
    pickBy: null, pickOptions: [], pickRemaining: 0,
    // modes de jeu
    mode: "classic",      // classic | duo (enchères par équipe) | race (2 équipes en même temps) | coop
    speakers: [],         // joueurs qui parlent pendant le défi (1 en classique, l'équipe en duo, tout le monde en coop / race)
    flushed: [],          // téléphones qui ont fini d'envoyer leurs derniers mots
    teamScores: { A: 0, B: 0 },
    coopTotal: 0,
  };

  let index = null;             // index du dictionnaire de la catégorie en cours
  let bidEndAt = 0, endAt = 0;
  let peer = null, netStatus = "off";
  const conns = new Map();      // playerId -> connexion
  let listener = null;
  let timers = [];

  /* ===================== Jokers (état privé) ===================== */
  const JK = window.QALPG_JOKER;
  let hand = {};                // pid -> id du joker encore en main (privé : chacun ne voit que le sien)
  let jkActs = [];              // jokers activés pendant la phase en cours, dans l'ordre
  let mods = null;              // effets de la manche
  let jkEndAt = 0, pickEndAt = 0;
  let currentCat = null;
  const JOKER_PHASE_MS = 15000;
  function newMods() {
    return { double: [], dupe: [], thief: [], freeze: [], insurance: [], allin: [], bet: [], chrono: [], bonus: [], letter: [], forced: null };
  }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function jokerPool() { return window.QALPG_JOKERS.filter(j => !j.minRounds || S.totalRounds >= j.minRounds).map(j => j.id); }
  function dealJokers() {
    hand = {};
    if (!settings.jokers) return;
    let bag = [];
    for (const p of S.players) { if (!bag.length) bag = shuffle(jokerPool()); hand[p.id] = bag.pop(); }
  }
  /** Joueur arrivé en cours de partie : il reçoit aussi un joker. */
  function giveJoker(pid) {
    if (!settings.jokers || S.phase === "lobby" || pid in hand) return;
    const pool = jokerPool(); hand[pid] = pool[Math.floor(Math.random() * pool.length)];
  }
  const isPassive = (id) => (JK(id) || {}).reveal === "passive";

  function safeJSON(s) { try { return JSON.parse(s); } catch (_) { return null; } }
  function allCats() { return window.QALPG_CATEGORIES.concat(customCats); }
  // Pack 🔞 Adulte : décoché par défaut (opt-in), il faut le cocher volontairement.
  const ADULT = new Set(((window.QALPG_PACKS || []).find(p => p.id === "adulte") || { cats: [] }).cats);
  const isEnabled = (id) => ADULT.has(id) ? settings.adultOn.includes(id) : !settings.disabled.includes(id);
  function enabledCats() { return allCats().filter(c => isEnabled(c.id)); }
  function saveSettings() { localStorage.setItem(LS_SETTINGS, JSON.stringify(settings)); }
  function setEnabled(ids, on) {
    const set = new Set(settings.disabled), adult = new Set(settings.adultOn);
    ids.forEach(id => {
      if (ADULT.has(id)) on ? adult.add(id) : adult.delete(id);
      else on ? set.delete(id) : set.add(id);
    });
    settings.disabled = [...set];
    settings.adultOn = [...adult];
    saveSettings();
  }
  /** Packs avec leurs catégories réelles (catégories sans pack -> Divers, perso -> Mes catégories). */
  function packsWithCats() {
    const all = allCats();
    const byId = new Map(all.map(c => [c.id, c]));
    const placed = new Set();
    const packs = (window.QALPG_PACKS || []).map(p => {
      const cats = p.custom ? customCats.slice() : p.cats.map(id => byId.get(id)).filter(Boolean);
      cats.forEach(c => placed.add(c.id));
      return Object.assign({}, p, { list: cats });
    });
    const orphans = all.filter(c => !placed.has(c.id));
    if (orphans.length) {
      let divers = packs.find(p => p.id === "divers");
      if (!divers) { divers = { id: "divers", name: "Divers", emoji: "🎲", list: [] }; packs.push(divers); }
      divers.list = divers.list.concat(orphans);
    }
    return packs.filter(p => p.list.length);
  }
  const sizeCache = new Map();
  function catSize(c) {
    const k = c.id + "|" + c.words.length;
    if (!sizeCache.has(k)) sizeCache.set(k, M.buildIndex(c).size);
    return sizeCache.get(k);
  }
  const P = (id) => S.players.find(p => p.id === id);

  /* ----- Modes de jeu et équipes ----- */
  const MODES = {
    classic: { name: "🍆 Classique", desc: "Enchères, un joueur relève le défi" },
    duo: { name: "⚔️ Duo — enchères", desc: "2 équipes surenchérissent, l'équipe gagnante parle à deux (liste commune)" },
    race: { name: "🏁 Duo — en même temps", desc: "Les 2 équipes parlent en même temps, chacune sa liste : l'équipe qui a le plus de points gagne" },
    coop: { name: "🤝 Coop", desc: "3 joueurs max, tous ensemble sur une liste commune : battez votre record" },
    solo: { name: "🎯 Solo", desc: "Tout seul : un max de mots dans la catégorie, bats ton record" },
  };
  const TEAMS = { A: { name: "Équipe Rouge", emoji: "🔴" }, B: { name: "Équipe Bleue", emoji: "🔵" } };
  // nombre maximum de joueurs par mode (le Classique n'a pas de limite)
  const MODE_MAX = { coop: 3, duo: 4, race: 4, solo: 1 };
  // Solo = même déroulement que la Coop (pas d'enchères, une liste, un record à battre), avec ses propres records
  const isCoop = () => S.mode === "coop" || S.mode === "solo";
  const isCoopRes = (r) => !!r && (r.mode === "coop" || r.mode === "solo");
  const maxOf = (mode) => MODE_MAX[mode] || Infinity;
  const LS_COOP = "qalpg-coop-records";
  const coopRecords = safeJSON(localStorage.getItem(LS_COOP)) || {};
  const LS_SOLO = "qalpg-solo-records";
  const soloRecords = safeJSON(localStorage.getItem(LS_SOLO)) || {};
  const recStore = () => S.mode === "solo" ? soloRecords : coopRecords;
  const saveRecStore = () => S.mode === "solo" ? localStorage.setItem(LS_SOLO, JSON.stringify(soloRecords)) : localStorage.setItem(LS_COOP, JSON.stringify(coopRecords));
  const onKey = (catId) => (S.mode === "solo" ? "solo|" : "") + catId;   // catId -> nombre (ancien format) ou { count, names, at }
  const recCount = (r) => !r ? 0 : typeof r === "number" ? r : r.count || 0;
  const recNames = (r) => r && typeof r === "object" ? r.names || "" : "";

  /* ---------- Records coop en ligne (même base Supabase que le Défi du jour) ---------- */
  const CFG = window.QALPG_DAILY_CONFIG || {};
  const REC_API = CFG.supabaseUrl && CFG.supabaseKey ? CFG.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/coop_records" : "";
  const recHeaders = () => ({ apikey: CFG.supabaseKey, Authorization: "Bearer " + CFG.supabaseKey, "Content-Type": "application/json" });
  const onlineRec = {};                 // catId -> { count, names, created_at } | null (aucun) ; absent = pas encore chargé
  const isBuiltinCat = (id) => window.QALPG_CATEGORIES.some(c => c.id === id);   // les catégories perso restent locales
  function deviceId() {
    let d = localStorage.getItem("qalpg-device");
    if (!d) { d = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)); localStorage.setItem("qalpg-device", d); }
    return d;
  }
  async function fetchCoopRecord(catId) {
    if (!REC_API || !isBuiltinCat(catId)) return;
    const solo = S.mode === "solo", key = onKey(catId);
    try {
      const url = solo ? `${GAME_API}?select=count,names,created_at&mode=eq.solo&category=eq.${encodeURIComponent(catId)}&order=count.desc,created_at.asc&limit=1`
        : `${REC_API}?select=count,names,created_at&category=eq.${encodeURIComponent(catId)}&order=count.desc,created_at.asc&limit=1`;
      const res = await fetch(url, { headers: recHeaders() });
      if (!res.ok) return;
      const rows = await res.json();
      onlineRec[key] = rows[0] || null;
      // chargé pendant le décompte ou le défi : on met l'objectif à jour
      if (isCoop() && S.category && S.category.id === catId && ["countdown", "challenge"].includes(S.phase)) { setCoopTarget(); update(); }
    } catch (_) {}
  }
  async function saveCoopRecordOnline(catId, count, names, players) {
    if (!REC_API || !isBuiltinCat(catId) || count < 1) return false;
    try {
      const res = await fetch(REC_API, { method: "POST", headers: Object.assign(recHeaders(), { Prefer: "return=minimal" }),
        body: JSON.stringify({ category: catId, count: Math.min(count, 500), names: names.slice(0, 120) || "?", players: Math.max(1, Math.min(3, players)), device: deviceId() }) });
      if (res.ok) onlineRec[catId] = { count, names, created_at: new Date().toISOString() };
      return res.ok;
    } catch (_) { return false; }
  }
  /* ---------- Scores de toutes les manches (page Records : classique, duo, coop…) ---------- */
  const GAME_API = CFG.supabaseUrl && CFG.supabaseKey ? CFG.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/game_records" : "";
  const MODE_DB = { classic: "classique", duo: "duo", race: "race", coop: "coop", solo: "solo" };
  function saveGameRecord(count, names, players, team) {
    if (!GAME_API || !S.category || !isBuiltinCat(S.category.id) || !(count >= 1) || !MODE_DB[S.mode]) return Promise.resolve(false);
    const body = { mode: MODE_DB[S.mode], category: S.category.id, count: Math.min(count, 500),
      duration: Math.max(5, Math.min(600, S.curDuration || S.duration || 60)), names: String(names || "?").slice(0, 120),
      players: Math.max(1, Math.min(20, players || 1)), team: team || null, device: deviceId() };
    return fetch(GAME_API, { method: "POST", headers: Object.assign(recHeaders(), { Prefer: "return=minimal" }), body: JSON.stringify(body) }).then(r => r.ok).catch(() => false);
  }
  /* ---------- Mots non reconnus : envoyés en ligne pour améliorer les listes ----------
     Seulement la catégorie et le texte écrit par la reconnaissance vocale (pas de pseudo). */
  const MISS_API = CFG.supabaseUrl && CFG.supabaseKey ? CFG.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/missed_words" : "";
  function noteMissRuns(res, from) {
    const at = res.unknownAt || [], toks = res.tokens || [];
    if (!S.missRuns) S.missRuns = [];
    let run = [];
    const flush = () => { if (run.length >= 2 && S.missRuns.length < 30) S.missRuns.push(run.join(" ")); run = []; };
    for (let j = 0; j < at.length; j++) {
      if (at[j] < from) continue;
      if (run.length && at[j] !== at[j - 1] + 1) flush();
      run.push(toks[at[j]]);
    }
    flush();
  }
  function logMisses() {
    if (!MISS_API || !S.category || !isBuiltinCat(S.category.id)) return;
    const rows = [], seen = new Set();
    const push = (said, valid) => {
      said = String(said || "").trim().slice(0, 80);
      if (!said || seen.has(said) || rows.length >= 40) return;
      seen.add(said); rows.push({ cat: S.category.id, said, valid, device: deviceId() });
    };
    for (const r of S.rejected) push(r.w, isAccepted(r));
    for (const w of S.missRuns || []) push(w, false);
    if (!rows.length) return;
    fetch(MISS_API, { method: "POST", headers: Object.assign(recHeaders(), { Prefer: "return=minimal" }), body: JSON.stringify(rows) }).catch(() => {});
  }
  /** Record à battre : le meilleur entre celui de ce PC et le record en ligne. */
  function setCoopTarget() {
    const id = S.category.id, loc = recStore()[id], on = onlineRec[onKey(id)];
    if (on && on.count >= recCount(loc)) { S.target = on.count; S.recordBy = on.names; S.recordOnline = true; }
    else { S.target = recCount(loc); S.recordBy = recNames(loc); S.recordOnline = false; }
  }
  const isTeamMode = () => S.mode === "duo" || S.mode === "race";
  const isTeamId = (id) => id === "A" || id === "B";
  const teamLabel = (t) => TEAMS[t] ? `${TEAMS[t].emoji} ${TEAMS[t].name}` : "?";
  const nameOf = (id) => isTeamId(id) ? teamLabel(id) : id === "coop" ? "L'équipe" : id === "solo" ? ((S.players.find(isActive) || {}).name || "Solo") : id === "race" ? "Les deux équipes" : (P(id) || {}).name || "?";
  /** Joueurs (actifs) derrière une clé : un joueur, une équipe, ou tout le monde. */
  const members = (key) => isTeamId(key) ? S.players.filter(p => p.team === key && isActive(p)).map(p => p.id)
    : (key === "coop" || key === "race" || key === "solo") ? S.players.filter(isActive).map(p => p.id) : [key];
  /** Qui enchérit pour ce joueur : lui-même, ou son équipe en duo. */
  const bidKey = (pid) => S.mode === "duo" ? (P(pid) || {}).team : pid;
  /** Liste de mots d'un joueur pendant le défi : une par équipe en « race », une seule sinon. */
  const groupOf = (pid) => S.mode === "race" ? ((P(pid) || {}).team || "A") : "main";
  const groups = () => S.mode === "race" ? ["A", "B"] : ["main"];
  const isSpeaker = (pid) => (S.speakers || []).includes(pid);
  const speakersOnHostMic = () => (S.speakers || []).filter(id => hostMic(P(id)));
  const chipIcon = (id) => isTeamId(id) ? TEAMS[id].emoji : P(id)?.local ? "🖥️" : "📱";
  function smallerTeam() {
    const n = (t) => S.players.filter(p => p.team === t).length;
    return n("A") <= n("B") ? "A" : "B";
  }
  // Un joueur sur téléphone qui change d'appli perd la connexion quelques secondes :
  // on le considère encore « là » pendant GRACE_MS, le temps qu'il revienne.
  const GRACE_MS = 45000;
  // joueur qui parle dans le micro de l'écran principal : joueur local, ou joueur sur téléphone passé en « micro de l'écran » (secours iPhone)
  const hostMic = (p) => !!(p && (p.local || p.hostMic));
  const isActive = (p) => p.local || p.connected || (p.lostAt > 0 && Date.now() - p.lostAt < GRACE_MS);
  const isReconnecting = (p) => !p.local && !p.connected && p.lostAt > 0 && Date.now() - p.lostAt < GRACE_MS;
  function later(fn, ms) { const t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  /* ===================== Diffusion ===================== */
  function publicState() {
    const s = Object.assign({}, S);
    if (S.phase === "draw") s.category = null; // suspense
    s.jkHolders = Object.keys(hand).filter(id => hand[id]);
    return s;
  }
  let broadcastQueued = false;
  function update() {
    if (broadcastQueued) return;
    broadcastQueued = true;
    queueMicrotask(() => {
      broadcastQueued = false;
      const s = publicState();
      for (const [pid, c] of conns) {
        if (c.open) { try { c.send({ t: "state", s, you: pid, joker: hand[pid] || null }); } catch (_) {} }
      }
      render();
      persist();
    });
  }
  function persist() {
    try {
      sessionStorage.setItem(SS_STATE, JSON.stringify({
        code: S.code, players: S.players, round: S.round, totalRounds: S.totalRounds, usedCats: S.usedCats, hand,
      }));
    } catch (_) {}
  }
  function restore() {
    const saved = safeJSON(sessionStorage.getItem(SS_STATE));
    if (!saved) return;
    S.code = saved.code || null;
    S.players = (saved.players || []).map(p => Object.assign(p, { connected: false }));
    S.round = saved.round || 0;
    S.totalRounds = saved.totalRounds || settings.rounds;
    S.usedCats = saved.usedCats || [];
    hand = saved.hand || {};
  }

  /* ===================== Réseau ===================== */
  function openRoom() {
    if (!S.code) S.code = makeCode();
    if (!Net.available()) { netStatus = "unavailable"; renderJoin(); return; }
    netStatus = "connecting"; renderJoin();
    try { peer && peer.destroy(); } catch (_) {}
    peer = new window.Peer(Net.peerId(S.code), { debug: 1 });
    peer.on("open", () => { netStatus = "online"; renderJoin(); });
    peer.on("error", (e) => {
      if (e.type === "unavailable-id") { S.code = makeCode(); openRoom(); return; }
      if (e.type === "peer-unavailable") return;
      console.warn("PeerJS", e.type, e);
      netStatus = "error:" + e.type; renderJoin();
    });
    peer.on("disconnected", () => {
      netStatus = "connecting"; renderJoin();
      setTimeout(() => { try { if (peer && !peer.destroyed) peer.reconnect(); } catch (_) {} }, 1500);
    });
    peer.on("connection", (conn) => {
      conn.on("data", (msg) => { conn.lastRx = Date.now(); onMessage(conn, msg); });
      conn.on("close", () => onClose(conn));
      conn.on("error", () => onClose(conn));
    });
  }

  function onClose(conn) {
    if (!conn.pid) return;
    if (conns.get(conn.pid) === conn) {
      conns.delete(conn.pid);
      const p = P(conn.pid);
      if (p) { p.connected = false; p.lostAt = Date.now(); update(); }
    }
  }

  function uniqueName(name, exceptId) {
    let base = String(name || "Joueur").trim().slice(0, 20) || "Joueur";
    let n = base, i = 2;
    while (S.players.some(p => p.id !== exceptId && p.name.toLowerCase() === n.toLowerCase())) n = base + " " + (i++);
    return n;
  }

  function onMessage(conn, msg) {
    if (!msg || typeof msg !== "object") return;
    if (msg.t === "hello") {
      let p = msg.pid && P(msg.pid);
      if (p && !p.local) {
        p.connected = true; p.lostAt = 0;
        if (msg.name && msg.name !== p.name) p.name = uniqueName(msg.name, p.id);
      } else {
        if (S.players.length >= maxOf(S.mode)) {
          // partie complète pour ce mode (coop : 3, duo : 4)
          try { conn.send({ t: "full", max: maxOf(S.mode), mode: MODES[S.mode].name }); } catch (_) {}
          setTimeout(() => { try { conn.close(); } catch (_) {} }, 300);
          return;
        }
        p = { id: uid(), name: uniqueName(msg.name), score: 0, local: false, connected: true };
        if (isTeamMode()) p.team = smallerTeam();
        S.players.push(p);
        giveJoker(p.id);
        Sound.play("join");
      }
      const old = conns.get(p.id);
      if (old && old !== conn) {
        // ancienne connexion du même joueur : s'il s'agit d'un autre onglet encore ouvert, on lui dit de s'effacer
        try { if (old.open) old.send({ t: "replaced" }); } catch (_) {}
        setTimeout(() => { try { old.close(); } catch (_) {} }, 300);
      }
      conn.pid = p.id;
      conns.set(p.id, conn);
      conn.send({ t: "welcome", pid: p.id, name: p.name });
      update();
      return;
    }
    if (msg.t === "ping") { conn.pinging = true; try { conn.send({ t: "pong" }); } catch (_) {} return; }
    const pid = conn.pid;
    if (!pid || !P(pid)) return;
    switch (msg.t) {
      case "rename": { const p = P(pid); p.name = uniqueName(msg.name, pid); update(); break; }
      case "bid": if (sameTurn(msg.seq)) placeBid(bidKey(pid), Number(msg.value)); break;
      case "pass": if (sameTurn(msg.seq)) pass(bidKey(pid)); break;
      case "speech":
        if (S.phase === "bidding" && bidKey(pid) === S.currentBidder && S.voiceBids) { voiceBid(S.currentBidder, msg.text, msg.alts); break; }
        if (isSpeaker(pid) && !P(pid).hostMic && (S.phase === "challenge" || S.phase === "finishing")) handleSpeech(msg.text, msg.alts, pid, groupOf(pid));
        break;
      case "interim":
        if (S.phase === "bidding" && bidKey(pid) === S.currentBidder) { S.bidHeard = String(msg.text || "").slice(0, 80); update(); break; }
        if (isSpeaker(pid) && (S.phase === "challenge" || S.phase === "finishing")) {
          S.interim = (S.speakers.length > 1 ? P(pid).name + " : " : "") + String(msg.text || "").slice(0, 200);
          if (!P(pid).hostMic) handleInterim(msg.text, pid, groupOf(pid));
          update();
        }
        break;
      case "mic":
        if (isSpeaker(pid) && !P(pid).hostMic) {
          S.micState = String(msg.state || "");
          // reconnaissance refusée sur le téléphone pendant le défi : l'écran principal prend le relais automatiquement
          if (S.micState.startsWith("denied") && ["countdown", "challenge"].includes(S.phase)) setHostMic(pid, true, true);
          update();
        }
        break;
      case "hostMic": setHostMic(pid, !!msg.on); break;
      case "vote": vote(pid, msg.w, msg.yes, msg.g); break;
      case "done": if (isSpeaker(pid) && S.phase === "challenge" && (S.mode === "classic" || S.mode === "duo")) endChallenge(); break;
      case "flushed": if (isSpeaker(pid)) { if (!S.flushed.includes(pid)) S.flushed.push(pid); checkFlushed(); } break;
      case "joker": onJoker(pid, !!msg.use, msg.target, !!msg.announce); break;
      case "pickCat": onPick(pid, msg.id); break;
    }
  }

  /* ===================== Joueurs ===================== */
  function addLocal(name) {
    if (!name.trim()) return;
    if (S.players.length >= maxOf(S.mode)) { alert(`${MODES[S.mode].name} : ${maxOf(S.mode)} joueurs maximum.`); return; }
    const np = { id: uid(), name: uniqueName(name), score: 0, local: true, connected: true };
    if (isTeamMode()) np.team = smallerTeam();
    S.players.push(np);
    giveJoker(np.id);
    Sound.play("join");
    update();
  }
  /** Bascule un joueur sur téléphone vers le micro de l'écran principal (ou le remet sur son téléphone). */
  function setHostMic(pid, on, auto) {
    const p = P(pid);
    if (!p || p.local) return;
    p.hostMic = !!on;
    const live = isSpeaker(pid) && ["countdown", "challenge"].includes(S.phase);
    if (on) {
      if (auto) S.notes = (S.notes || []).concat(`🖥️ Le micro du téléphone de ${p.name} est refusé : il/elle parle maintenant dans le micro de l'écran principal`);
      if (live) { S.micState = ""; startLocalMic(); }
    } else if (live) { stopLocalMic(); S.micState = ""; }
    update();
  }
  function removePlayer(id) {
    const c = conns.get(id);
    if (c) { try { c.send({ t: "kicked" }); } catch (_) {} setTimeout(() => { try { c.close(); } catch (_) {} }, 300); conns.delete(id); }
    S.players = S.players.filter(p => p.id !== id);
    update();
  }

  /* ===================== Déroulement ===================== */
  function startGame(resume) {
    readSettings();
    if (!enabledCats().length) { alert("Coche au moins une catégorie (ou un pack) pour lancer la partie."); return; }
    let ready = S.players.filter(isActive);
    S.mode = MODES[settings.mode] ? settings.mode : "classic";
    // Solo sans joueur : on joue directement sur cet écran (pseudo du playtest s'il est connu)
    if (S.mode === "solo" && !ready.length) {
      let name = "";
      try { name = localStorage.getItem("qalpg-playtest-pseudo") || ""; } catch (e) {}
      addLocal(name || "Joueur");
      ready = S.players.filter(isActive);
    }
    if (isCoop()) {
      if (!ready.length) { alert("Ajoute au moins un joueur pour lancer la partie."); return; }
    } else if (ready.length < 2) { alert("Il faut au moins 2 joueurs (locaux ou connectés) pour lancer la partie."); return; }
    if (ready.length > maxOf(S.mode)) { alert(`${MODES[S.mode].name} : ${maxOf(S.mode)} joueurs maximum (retire des joueurs avec ✖).`); return; }
    if (isTeamMode()) {
      S.players.forEach(p => { if (!isTeamId(p.team)) p.team = smallerTeam(); });
      if (!ready.some(p => p.team === "A") || !ready.some(p => p.team === "B")) {
        alert("Il faut au moins un joueur dans chaque équipe (clique sur 🔴 / 🔵 à côté des joueurs pour les répartir)."); return;
      }
    }
    if (!resume) {
      S.round = 0; S.usedCats = [];
      S.players.forEach(p => p.score = 0);
      S.teamScores = { A: 0, B: 0 }; S.coopTotal = 0;
    }
    S.totalRounds = settings.rounds;
    S.duration = settings.duration;
    S.voiceBids = settings.voiceBids !== false;
    if (S.mode !== "classic") hand = {};           // jokers : mode classique seulement
    else if (!resume) dealJokers();
    else if (settings.jokers) S.players.forEach(p => { if (!(p.id in hand)) { const pool = jokerPool(); hand[p.id] = pool[Math.floor(Math.random() * pool.length)]; } });
    else hand = {};
    nextRound();
  }

  function pickCategory() {
    let pool = enabledCats().filter(c => !S.usedCats.includes(c.id));
    if (!pool.length) { S.usedCats = []; pool = enabledCats(); }
    const c = pool[Math.floor(Math.random() * pool.length)];
    S.usedCats.push(c.id);
    return c;
  }

  function nextRound() {
    clearTimers();
    stopLocalMic();
    const active = S.players.filter(isActive);
    if (active.length < (isCoop() ? 1 : 2) || (isTeamMode() && !(members("A").length && members("B").length))) {
      alert("Plus assez de joueurs connectés. Retour au salon."); goLobby(); return;
    }
    S.round++;
    setCategory(pickCategory());
    // ordre de parole : on décale le premier joueur à chaque manche
    const start = (S.round - 1) % active.length;
    S.order = active.slice(start).concat(active.slice(0, start)).map(p => p.id);
    if (S.mode === "duo") S.order = S.round % 2 ? ["A", "B"] : ["B", "A"];   // en duo, ce sont les équipes qui enchérissent
    S.speakers = []; S.flushed = [];
    S.passed = []; S.highestBid = 0; S.highestBidder = null; S.currentBidder = null;
    S.challenger = null; S.target = 0; S.found = []; S.rejected = []; S.dupes = 0; early.clear();
    S.interim = ""; S.heard = []; S.missRuns = []; S.result = null; S.lastEvent = null; S.micState = ""; S.goalPlayed = false; S.recordPlayed = false; S.recordAt = 0;
    S.announce = []; S.notes = []; S.banned = []; S.letter = null; S.letterHits = [];
    S.jkDeciders = []; S.jkDecided = []; S.pickBy = null; S.pickOptions = [];
    S.curDuration = S.duration;
    mods = newMods(); jkActs = [];
    S.phase = "draw";
    update();
    later(afterDraw, 2600);
  }

  function setCategory(cat) {
    currentCat = cat;
    index = M.buildIndex(cat);
    S.category = { id: cat.id, name: cat.name, emoji: cat.emoji || "🎯", size: index.size };
    if (isCoop()) fetchCoopRecord(cat.id);
    if (!S.usedCats.includes(cat.id)) S.usedCats.push(cat.id);
  }

  /* ===================== Phase jokers ===================== */
  function afterDraw() {
    const deciders = settings.jokers ? S.order.filter(id => hand[id] && !isPassive(hand[id])) : [];
    if (!deciders.length) { startBidding(); return; }
    S.phase = "jokers";
    S.jkDeciders = deciders; S.jkDecided = [];
    jkEndAt = Date.now() + JOKER_PHASE_MS; S.jkRemaining = JOKER_PHASE_MS / 1000;
    Sound.play("bid");
    update();
  }

  function onJoker(pid, use, target, announce) {
    if (S.phase !== "jokers" || !S.jkDeciders.includes(pid) || S.jkDecided.includes(pid)) return;
    const id = hand[pid];
    if (!id || isPassive(id)) return;
    if (use) {
      const def = JK(id);
      if (def.target) {
        const t = P(target);
        if (!t || target === pid) return;
        if ((id === "ban" || id === "forced" || id === "freeze") && !S.order.includes(target)) return;
      }
      jkActs.push({ by: pid, id, target: def.target ? target : null, announce: def.reveal === "choice" ? !!announce : def.reveal === "now" });
      hand[pid] = null;  // joker consommé
      Sound.play("join");
    }
    S.jkDecided.push(pid);
    update();
    if (S.jkDeciders.every(id => S.jkDecided.includes(id))) later(resolveJokers, 700);
  }

  function resolveJokers() {
    if (S.phase !== "jokers") return;
    const n = (id) => nameOf(id);
    const ann = S.announce;
    const refund = (a) => { if (!hand[a.by]) hand[a.by] = a.id; };
    let catChanged = false, picker = null;
    for (const a of jkActs) {
      const def = JK(a.id);
      let by = a.by, target = a.target, mirrored = false;
      if (def.target) {
        const th = hand[target];
        if (th === "shield") {
          hand[target] = null;
          ann.push(`🛡️ ${n(target)} avait un Bouclier : le joker « ${def.emoji} ${def.name} » de ${n(by)} est annulé !`);
          continue;
        }
        if (th === "mirror") {
          hand[target] = null; mirrored = true;
          ann.push(`🪞 ${n(target)} avait un Miroir : le joker « ${def.emoji} ${def.name} » se retourne contre ${n(by)} !`);
          [by, target] = [target, by];
        }
      }
      switch (a.id) {
        case "ban":
          if (!S.banned.includes(target)) S.banned.push(target);
          ann.push(`⛔ ${n(target)} est banni(e) de cette manche${mirrored ? "" : ` par ${n(by)}`} !`);
          break;
        case "forced":
          if (mods.forced) { refund(a); break; }
          mods.forced = { by, target };
          ann.push(`👉 Ce sera toi ! ${n(target)} doit faire le défi${mirrored ? "" : ` (désigné par ${n(by)})`}`);
          break;
        case "theme": {
          if (catChanged) { refund(a); break; }
          catChanged = true;
          setCategory(pickCategory());
          ann.push(`🌀 ${n(by)} change de thème ! Nouvelle catégorie : ${S.category.emoji} ${S.category.name}`);
          break;
        }
        case "pick":
          if (picker) { refund(a); break; }
          picker = by;
          ann.push(`🎯 ${n(by)} choisit la catégorie de la manche !`);
          break;
        case "swap": {
          if (mirrored) { ann.push(`🔀 L'échange de scores n'a pas lieu.`); break; }
          const A = P(by), B = P(target); if (!A || !B) break;
          ann.push(`🔀 ${n(by)} échange son score avec ${n(target)} ! (${A.score} ↔ ${B.score})`);
          [A.score, B.score] = [B.score, A.score];
          break;
        }
        case "steal":
          if (hand[target]) { hand[by] = hand[target]; hand[target] = null; ann.push(`🃏 ${n(by)} vole le joker de ${n(target)} !`); }
          else ann.push(`🃏 ${n(by)} veut voler le joker de ${n(target)}… mais il n'en a plus !`);
          break;
        case "chrono": case "bonus": case "letter":
          mods[a.id].push(by);
          break;
        case "freeze":
          mods.freeze.push({ by, target });
          break;
        default: // double, dupe, thief, insurance, allin, bet
          mods[a.id].push(by);
          if (a.announce) ann.push(`${def.emoji} ${n(by)} active « ${def.name} » !`);
      }
    }
    if (mods.forced) S.banned = S.banned.filter(id => id !== mods.forced.target);
    if (!mods.forced && S.order.every(id => S.banned.includes(id))) {
      S.banned = [];
      ann.push("😅 Tout le monde est banni… donc personne ne l'est !");
    }
    if (picker) startPick(picker);
    else showReveal();
  }

  function startPick(pid) {
    const pool = shuffle(enabledCats().filter(c => !S.usedCats.includes(c.id) || c.id === S.category.id));
    const opts = (pool.length >= 3 ? pool : shuffle(enabledCats())).slice(0, 3);
    S.phase = "pick"; S.pickBy = pid;
    S.pickOptions = opts.map(c => ({ id: c.id, name: c.name, emoji: c.emoji || "🎯" }));
    pickEndAt = Date.now() + 15000; S.pickRemaining = 15;
    update();
  }
  function onPick(pid, catId) {
    if (S.phase !== "pick" || (pid !== S.pickBy && pid !== "host")) return;
    const opt = S.pickOptions.find(o => o.id === catId);
    const cat = opt && allCats().find(c => c.id === opt.id);
    if (!cat) return;
    setCategory(cat);
    const line = `🎯 ${nameOf(S.pickBy)} choisit la catégorie : ${S.category.emoji} ${S.category.name}`;
    const i = S.announce.indexOf(`🎯 ${nameOf(S.pickBy)} choisit la catégorie de la manche !`);
    if (i >= 0) S.announce[i] = line; else S.announce.push(line);
    showReveal();
  }

  function showReveal() {
    if (!S.announce.length) { proceedRound(); return; }
    S.phase = "jokerReveal";
    Sound.play("joker");
    update();
    later(proceedRound, Math.min(10000, 3000 + 1800 * S.announce.length));
  }

  function proceedRound() {
    if (!["jokers", "pick", "jokerReveal"].includes(S.phase)) return;
    clearTimers();
    if (mods.forced && P(mods.forced.target)) {
      // « Ce sera toi » : pas d'enchères, objectif imposé
      S.highestBid = Math.max(1, Math.min(30, Math.ceil((S.category.size || 40) * 0.75)));
      S.highestBidder = mods.forced.target;
      startCountdown(mods.forced.target);
      return;
    }
    startBidding();
  }

  function startBidding() {
    // coop et « en même temps » : pas d'enchères, tout le monde parle
    if (isCoop() || S.mode === "race") { startCountdown(S.mode); return; }
    S.order = S.order.filter(id => !S.banned.includes(id));
    S.phase = "bidding";
    setBidder(S.order[0]);
  }

  /** Lettre interdite : une lettre fréquente dans la catégorie (pour que le joker ait un vrai effet). */
  function pickLetter() {
    const counts = {}; let total = 0;
    for (const e of String((currentCat && currentCat.words) || "").split(/[,\n]+/)) {
      const w = M.normalize(e.split("/")[0]);
      if (w && /[a-z]/.test(w[0])) { counts[w[0]] = (counts[w[0]] || 0) + 1; total++; }
    }
    const ok = Object.keys(counts).filter(l => counts[l] >= Math.max(2, total * 0.04));
    const list = ok.length ? ok : Object.keys(counts);
    return list.length ? list[Math.floor(Math.random() * list.length)] : "e";
  }

  function setBidder(pid) {
    S.currentBidder = pid; S.bidHeard = ""; S.voiceMsg = null;
    S.turnSeq = (S.turnSeq || 0) + 1; turnAt = Date.now(); hostTakeover = false;   // chaque tour a son numéro : un clic d'un tour précédent est ignoré
    const p = P(pid);
    if (S.voiceBids && members(pid).some(id => hostMic(P(id)))) startLocalMic();   // joueur sur l'écran principal : le micro du PC écoute son annonce
    if (settings.bidTime > 0) { bidEndAt = Date.now() + settings.bidTime * 1000; S.bidRemaining = settings.bidTime; }
    else { bidEndAt = 0; S.bidRemaining = null; }
    update();
  }

  /** Le clic (ou le message du téléphone) vise-t-il bien le tour en cours ? */
  let turnAt = 0, hostTakeover = false;
  function sameTurn(seq) {
    if (seq != null && Number(seq) !== S.turnSeq) return false;   // bouton d'un tour précédent
    return Date.now() - turnAt > 600;                              // double-clic qui « déborde » sur le joueur suivant
  }
  /** L'écran principal peut-il répondre pour ce joueur ? Oui pour un joueur local, sinon il faut cliquer « Répondre à sa place ». */
  function hostCanBid() {
    return hostTakeover || members(S.currentBidder).some(id => P(id) && P(id).local);
  }

  function placeBid(pid, value) {
    if (S.phase !== "bidding" || pid !== S.currentBidder) return;
    value = Math.floor(value);
    if (!isFinite(value) || value <= S.highestBid || value > 999) return;
    S.highestBid = value; S.highestBidder = pid;
    S.lastEvent = { type: "bid", pid, value, at: Date.now() };
    Sound.play("bid");
    advance();
  }

  /** Annonce dite au micro (« 7 », « douze », « plus un », « stop »). Les boutons restent utilisables. */
  function voiceBid(pid, text, alts) {
    if (S.phase !== "bidding" || pid !== S.currentBidder) return;
    let r = null;
    for (const t of [text, ...(alts || [])]) { r = window.QALPG.parseBid(t, S.highestBid); if (r && !r.low) break; }
    S.bidHeard = String(text || "").slice(0, 80);
    if (!r) { update(); return; }
    if (r.pass) {
      if (!S.highestBid) { S.voiceMsg = { text: "Tu ouvres les enchères : annonce au moins 1 !", at: Date.now() }; update(); return; }
      S.bidHeard = ""; pass(pid);
    } else if (r.low) { S.voiceMsg = { text: `« ${r.low} », c'est trop bas : il faut au moins ${S.highestBid + 1}`, at: Date.now() }; Sound.play("dupe"); update(); }
    else { S.bidHeard = ""; placeBid(pid, r.bid); }
  }

  function pass(pid) {
    if (S.phase !== "bidding" || pid !== S.currentBidder) return;
    if (S.highestBid === 0) return; // le premier joueur doit annoncer un nombre
    S.passed.push(pid);
    S.lastEvent = { type: "pass", pid, at: Date.now() };
    Sound.play("pass");
    advance();
  }

  function advance() {
    const left = S.order.filter(id => !S.passed.includes(id));
    if (left.length <= 1 && S.highestBidder) {
      startCountdown(S.highestBidder);
      return;
    }
    let i = S.order.indexOf(S.currentBidder);
    for (let k = 0; k < S.order.length; k++) {
      i = (i + 1) % S.order.length;
      const id = S.order[i];
      if (!S.passed.includes(id)) { setBidder(id); return; }
    }
  }

  function autoAct() {
    const pid = S.currentBidder;
    if (S.highestBid === 0) placeBid(pid, 1); else pass(pid);
  }

  function startCountdown(pid) {
    S.challenger = pid; S.target = S.highestBid; S.currentBidder = null; S.bidRemaining = null;
    S.speakers = members(pid); S.flushed = [];
    if (isCoop()) setCoopTarget();   // objectif = record à battre (ce PC ou en ligne)
    if (S.mode === "race") S.target = 0;
    // jokers révélés au début du défi
    const m = mods || newMods();
    const factor = Math.pow(0.5, m.chrono.length) * Math.pow(2, m.bonus.length);
    S.curDuration = Math.max(5, Math.round(S.duration * factor));
    S.notes = [];
    m.chrono.forEach(by => S.notes.push(`⏱️ Chrono raccourci (joker de ${nameOf(by)}) : temps ÷ 2`));
    m.bonus.forEach(by => S.notes.push(`⏳ Temps bonus (joker de ${nameOf(by)}) : temps × 2`));
    if (factor !== 1) S.notes.push(`👉 ${S.curDuration} secondes au lieu de ${S.duration}`);
    if (m.letter.length) {
      S.letter = pickLetter();
      S.notes.push(`🔤 Lettre interdite (joker de ${m.letter.map(nameOf).join(", ")}) : les mots en « ${S.letter.toUpperCase()} » ne comptent pas !`);
    }
    if (mods && mods.forced && mods.forced.target === pid) S.notes.unshift(`👉 Ce sera toi : objectif imposé de ${S.target} mots`);
    S.phase = "countdown"; S.countdown = 3; S.remaining = S.curDuration;
    Sound.drumroll(3);
    update();
    if (speakersOnHostMic().length) startLocalMic(); // on « chauffe » le micro pendant le décompte
    const step = () => {
      S.countdown--;
      if (S.countdown > 0) { update(); later(step, 1000); }
      else startChallenge();
    };
    later(step, 1000);
  }

  function startChallenge() {
    speechTail = null;
    S.phase = "challenge"; S.countdown = 0;
    endAt = Date.now() + S.curDuration * 1000;
    S.remaining = S.curDuration;
    Sound.play("go");
    update();
  }

  /**
   * Fin du temps : on ne coupe pas la phrase en cours. Phase « finishing » :
   * le micro arrête d'écouter mais termine l'analyse de ce qui a déjà été dit,
   * les derniers mots sont comptés, puis on passe à la vérification.
   */
  function endChallenge() {
    if (S.phase !== "challenge") return;
    Sound.play("end");
    S.phase = "finishing"; S.remaining = 0;
    // on attend que chaque micro ait fini d'analyser sa dernière phrase : celui de l'écran et ceux des téléphones
    S.flushed = [];
    flushWait = S.speakers.filter(id => { const p = P(id); return p && !hostMic(p) && isActive(p); });
    hostFlushed = !speakersOnHostMic().length;
    if (!hostFlushed) {
      if (listener && listener.active) listener.finish(() => { hostFlushed = true; checkFlushed(); }, 4000);
      else hostFlushed = true;
    }
    later(finishReview, flushWait.length ? 6000 : 5000);  // filet de sécurité
    later(checkFlushed, 400);
    update();
  }
  let flushWait = [], hostFlushed = true;
  function checkFlushed() {
    if (S.phase === "finishing" && hostFlushed && flushWait.every(id => S.flushed.includes(id))) finishReview();
  }
  function finishReview() {
    if (S.phase !== "finishing") return;
    S.phase = "review"; S.interim = "";
    stopLocalMic();
    update();
  }

  /* ===================== Analyse des mots ===================== */
  let speechTail = null;
  // Mots validés PENDANT la phrase (texte provisoire du micro), par personne qui parle :
  // { words: Set des mots déjà traités, entries: [{ w, objs }] entrées ajoutées à S.found }
  const early = new Map();
  /**
   * Texte provisoire : on valide tout de suite les mots reconnus, sauf le dernier mot entendu
   * (il peut encore changer). La phrase finale confirme ces mots sans les compter deux fois.
   */
  function handleInterim(text, by, g = "main") {
    if (!index || !text) return false;
    const res = M.analyze(index, String(text).slice(0, 500));
    const n = (res.tokens || []).length;
    let e = early.get(by);
    if (!e) { e = { words: new Set(), entries: [] }; early.set(by, e); }
    let changed = false;
    for (const m of res.matched) {
      if (m.end >= n || e.words.has(m.word)) continue;
      e.words.add(m.word);
      const before = S.found.length;
      addFound(m.word, m.said, by, [], g);
      e.entries.push({ w: m.word, objs: S.found.slice(before) });
      changed = true;
    }
    return changed;
  }
  function handleSpeech(text, alts, by, g = "main") {
    const e = early.get(by);
    early.delete(by);
    if (!index || !text) return;
    text = String(text).slice(0, 500);
    S.heard.push(text);
    if (S.heard.length > 60) S.heard.shift();
    // un nom coupé entre deux phrases du micro (« kaka » … « shi ») : on recolle la fin non reconnue
    // de la phrase précédente (moins de 5 s) au début de celle-ci
    const tail = speechTail && speechTail.by === by && Date.now() - speechTail.at < 5000 ? speechTail.toks : [];
    const res = M.analyze(index, (tail.length ? tail.join(" ") + " " : "") + text);
    const added = [], confirmed = new Set();
    for (const m of res.matched) {
      if (m.end <= tail.length) continue;                 // déjà traité avec la phrase précédente
      if (m.start < tail.length) {                        // le nom commençait dans la phrase précédente
        const used = res.tokens.slice(m.start, tail.length);
        S.rejected = S.rejected.filter((r) => !used.includes(r.w) || Object.keys(r.votes).length || r.forced !== null);
      }
      if (e && e.words.has(m.word)) { confirmed.add(m.word); continue; }   // déjà compté pendant la phrase
      addFound(m.word, m.said, by, added, g);
    }
    // mots provisoires que la phrase finale n'a pas confirmés (la reconnaissance s'est corrigée) : on les retire
    if (e) for (const x of e.entries) if (!confirmed.has(x.w) && x.objs.length) S.found = S.found.filter((f) => !x.objs.includes(f));
    // fin non reconnue de cette phrase, gardée pour la suivante (2 mots max)
    const toks = res.tokens || [];
    let k = toks.length;
    while (k > 0 && toks.length - k < 2 && res.unknownAt && res.unknownAt.includes(k - 1)) k--;
    speechTail = k < toks.length ? { toks: toks.slice(k), at: Date.now(), by } : null;
    res.unknown = (res.unknown || []).filter((u, j) => !res.unknownAt || res.unknownAt[j] >= tail.length);
    noteMissRuns(res, tail.length);
    // alternatives proposées par la reconnaissance vocale : on récupère des mots
    // seulement si la transcription principale contient des mots inconnus
    let budget = res.unknown.length;
    const recovered = new Set();
    if (budget > 0 && Array.isArray(alts)) {
      for (const alt of alts.slice(0, 2)) {
        const r2 = M.analyze(index, String(alt).slice(0, 500));
        for (const m of r2.matched) {
          if (budget <= 0) break;
          if (!S.found.some(f => f.word === m.word && f.g === g)) {
            addFound(m.word, m.said, by, added, g); budget--; recovered.add(M.normalize(m.said));
          }
        }
      }
    }
    for (const u of res.unknown) {
      if (recovered.size && [...recovered].some(r => similar(r, u))) continue;
      if (!S.rejected.some(r => r.w === u && r.g === g) && !S.found.some(f => f.said === u && f.g === g)) {
        S.rejected.push({ w: u, g, by, votes: {}, forced: null });
      }
    }
    S.interim = "";
    update();
  }
  function similar(a, b) { return a === b || a.startsWith(b.slice(0, 3)); }

  function addFound(word, said, by, added, g = "main") {
    if (S.letter && M.normalize(word).startsWith(S.letter)) {
      if (!S.letterHits.includes(word)) S.letterHits.push(word);
      S.lastEvent = { type: "letter", word, at: Date.now() };
      Sound.play("dupe");
      return;
    }
    const f = S.found.find(x => x.word === word && x.g === g);
    if (f) {
      if (f.removed) { f.removed = false; added.push(word); Sound.play("word"); return; }
      S.dupes++;
      S.lastEvent = { type: "dupe", word, at: Date.now() };
      Sound.play("dupe");
      return;
    }
    S.found.push({ word, said, by, g, removed: false });
    // si ce mot avait été mis dans les inconnus avant, on l'enlève
    S.rejected = S.rejected.filter(r => !(r.w === M.normalize(said) && r.g === g));
    added.push(word);
    // Prénoms : une orthographe débloque toutes les autres (+1 chacune)
    const group = index && index.groups && index.groups.get(word);
    if (group) {
      for (const other of group) {
        if (other === word || S.found.some(x => x.word === other && x.g === g)) continue;
        S.found.push({ word: other, said, by, g, bonus: true, removed: false });
        added.push(other);
      }
    }
    S.lastEvent = { type: "word", word, at: Date.now() };
    const count = S.found.filter(x => x.g === g).length;
    if (S.target && count >= S.target && !S.goalPlayed) { S.goalPlayed = true; Sound.play("goal"); }
    else if (S.target && count > S.target && !S.recordPlayed) {
      S.recordPlayed = true; S.recordAt = Date.now(); Sound.play("record");
    } else Sound.play("word");
  }

  function validCount(g = "main") {
    return S.found.filter(f => !f.removed && f.g === g).length
      + S.rejected.filter(r => r.g === g && isAccepted(r) && !(S.letter && r.w.startsWith(S.letter))).length;
  }
  /** Un joueur ne vote pas sur les mots de sa propre liste. */
  const canVote = (pid, r) => !(isSpeaker(pid) && groupOf(pid) === r.g);
  function voteTally(r) {
    let yes = 0, no = 0;
    for (const [pid, v] of Object.entries(r.votes)) {
      if (!canVote(pid, r) || !P(pid)) continue;
      if (v) yes++; else no++;
    }
    return { yes, no };
  }
  function isAccepted(r) {
    if (r.forced === true) return true;
    if (r.forced === false) return false;
    const { yes, no } = voteTally(r);
    return yes > no;
  }
  function vote(pid, w, yes, g) {
    if (S.phase !== "review") return;
    const r = S.rejected.find(x => x.w === w && x.g === (g || "main")) || S.rejected.find(x => x.w === w);
    if (!r || !canVote(pid, r)) return;
    if (r.votes[pid] === !!yes) delete r.votes[pid]; else r.votes[pid] = !!yes;
    update();
  }

  function finalizeRound() {
    if (S.phase !== "review") return;
    logMisses();
    if (isCoop() || S.mode === "race") { finalizeTogether(); return; }
    const count = validCount();
    const success = count >= S.target;
    const ch = S.challenger;
    const m = mods || newMods();
    const lines = [];               // explications des jokers, révélés à la fin
    const deltas = {}; const add = (id, v) => { deltas[id] = (deltas[id] || 0) + v; };
    let d = roundPoints(count, S.target);
    m.double.forEach(by => { d *= 2; lines.push(`💥 Mots doubles (${nameOf(by)}) : points × 2`); });
    m.allin.forEach(by => {
      if (by === ch) { d *= 2; lines.push(`🎲 Double ou rien de ${nameOf(by)} : ${success ? "gagné, points × 2 !" : "perdu, perte × 2 !"}`); }
      else lines.push(`🎲 Double ou rien de ${nameOf(by)} : sans effet (ce n'était pas son défi)`);
    });
    m.insurance.forEach(by => {
      if (by !== ch) lines.push(`🩹 Assurance de ${nameOf(by)} : sans effet (ce n'était pas son défi)`);
      else if (d < 0) { d = -Math.floor(-d / 2); lines.push(`🩹 Assurance de ${nameOf(by)} : il/elle ne perd que la moitié`); }
      else lines.push(`🩹 Assurance de ${nameOf(by)} : pas besoin, défi réussi`);
    });
    if (m.dupe.length && S.dupes) {
      const pen = S.dupes * m.dupe.length;
      d -= pen;
      lines.push(`🚫 Doublon puni (${m.dupe.map(nameOf).join(", ")}) : ${S.dupes} doublon(s) → −${pen}`);
    } else if (m.dupe.length) lines.push(`🚫 Doublon puni (${m.dupe.map(nameOf).join(", ")}) : aucun doublon, ouf !`);
    // voleurs : se partagent la moitié du gain
    const thieves = m.thief.filter(by => by !== ch);
    m.thief.filter(by => by === ch).forEach(by => lines.push(`🕵️ Voleur de ${nameOf(by)} : sans effet (on ne se vole pas soi-même)`));
    if (thieves.length) {
      if (d > 0) {
        const each = Math.floor(d / 2 / thieves.length);
        thieves.forEach(by => { add(by, each); lines.push(`🕵️ ${nameOf(by)} vole ${each} point(s) à ${nameOf(ch)} !`); });
        d -= each * thieves.length;
      } else thieves.forEach(by => lines.push(`🕵️ Voleur de ${nameOf(by)} : rien à voler`));
    }
    add(ch, d);
    // paris contre : gagnent ce que perd celui qui fait le défi
    m.bet.forEach(by => {
      if (by === ch) lines.push(`💰 Pari contre de ${nameOf(by)} : sans effet (on ne parie pas contre soi)`);
      else if (deltas[ch] < 0) { add(by, -deltas[ch]); lines.push(`💰 Pari gagné ! ${nameOf(by)} empoche ${-deltas[ch]} point(s)`); }
      else lines.push(`💰 Pari perdu pour ${nameOf(by)}`);
    });
    // gel : le score du joueur visé ne bouge pas
    m.freeze.forEach(({ by, target }) => {
      lines.push(`🧊 Gel de ${nameOf(by)} : le score de ${nameOf(target)} ne bouge pas${deltas[target] ? ` (${deltas[target] > 0 ? "+" : ""}${deltas[target]} annulé)` : ""}`);
      deltas[target] = 0;
    });
    for (const [id, v] of Object.entries(deltas)) {
      if (isTeamId(id)) { S.teamScores[id] += v; S.players.filter(p => p.team === id).forEach(p => p.score += v); }
      else { const pl = P(id); if (pl) pl.score += v; }
    }
    const delta = deltas[ch] || 0;
    { const who = S.speakers.length ? S.speakers : [ch];
      saveGameRecord(count, who.map(nameOf).join(", "), who.length, isTeamId(ch) ? teamLabel(ch) : null); }
    S.result = {
      challenger: ch, name: nameOf(ch), target: S.target, count, success, delta, lines,
      others: Object.entries(deltas).filter(([id, v]) => id !== ch && v).map(([id, v]) => ({ name: nameOf(id), delta: v })),
      accepted: S.rejected.filter(isAccepted).map(r => r.w),
    };
    S.phase = "roundEnd";
    Sound.play(success ? "win" : "lose");
    update();
  }

  /** Coop / deux équipes en même temps : chaque mot validé = 1 point (pas d'annonce). */
  function finalizeTogether() {
    let res;
    if (isCoop()) {
      const count = validCount();
      const prev = S.target || 0, prevBy = S.recordBy || "";
      const newRecord = count > prev;
      const names = S.speakers.map(id => nameOf(id)).join(", ");
      if (newRecord) {
        recStore()[S.category.id] = { count, names, at: Date.now() }; saveRecStore();
        if (isCoop()) saveCoopRecordOnline(S.category.id, count, names, S.speakers.length).then(ok => { if (isCoopRes(S.result)) { S.result.saved = ok; update(); } });
      }
      const mode = S.mode;
      saveGameRecord(count, names, S.speakers.length).then(ok => {
        if (mode !== "solo" || !newRecord) return;
        if (ok) onlineRec["solo|" + S.category.id] = { count, names };
        if (isCoopRes(S.result)) { S.result.saved = ok; update(); }
      });
      S.coopTotal += count;
      S.players.forEach(p => { if (isSpeaker(p.id)) p.score += count; });
      res = { mode: S.mode, count, record: prev, recordBy: prevBy, names, newRecord, success: newRecord || !prev, online: !!REC_API && isBuiltinCat(S.category.id) };
    } else {
      const counts = { A: validCount("A"), B: validCount("B") };
      ["A", "B"].forEach(t => { const ids = S.players.filter(p => p.team === t && isActive(p)).map(p => p.id);
        saveGameRecord(counts[t], ids.map(nameOf).join(", "), ids.length, teamLabel(t)); });
      ["A", "B"].forEach(t => { S.teamScores[t] += counts[t]; S.players.filter(p => p.team === t).forEach(p => p.score += counts[t]); });
      const winner = counts.A === counts.B ? null : counts.A > counts.B ? "A" : "B";
      res = { mode: "race", counts, winner, success: true };
    }
    S.result = Object.assign(res, { lines: [], others: [], accepted: S.rejected.filter(isAccepted).map(r => r.w) });
    S.phase = "roundEnd";
    Sound.play(res.success ? "win" : "lose");
    update();
  }

  /** Points d'une manche : objectif atteint = l'annonce + 2 par mot en plus ; raté = −1 par mot manquant. */
  function roundPoints(count, target) {
    return count >= target ? target + 2 * (count - target) : -(target - count);
  }

  function afterRound() {
    if (S.round >= S.totalRounds) { S.phase = "gameEnd"; Sound.play("win"); update(); }
    else nextRound();
  }

  function goLobby() {
    clearTimers(); stopLocalMic();
    S.phase = "lobby";
    update();
  }

  /* ===================== Micro local ===================== */
  function ensureListener() {
    if (listener) return listener;
    listener = new Listener({
      onFinal: (t, alts) => {
        if (S.phase === "bidding" && S.voiceBids && members(S.currentBidder).some(id => hostMic(P(id)))) { voiceBid(S.currentBidder, t, alts); return; }
        const on = speakersOnHostMic();
        // en « race », les joueurs de l'écran principal doivent être dans la même équipe : on prend celle du premier
        if (on.length && (S.phase === "challenge" || S.phase === "finishing")) handleSpeech(t, alts, "écran", groupOf(on[0]));
      },
      onInterim: (t) => {
        if (S.phase === "bidding" && members(S.currentBidder).some(id => hostMic(P(id)))) { S.bidHeard = t; update(); return; }
        const on = speakersOnHostMic();
        if (on.length && (S.phase === "challenge" || S.phase === "finishing")) { S.interim = t; handleInterim(t, "écran", groupOf(on[0])); update(); }
      },
      onState: (st, detail) => { S.micState = st + (detail ? " (" + detail + ")" : ""); update(); },
    });
    return listener;
  }
  function startLocalMic() {
    if (!Listener.supported()) { S.micState = "unsupported"; return; }
    ensureListener().start();
  }
  function stopLocalMic() { if (listener) listener.stop(); }

  /* ===================== Boucle de temps ===================== */
  let activeSig = "";
  setInterval(() => {
    const now = Date.now();
    // connexions mortes (téléphone qui ne répond plus à ses pings) → considérées comme perdues
    for (const c of [...conns.values()]) {
      if (c.pinging && now - (c.lastRx || 0) > 15000) { try { c.close(); } catch (_) {} onClose(c); }
    }
    // fin du délai de grâce d'un joueur déconnecté → on rafraîchit l'affichage
    const sig = S.players.map(p => isActive(p) ? 1 : 0).join("");
    if (sig !== activeSig) { activeSig = sig; update(); }
    if (S.phase === "bidding") {
      const cur = P(S.currentBidder);
      if ((cur && !isActive(cur)) || (isTeamId(S.currentBidder) && !members(S.currentBidder).length)) { autoAct(); return; }
      if (bidEndAt) {
        const r = Math.max(0, Math.ceil((bidEndAt - now) / 1000));
        if (r !== S.bidRemaining) { S.bidRemaining = r; if (r <= 3 && r > 0) Sound.play("tick"); update(); }
        if (now >= bidEndAt) autoAct();
      }
    } else if (S.phase === "jokers") {
      const r = Math.max(0, Math.ceil((jkEndAt - now) / 1000));
      if (r !== S.jkRemaining) { S.jkRemaining = r; update(); }
      if (now >= jkEndAt) resolveJokers();
    } else if (S.phase === "pick") {
      const r = Math.max(0, Math.ceil((pickEndAt - now) / 1000));
      if (r !== S.pickRemaining) { S.pickRemaining = r; update(); }
      if (now >= pickEndAt && S.pickOptions.length) onPick("host", S.pickOptions[Math.floor(Math.random() * S.pickOptions.length)].id);
    } else if (S.phase === "challenge") {
      const r = Math.max(0, Math.ceil((endAt - now) / 1000));
      if (r !== S.remaining) {
        S.remaining = r;
        Sound.tension(r);
        update();
      }
      if (now >= endAt) endChallenge();
    }
  }, 200);

  /* ===================== Rendu : salon ===================== */
  function joinUrl() {
    // le numéro de version dans le lien oblige les téléphones à charger la dernière version de la page
    return new URL("play.html?code=" + S.code + "&v=" + window.QALPG.APP_VERSION, location.href).href;
  }

  function renderJoin() {
    const box = $("#joinBox");
    const isFile = location.protocol === "file:";
    let status = "";
    if (netStatus === "online") status = `<span class="ok">● En ligne</span>`;
    else if (netStatus === "connecting") status = `<span class="warn">● Connexion au serveur…</span>`;
    else if (netStatus === "unavailable") status = `<span class="err">● Mode en ligne indisponible (PeerJS non chargé) — jeu local uniquement</span>`;
    else if (netStatus.startsWith("error")) status = `<span class="err">● Problème réseau (${esc(netStatus.slice(6))}) — <a href="#" id="retryNet">réessayer</a></span>`;

    let qr = "";
    try {
      const q = window.qrcode(0, "M");
      q.addData(joinUrl()); q.make();
      qr = q.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
    } catch (_) {}

    renderInto(box, `
      <div class="join-grid">
        <div class="qr">${qr}</div>
        <div>
          <div class="muted">Code de la partie</div>
          <div class="row">
            <span class="room-code" id="joinCode">${esc(S.code || "…")}</span>
            <button type="button" class="btn small" id="btnCopyCode">📋 Copier le code</button>
          </div>
          <div class="join-link"><input readonly value="${esc(joinUrl())}" id="joinLinkInput"><button type="button" class="btn small" id="btnCopy">📋 Copier le lien</button></div>
          <div class="net-status">${status}</div>
          ${isFile ? `<p class="hint warn">⚠️ La page est ouverte en <b>fichier local</b> : les téléphones ne pourront pas ouvrir ce lien. Héberge le jeu (GitHub Pages) ou lance un petit serveur (voir README). Le jeu 100 % local fonctionne quand même.</p>` : ""}
          <p class="hint">Sur téléphone : scanne le QR code, ou va sur <b>${esc(new URL("play.html", location.href).href)}</b> et tape le code.</p>
        </div>
      </div>`);
    const badge = $("#roomBadge");
    badge.textContent = "Code : " + (S.code || "…");
    badge.classList.toggle("hidden", !S.code);
  }

  function renderPlayers() {
    S.mode = MODES[settings.mode] ? settings.mode : "classic";
    if (isTeamMode()) S.players.forEach(p => { if (!isTeamId(p.team)) p.team = smallerTeam(); });
    $("#playerCount").textContent = isFinite(maxOf(S.mode)) ? `(${S.players.length}/${maxOf(S.mode)})` : `(${S.players.length})`;
    $("#modeDesc").textContent = MODES[S.mode].desc + (S.mode === "race" ? " · Les joueurs de cet écran doivent être dans la même équipe." : "")
      + (isTeamMode() ? " · Clique sur 🔴 / 🔵 à côté d'un joueur pour changer son équipe." : "");
    // trop de joueurs pour un mode : son bouton est grisé
    // ordre d'affichage : Classique, Solo, Défi du jour / Duo enchères, Duo en même temps, Coop
    const btn = (id) => {
      if (id === "daily") return `<a class="mode-btn" href="daily.html">📅 Défi du jour <span class="muted small">(solo)</span></a>`;
      const m = MODES[id];
      const tooMany = S.players.length > maxOf(id);
      return `<button class="mode-btn ${id === S.mode ? "sel" : ""}" data-act="setMode" data-mode="${id}" ${tooMany ? "disabled" : ""}
        title="${tooMany ? `${maxOf(id)} joueurs maximum : retire des joueurs pour choisir ce mode` : esc(m.desc)}">${m.name.replace("🍆", `<img class="emoji-img" src="img/aubergine.png" alt="">`)}${isFinite(maxOf(id)) ? `<span class="mode-max">${maxOf(id)} max</span>` : ""}</button>`;
    };
    renderInto($("#modePick"), ["classic", "solo", "daily", "duo", "race", "coop"].map(btn).join(""));
    $("#jokerRow").classList.toggle("hidden", S.mode !== "classic");
    $("#bidRow").classList.toggle("hidden", isCoop() || S.mode === "race");
    renderInto($("#playerList"), S.players.length ? S.players.map(p => `
      <li class="${isActive(p) ? "" : "off"}">
        <span class="pname">${p.local ? "🖥️" : "📱"} ${esc(p.name)}</span>
        <span class="muted small">${p.local ? "local" : p.connected ? "connecté" : isReconnecting(p) ? "⏳ reconnexion…" : "déconnecté"}${p.hostMic ? " · 🖥️ micro de l'écran" : ""}${p.score ? " · " + p.score + " pts" : ""}</span>
        ${isTeamMode() ? `<button class="icon-btn" data-act="team" data-id="${p.id}" title="Changer d'équipe">${TEAMS[p.team]?.emoji || "❔"}</button>` : ""}
        ${p.local ? "" : `<button class="icon-btn" data-act="hostMic" data-id="${p.id}" title="${p.hostMic ? "Remettre le micro sur son téléphone" : "Faire parler ce joueur dans le micro de l'écran principal (secours si son micro ne marche pas)"}">${p.hostMic ? "📱" : "🖥️"}</button>`}
        <button class="icon-btn" data-act="kick" data-id="${p.id}" title="Retirer">✖</button>
      </li>`).join("") : `<li class="muted">Personne pour l'instant… Ajoute des joueurs locaux ou fais scanner le QR code.</li>`);
    const canResume = S.round > 0 && S.round < S.totalRounds;
    const btnR = $("#btnResume");
    btnR.classList.toggle("hidden", !canResume);
    btnR.textContent = `▶️ Reprendre (manche ${S.round + 1}/${S.totalRounds})`;
    renderRecap();
  }

  let openPack = null;   // pack ouvert sous les tuiles (un seul à la fois)
  function renderCats() {
    const packs = packsWithCats();
    const total = allCats().length, on = enabledCats().length;
    if (openPack && !packs.some(p => p.id === openPack)) openPack = null;
    const op = packs.find(p => p.id === openPack);
    const tile = (p) => {
      const n = p.list.filter(c => isEnabled(c.id)).length;
      const state = n === 0 ? "none" : n === p.list.length ? "all" : "some";
      const open = p.id === openPack;
      return `<div class="pack-tile ${state} ${open ? "open" : ""}">
        <input type="checkbox" class="pack-check" data-pack="${esc(p.id)}" ${state === "all" ? "checked" : ""} data-some="${state === "some" ? 1 : 0}" title="Cocher / décocher tout le pack" aria-label="Tout le pack ${esc(p.name)}">
        <button type="button" class="pack-name" data-act="packToggle" data-id="${esc(p.id)}" aria-expanded="${open}" title="Voir et choisir les catégories du pack">
          <span>${esc(p.emoji)} ${esc(p.name)}</span>
          <span class="pack-count">${n}/${p.list.length}</span>
          <span class="pack-arrow">${open ? "▾" : "›"}</span>
        </button>
      </div>`;
    };
    const detail = op ? (() => {
      const n = op.list.filter(c => isEnabled(c.id)).length;
      return `<div class="pack-detail" id="packDetail">
        <div class="pack-detail-hd">
          <span><b>${esc(op.emoji)} ${esc(op.name)}</b> <span class="muted small">— ${n} / ${op.list.length} cochées</span></span>
          <span class="cat-tools"><button type="button" class="link-btn" data-act="packAll" data-id="${esc(op.id)}">Tout</button> · <button type="button" class="link-btn" data-act="packNone" data-id="${esc(op.id)}">Rien</button> · <button type="button" class="link-btn" data-act="packToggle" data-id="${esc(op.id)}">Fermer ✕</button></span>
        </div>
        <div class="pack-detail-body">${op.list.map(c => `
          <label class="cat-chip ${isEnabled(c.id) ? "on" : ""}">
            <input type="checkbox" data-cat="${esc(c.id)}" ${isEnabled(c.id) ? "checked" : ""}>
            <span>${esc(c.emoji || "🎯")} ${esc(c.name)}</span>
            <span class="muted small">${catSize(c)} rép.</span>
            ${c.custom ? `<button type="button" class="icon-btn" data-act="editcat" data-id="${esc(c.id)}" title="Modifier">✏️</button>
                          <button type="button" class="icon-btn" data-act="delcat" data-id="${esc(c.id)}" title="Supprimer">🗑️</button>` : ""}
          </label>`).join("")}
        </div>
      </div>`;
    })() : "";
    renderInto($("#catList"), `
      <h2 class="blk-hd"><span class="hd-l"><span class="blk-n">4</span>Catégories</span>
        <span class="cat-tools"><span><b>${on}</b> / ${total} cochées</span>
          <button type="button" class="link-btn" data-act="catsAll" title="Sauf le pack 🔞 Adulte, à cocher à part">Tout cocher</button>
          <button type="button" class="link-btn" data-act="catsNone">Tout décocher</button></span>
      </h2>
      <div class="pack-grid">${packs.map(tile).join("")}</div>
      ${detail}
      <p class="hint">Case = tout le pack · <b>›</b> = ouvrir le pack pour cocher ou décocher ses catégories une par une.</p>`);
    // case à cocher « à moitié » quand le pack est partiellement coché
    $("#catList").querySelectorAll("input[data-some='1']").forEach(i => { i.indeterminate = true; });
    renderRecap();
  }
  /** Boutons de réglage (3 / 5 / 8…) : allume celui qui correspond à la valeur, sinon la case « autre ». */
  function syncSeg() {
    document.querySelectorAll(".seg").forEach(g => {
      const inp = g.querySelector("input"); if (!inp) return;
      let hit = false;
      g.querySelectorAll("button[data-v]").forEach(b => { const on = String(parseInt(inp.value, 10)) === b.dataset.v; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); hit = hit || on; });
      inp.classList.toggle("on", !hit);
    });
  }
  function renderRecap() {
    const el = $("#lobbyRecap"); if (!el) return;
    const n = S.players.length, cats = enabledCats().length;
    const parts = [MODES[settings.mode] ? MODES[settings.mode].name : "", `${n} joueur${n > 1 ? "s" : ""}`, `${settings.rounds} manche${settings.rounds > 1 ? "s" : ""}`, `${settings.duration} s`, `${cats} catégorie${cats > 1 ? "s" : ""}`];
    el.textContent = parts.filter(Boolean).join(" · ");
  }

  function readSettings() {
    const clamp = (v, a, b, d) => { v = parseInt(v, 10); return isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
    settings.rounds = clamp($("#setRounds").value, 1, 50, 5);
    settings.duration = clamp($("#setDuration").value, 10, 300, 60);
    settings.bidTime = clamp($("#setBidTime").value, 0, 120, 20);
    settings.jokers = $("#setJokers").checked;
    settings.voiceBids = $("#setVoiceBids").checked;
    Sound.setAmbiance($("#setAmbiance").checked);
    saveSettings();
    syncSeg(); renderRecap();
  }

  /* ===================== Rendu : jeu ===================== */
  function render() {
    const inLobby = S.phase === "lobby";
    $("#lobby").classList.toggle("hidden", !inLobby);
    $("#game").classList.toggle("hidden", inLobby);
    $("#btnLobby").classList.toggle("hidden", inLobby);
    const rb = $("#roundBadge");
    rb.classList.toggle("hidden", inLobby || !S.round);
    rb.textContent = `Manche ${S.round}/${S.totalRounds}`;
    document.body.dataset.phase = S.phase;
    if (inLobby) { renderPlayers(); return; }
    renderScoreboard();
    const stage = $("#stage");
    const html = ({
      draw: viewDraw, jokers: viewJokers, pick: viewPick, jokerReveal: viewJokerReveal,
      bidding: viewBidding, countdown: viewCountdown, challenge: viewChallenge, finishing: viewChallenge,
      review: viewReview, roundEnd: viewRoundEnd, gameEnd: viewGameEnd,
    }[S.phase] || (() => ""))();
    renderInto(stage, html);
    if (S.phase === "draw") animateDraw();
    if (S.phase === "challenge" || S.phase === "finishing") {
      const list = $(".words", stage);
      if (list) list.scrollTop = list.scrollHeight;
    }
  }

  function renderScoreboard() {
    const icon = (p) => (p.local ? "🖥️" : "📱");
    const extra = (p) => `${hand[p.id] ? ` <span title="A encore son joker">🃏</span>` : ""}${isReconnecting(p) ? ` <span class="muted small" title="Reconnexion en cours">⏳</span>` : ""}`;
    if (isTeamMode()) {
      const teams = ["A", "B"].sort((a, b) => S.teamScores[b] - S.teamScores[a]);
      renderInto($("#scoreboard"), `<h3>🏆 Scores</h3><ol>${teams.map(t => `
        <li class="${S.challenger === t || (S.mode === "race" && isSpeaker(S.players.find(p => p.team === t)?.id)) ? "is-challenger" : ""}">
          <span>${teamLabel(t)}<br><span class="muted small">${S.players.filter(p => p.team === t).map(p => icon(p) + " " + esc(p.name) + extra(p)).join(" · ")}</span></span><b>${S.teamScores[t]}</b>
        </li>`).join("")}</ol>`);
      return;
    }
    if (isCoop()) {
      renderInto($("#scoreboard"), `<h3>${S.mode === "solo" ? "🎯 Ton total" : "🤝 Total de l'équipe"}</h3><div class="bid-value">${S.coopTotal}</div>
        <ol>${S.players.map(p => `<li class="${isActive(p) ? "" : "off"}"><span>${icon(p)} ${esc(p.name)}${extra(p)}</span></li>`).join("")}</ol>`);
      return;
    }
    const sorted = S.players.slice().sort((a, b) => b.score - a.score);
    renderInto($("#scoreboard"), `
      <h3>🏆 Scores</h3>
      <ol>${sorted.map(p => `
        <li class="${p.id === S.challenger ? "is-challenger" : ""} ${isActive(p) ? "" : "off"}">
          <span>${icon(p)} ${esc(p.name)}${extra(p)}</span><b>${p.score}</b>
        </li>`).join("")}</ol>`);
  }

  function catTitle() {
    return S.category ? `<div class="cat-title"><span class="cat-emoji">${esc(S.category.emoji)}</span>${esc(S.category.name)}</div>` : "";
  }

  let drawAnim = null;
  function viewDraw() {
    return `<div class="center-stack">
      <div class="muted big-label">Manche ${S.round} — tirage de la catégorie…</div>
      <div class="roulette" id="roulette">🎲</div>
    </div>`;
  }
  function animateDraw() {
    clearInterval(drawAnim);
    const names = enabledCats();
    let i = 0, speed = 70, elapsed = 0;
    const el = $("#roulette");
    const spin = () => {
      if (S.phase !== "draw" || !el.isConnected) return;
      const c = names[i++ % names.length];
      el.textContent = (c.emoji || "🎯") + " " + c.name;
      Sound.play("tick");
      elapsed += speed; speed = Math.min(400, speed * 1.12);
      if (elapsed < 2300) drawAnim = setTimeout(spin, speed);
      else { el.textContent = S.category.emoji + " " + S.category.name; el.classList.add("landed"); }
    };
    if (names.length > 1) spin();
    else { el.textContent = S.category.emoji + " " + S.category.name; el.classList.add("landed"); }
  }

  /* ----- Jokers ----- */
  /** Carte d'un joker avec ses boutons (pour un joueur local ; la même chose existe sur le téléphone). */
  function jokerCardHtml(pid) {
    const def = JK(hand[pid]); if (!def) return "";
    const decided = S.jkDecided.includes(pid);
    const targets = (def.id === "swap" || def.id === "steal" ? S.players.filter(p => isActive(p)).map(p => p.id) : S.order).filter(id => id !== pid);
    let actions;
    if (decided) actions = `<div class="muted">✅ Décision prise</div>`;
    else if (def.target) actions = `<div class="jk-targets">${targets.map(t => `<button class="btn small primary" data-act="jkUse" data-pid="${pid}" data-target="${t}">🎯 ${esc(nameOf(t))}</button>`).join("")}</div>
      <button class="btn small ghost" data-act="jkKeep" data-pid="${pid}">Garder pour plus tard</button>`;
    else if (def.reveal === "choice") actions = `<div class="row">
        <button class="btn small primary" data-act="jkUse" data-pid="${pid}" data-announce="1">🔊 Activer et annoncer</button>
        <button class="btn small primary" data-act="jkUse" data-pid="${pid}" data-announce="0">🤫 Activer en secret</button>
        <button class="btn small ghost" data-act="jkKeep" data-pid="${pid}">Garder</button></div>`;
    else actions = `<div class="row"><button class="btn small primary" data-act="jkUse" data-pid="${pid}">⚡ Activer</button>
        <button class="btn small ghost" data-act="jkKeep" data-pid="${pid}">Garder</button></div>`;
    return `<div class="jk-card ${decided ? "done" : ""}">
      <div class="jk-owner">🖥️ ${esc(nameOf(pid))}</div>
      <div class="jk-name">${def.emoji} ${esc(def.name)}</div>
      <div class="jk-desc">${esc(def.desc)}</div>
      ${actions}</div>`;
  }
  function viewJokers() {
    const locals = S.jkDeciders.filter(id => P(id) && P(id).local);
    return `<div class="center-stack">
      ${catTitle()}
      <div class="big-label">🃏 Phase des jokers <span class="pill ${S.jkRemaining <= 5 ? "danger" : ""}">⏱️ ${S.jkRemaining}s</span></div>
      <p class="muted">Chacun peut activer son joker maintenant… ou le garder pour une prochaine manche.</p>
      <div class="chips">${S.jkDeciders.map(id => `<span class="chip ${S.jkDecided.includes(id) ? "leader" : "current"}">${P(id)?.local ? "🖥️" : "📱"} ${esc(nameOf(id))} ${S.jkDecided.includes(id) ? "✅" : "🤔"}</span>`).join("")}</div>
      ${locals.length ? `<div class="jk-cards">${locals.map(jokerCardHtml).join("")}</div>` : ""}
      <button class="btn ghost small" data-act="jkSkip">⏭️ Terminer la phase des jokers</button>
    </div>`;
  }
  function viewPick() {
    const local = P(S.pickBy) && P(S.pickBy).local;
    return `<div class="center-stack">
      <div class="big-label">🎯 <b>${esc(nameOf(S.pickBy))}</b> choisit la catégorie <span class="pill">⏱️ ${S.pickRemaining}s</span></div>
      <div class="pick-options">${S.pickOptions.map(o => `<button class="btn big ${local ? "primary" : ""}" data-act="pickCat" data-id="${esc(o.id)}">${esc(o.emoji)} ${esc(o.name)}</button>`).join("")}</div>
      <p class="muted small">${local ? "Clique sur la catégorie choisie." : "Il/elle choisit sur son téléphone… (tu peux aussi cliquer à sa place)"}</p>
    </div>`;
  }
  function viewJokerReveal() {
    return `<div class="center-stack">
      ${catTitle()}
      <div class="big-label">🃏 Jokers !</div>
      <div class="jk-announce">${S.announce.map(a => `<div class="jk-line">${esc(a)}</div>`).join("")}</div>
      <button class="btn primary" data-act="jkContinue">➡️ Continuer</button>
    </div>`;
  }
  function notesHtml(compact) {
    if (!S.notes || !S.notes.length) return "";
    return `<div class="jk-notes ${compact ? "compact" : ""}">${S.notes.map(n => `<div>${esc(n)}</div>`).join("")}</div>`;
  }
  function resultJokersHtml(r) {
    if (!r || (!(r.lines && r.lines.length) && !(r.others && r.others.length))) return "";
    return `<div class="jk-result">
      ${(r.lines || []).map(l => `<div class="jk-line">${esc(l)}</div>`).join("")}
      ${(r.others || []).map(o => `<div class="jk-line other">${esc(o.name)} : ${o.delta > 0 ? "+" : ""}${o.delta} pts</div>`).join("")}
    </div>`;
  }

  function viewBidding() {
    const cur = P(S.currentBidder);
    const next = S.highestBid + 1;
    const chips = S.order.map(id => {
      const cls = [id === S.currentBidder ? "current" : "", S.passed.includes(id) ? "passed" : "", id === S.highestBidder ? "leader" : ""].join(" ");
      return `<span class="chip ${cls}">${isTeamId(id) ? "" : chipIcon(id) + " "}${esc(nameOf(id))}${S.passed.includes(id) ? " 🏳️" : ""}${id === S.highestBidder ? " 👑" : ""}</span>`;
    }).join("");
    const last = S.lastEvent && Date.now() - S.lastEvent.at < 2500
      ? (S.lastEvent.type === "bid" ? `<div class="flash">${esc(nameOf(S.lastEvent.pid))} annonce <b>${S.lastEvent.value}</b> !</div>`
        : S.lastEvent.type === "pass" ? `<div class="flash pass">${esc(nameOf(S.lastEvent.pid))} se couche 🏳️</div>` : "") : "";
    return `
      ${catTitle()}
      <p class="rule">${S.mode === "duo" ? "Combien de mots votre équipe est-elle capable de citer (à deux)" : "Combien de mots es-tu capable de citer"} en <b>${S.duration} secondes</b> ?</p>
      <div class="bid-current">
        ${S.highestBid ? `<div class="muted">Plus grosse annonce</div><div class="bid-value">${S.highestBid}</div><div>par <b>${esc(nameOf(S.highestBidder))}</b></div>`
          : `<div class="muted">Personne n'a encore annoncé</div><div class="bid-value">–</div>`}
      </div>
      ${last}
      <div class="chips">${chips}${S.banned.map(id => `<span class="chip passed">⛔ ${esc(nameOf(id))}</span>`).join("")}</div>
      <div class="turn-box">
        <div class="turn-name">Au tour de <b>${esc(nameOf(S.currentBidder))}</b> ${S.bidRemaining != null ? `<span class="pill ${S.bidRemaining <= 5 ? "danger" : ""}">⏱️ ${S.bidRemaining}s</span>` : ""}</div>
        ${!hostCanBid() ? `<div class="muted small">📱 ${isTeamId(S.currentBidder) ? "Un joueur de l'équipe répond sur son téléphone." : "Réponse attendue sur son téléphone."}</div>
          <button class="btn small ghost" data-act="takeover" data-seq="${S.turnSeq}">🖐️ Répondre à sa place (téléphone en panne)</button>` : ""}
        ${S.voiceBids ? `<div class="voice-bid">🎤 Dis ton annonce : <b>« ${next} ! »</b>, <b>« plus un »</b> ou <b>« stop ! »</b> — ou clique${S.bidHeard ? ` <span class="muted">· entendu : « ${esc(S.bidHeard)} »</span>` : ""}</div>` : ""}
        ${S.voiceMsg && Date.now() - S.voiceMsg.at < 3000 ? `<div class="flash pass">${esc(S.voiceMsg.text)}</div>` : ""}
        ${hostCanBid() ? `<div class="bid-buttons">
          <button class="btn big primary" data-act="bid" data-seq="${S.turnSeq}" data-v="${next}">J'en cite ${next} !</button>
          <button class="btn" data-act="bid" data-seq="${S.turnSeq}" data-v="${next + 1}">${next + 1}</button>
          <button class="btn" data-act="bid" data-seq="${S.turnSeq}" data-v="${next + 2}">${next + 2}</button>
          <button class="btn" data-act="bid" data-seq="${S.turnSeq}" data-v="${next + 4}">${next + 4}</button>
          <span class="custom-bid"><input id="customBid" type="number" min="${next}" max="999" placeholder="${next}+" data-seq="${S.turnSeq}"><button class="btn" data-act="bidCustom" data-seq="${S.turnSeq}">OK</button></span>
          <button class="btn danger" data-act="pass" data-seq="${S.turnSeq}" ${S.highestBid ? "" : "disabled title='Le premier joueur doit annoncer un nombre'"}>🏳️ Je m'arrête</button>
        </div>` : ""}
      </div>`;
  }

  function viewCountdown() {
    const hm = speakersOnHostMic().length, phones = S.speakers.length - hm;
    const label = isCoop() ? `${S.mode === "solo" ? "🎯 Solo" : "🤝 Tous ensemble"} : un max de mots !${S.target ? ` Record à battre : <b>${S.target}</b>${S.recordBy ? ` (${S.recordOnline ? "🌍 " : ""}${esc(S.recordBy)})` : ""}` : ""}`
      : S.mode === "race" ? `🏁 ${teamLabel("A")} contre ${teamLabel("B")} : un max de mots !`
      : `<b>${esc(nameOf(S.challenger))}</b> doit citer <b>${S.target}</b> mots !${S.mode === "duo" ? " (à deux)" : ""}`;
    return `<div class="center-stack">
      ${catTitle()}
      <div class="big-label">${label}</div>
      <div class="countdown" data-n="${S.countdown}">${S.countdown}</div>
      ${notesHtml()}
      <div class="muted">${hm && phones ? "🎤 Parlez dans le micro de cet écran ou de vos téléphones" : hm ? "🎤 Parle dans le micro de cet écran" : "📱 Parle dans le micro de ton téléphone"}</div>
    </div>`;
  }

  function micLabel() {
    const st = S.micState || "";
    if (st.startsWith("listening")) return `<span class="ok">🎤 Micro actif</span>`;
    if (st.startsWith("denied")) return `<span class="err">🚫 Micro refusé</span>`;
    if (st.startsWith("paused")) return `<span class="warn">⏸️ Micro en pause : touche « Relancer le micro »</span>`;
    if (st.startsWith("unsupported")) return `<span class="err">Micro non supporté par ce navigateur (utilise Chrome / Edge)</span>`;
    if (st.startsWith("error")) return `<span class="warn">⚠️ ${esc(st)}</span>`;
    if (st.startsWith("stopped")) return `<span class="warn">🎤 Micro arrêté</span>`;
    return `<span class="muted">🎤 …</span>`;
  }

  function viewChallenge() {
    const tpct = Math.round(S.remaining / (S.curDuration || S.duration) * 100);
    const lastWord = S.lastEvent && Date.now() - S.lastEvent.at < 1200 ? S.lastEvent : null;
    const wordsOf = (g) => S.found.filter(f => f.g === g);
    const wordList = (g) => `<div class="words">${wordsOf(g).map(f => `<span class="word ${f.bonus ? "bonus " : ""}${lastWord && lastWord.type === "word" && lastWord.word === f.word ? "new" : ""}">${esc(f.word)}</span>`).join("")}</div>`;
    const counter = (g, label) => {
      const count = wordsOf(g).length;
      const pct = S.target ? Math.min(100, Math.round(count / S.target * 100)) : 100;
      return `<div class="counter ${S.target && count >= S.target ? "reached" : ""}">
        ${label ? `<div class="muted">${label}</div>` : ""}
        <div class="count">${count}${S.target ? `<span>/${S.target}</span>` : ""}</div>
        ${S.target ? `<div class="bar"><div style="width:${pct}%"></div></div>` : ""}
        ${S.target && count >= S.target ? `<div class="reached-label">${isCoop() ? "🔥 Record battu ! Continuez !" : "🎉 Objectif atteint ! Chaque mot en plus vaut 2 points"}</div>` : ""}
      </div>`;
    };
    const timer = `<div class="timer ${S.remaining <= 10 ? "danger" : ""}">
          <div class="time">${S.phase === "finishing" ? "⏳" : S.remaining + "s"}</div>
          <div class="bar"><div style="width:${tpct}%"></div></div>
        </div>`;
    const one = S.speakers.length === 1 ? P(S.speakers[0]) : null;
    const head = S.mode === "race" ? "🏁 Les deux équipes parlent !" : isCoop() ? (S.mode === "solo" ? "🎯 " : "🤝 ") + S.speakers.map(nameOf).map(esc).join(", ")
      : "🎤 " + esc(nameOf(S.challenger)) + (S.mode === "duo" ? ` <span class="muted small">(${S.speakers.map(nameOf).map(esc).join(" & ")})</span>` : "");
    const body = S.mode === "race"
      ? `<div class="challenge-grid race">${["A", "B"].map(t => `<div>${counter(t, teamLabel(t))}${wordList(t)}</div>`).join("")}</div><div class="challenge-grid single">${timer}</div>`
      : `<div class="challenge-grid">${counter("main", isCoop() ? (S.target ? "Record : " + S.target : "Premier record !") : "")}${timer}</div>`;
    return `
      <div class="challenge-head">
        ${catTitle()}
        <div class="challenger-name">${head}</div>
      </div>
      ${body}
      ${S.phase === "finishing" ? `<div class="flash finishing">⏱️ Temps écoulé ! Analyse des derniers mots…</div>` : ""}
      ${S.recordAt && Date.now() - S.recordAt < 2500 ? `<div class="flash record">${isCoop() ? "🔥 Nouveau record !" : "🔥 Annonce dépassée ! Chaque mot en plus vaut 2 points"}</div>` : ""}
      ${lastWord && lastWord.type === "dupe" ? `<div class="flash pass">Déjà dit : ${esc(lastWord.word)}</div>` : ""}
      ${lastWord && lastWord.type === "letter" ? `<div class="flash pass">🔤 Lettre interdite : ${esc(lastWord.word)} ne compte pas !</div>` : ""}
      ${notesHtml(true)}
      ${S.mode === "race" ? "" : wordList("main")}
      <div class="interim">${S.interim ? "💬 " + esc(S.interim) : "&nbsp;"}</div>
      <div class="challenge-foot">
        <span>${micLabel()}</span>
        ${speakersOnHostMic().length ? `<button class="btn small ghost" data-act="micRestart">🔄 Relancer le micro</button>`
          : one ? `<button class="btn small ghost" data-act="hostMic" data-id="${one.id}" title="Si le micro du téléphone ne marche pas">🖥️ Passer sur le micro de l'écran</button>` : ""}
        <form id="manualForm" class="row inline">${S.mode === "race" ? `<select id="manualTeam"><option value="A">🔴</option><option value="B">🔵</option></select>` : ""}<input id="manualWord" placeholder="Ajouter un mot au clavier (secours / modération)" autocomplete="off"><button class="btn small">➕</button></form>
        ${S.phase === "challenge" ? `<button class="btn small danger" data-act="endNow">⏹️ Terminer</button>` : ""}
      </div>`;
  }

  function viewReview() {
    const block = (g) => {
      const found = S.found.map((f, i) => [f, i]).filter(([f]) => f.g === g);
      const rejected = S.rejected.map((r, i) => [r, i]).filter(([r]) => r.g === g);
      const localVoters = S.players.filter(p => p.local && isActive(p) && canVote(p.id, { g }));
      const count = validCount(g);
      const title = S.mode === "race" ? `${teamLabel(g)} : <b>${count}</b> mot(s)`
        : isCoop() ? `${S.mode === "solo" ? "🎯 " + esc(nameOf("solo")) : "🤝 L'équipe"} : <b>${count}</b> mot(s)${S.target ? ` — record : ${S.target}` : ""}`
        : `<b>${esc(nameOf(S.challenger))}</b> devait citer <b>${S.target}</b> mots`;
      const ok = isCoop() ? count > S.target : count >= S.target;
      return `
      <div class="review-head">
        <div>${title}</div>
        ${S.mode === "race" ? "" : `<div class="review-total ${ok ? "ok" : "err"}">${count}${isCoop() ? "" : " / " + S.target} ${ok ? "✅" : isCoop() ? "" : "❌"}</div>`}
      </div>
      <div class="review-grid">
        <section>
          <h3>✅ Mots validés (${found.filter(([f]) => !f.removed).length})</h3>
          <p class="hint">Clique sur un mot pour le refuser / le remettre (décision de l'hôte).</p>
          <div class="words review-words">${found.map(([f, i]) => `
            <button class="word ${f.bonus ? "bonus " : ""}${f.removed ? "removed" : ""}" data-act="toggleFound" data-i="${i}" title="dit : ${esc(f.said)} (${f.bonus ? "autre orthographe" : esc(P(f.by)?.name || f.by)})">${esc(f.word)}</button>`).join("") || `<span class="muted">Aucun mot reconnu.</span>`}
          </div>
        </section>
        <section>
          <h3>🗳️ Mots non reconnus — on vote ? (${rejected.length})</h3>
          <p class="hint">${isCoop() ? "Pas d'adversaire pour voter : l'hôte accepte (✔️) ou refuse (✖️) les mots."
            : S.mode === "race" ? `L'autre équipe vote sur son téléphone ou ici. Majorité de 👍 = mot accepté.`
            : `Les joueurs (sauf ${esc(nameOf(S.challenger))}) votent sur leur téléphone ou ici. Majorité de 👍 = mot accepté.`}</p>
          <div class="vote-list">${rejected.map(([r, i]) => {
            const { yes, no } = voteTally(r);
            const acc = isAccepted(r);
            return `<div class="vote-item ${acc ? "accepted" : ""}">
              <span class="vote-word">${esc(r.w)}</span>
              ${isCoop() ? "" : `<span class="tally">👍 ${yes} · 👎 ${no}</span>`}
              <span class="local-votes">${localVoters.map(p => `
                <span class="lv"><span class="small">${esc(p.name)}</span>
                  <button class="icon-btn ${r.votes[p.id] === true ? "sel" : ""}" data-act="lvote" data-i="${i}" data-pid="${p.id}" data-yes="1">👍</button>
                  <button class="icon-btn ${r.votes[p.id] === false ? "sel" : ""}" data-act="lvote" data-i="${i}" data-pid="${p.id}" data-yes="0">👎</button></span>`).join("")}
              </span>
              <span class="force">
                <button class="icon-btn ${r.forced === true ? "sel" : ""}" data-act="force" data-i="${i}" data-v="1" title="L'hôte accepte">✔️</button>
                <button class="icon-btn ${r.forced === false ? "sel" : ""}" data-act="force" data-i="${i}" data-v="0" title="L'hôte refuse">✖️</button>
              </span>
            </div>`;
          }).join("") || `<span class="muted">Rien à voter 👌</span>`}</div>
        </section>
      </div>`;
    };
    return `
      ${catTitle()}
      ${groups().map(block).join("")}
      ${S.dupes ? `<p class="muted small">${S.dupes} doublon(s) ignoré(s).</p>` : ""}
      ${S.letterHits.length ? `<p class="muted small">🔤 Refusés (lettre « ${esc(S.letter.toUpperCase())} » interdite) : ${S.letterHits.map(esc).join(", ")}</p>` : ""}
      <details class="heard"><summary>👂 Ce que le micro a entendu</summary><p>${S.heard.map(esc).join(" · ") || "—"}</p></details>
      <div class="center"><button class="btn big primary" data-act="finalize">✅ Valider le résultat</button></div>`;
  }

  function viewRoundEnd() {
    const r = S.result;
    const nextBtn = `<button class="btn big primary" data-act="next">${S.round >= S.totalRounds ? "🏆 Classement final" : "➡️ Manche suivante"}</button>`;
    if (isCoopRes(r)) return `<div class="center-stack">
      ${catTitle()}
      <div class="result ${r.success ? "win" : "lose"}">
        <div class="result-emoji">${r.newRecord ? "🔥" : r.mode === "solo" ? "🎯" : "🤝"}</div>
        <div class="result-text">${r.mode === "solo" ? esc(r.names) + " a cité" : "L'équipe a cité"} <b>${r.count}</b> mot(s)</div>
        <div class="result-delta">${r.newRecord ? (r.record ? `Nouveau record ! (ancien : ${r.record}${r.recordBy ? ` par ${esc(r.recordBy)}` : ""})` : "Premier record !") : r.record ? `Record à battre : ${r.record}${r.recordBy ? ` par ${esc(r.recordBy)}` : ""}` : "Pas encore de record dans cette catégorie"}</div>
        ${r.online ? `<a class="btn small ghost" href="records.html" target="_blank">🏆 Voir tous les records ${r.mode === "solo" ? "Solo" : "Coop"}</a>` : ""}
        ${r.newRecord && r.online ? `<div class="muted small">${r.saved === true ? `🌍 Record enregistré en ligne au nom de <b>${esc(r.names)}</b>` : r.saved === false ? "⚠️ Pas de connexion : record gardé sur ce PC seulement" : "🌍 Enregistrement du record en ligne…"}</div>` : ""}
      </div>
      ${nextBtn}
    </div>`;
    if (r.mode === "race") return `<div class="center-stack">
      ${catTitle()}
      <div class="result win">
        <div class="result-emoji">${r.winner ? TEAMS[r.winner].emoji : "🤝"}</div>
        <div class="result-text">${r.winner ? `<b>${teamLabel(r.winner)}</b> gagne la manche !` : "Égalité !"}</div>
        <div class="result-delta">${teamLabel("A")} +${r.counts.A} · ${teamLabel("B")} +${r.counts.B}</div>
      </div>
      ${nextBtn}
    </div>`;
    return `<div class="center-stack">
      ${catTitle()}
      <div class="result ${r.success ? "win" : "lose"}">
        <div class="result-emoji">${r.success ? "🎉" : "💀"}</div>
        <div class="result-text"><b>${esc(r.name)}</b> ${r.success ? "a réussi" : "a échoué"} : <b>${r.count}</b> / ${r.target}</div>
        <div class="result-delta">${r.delta > 0 ? "+" : ""}${r.delta} points</div>
        <div class="muted">${r.success ? `${r.target} pts pour l'annonce${r.count > r.target ? ` + ${r.count - r.target} mot(s) en plus × 2` : ""}` : `${r.target - r.count} mot(s) manquant(s) : −1 par mot`}</div>
      </div>
      ${resultJokersHtml(r)}
      ${nextBtn}
    </div>`;
  }

  function viewGameEnd() {
    const medals = ["🥇", "🥈", "🥉"];
    const again = `<div class="row center">
        <button class="btn big primary" data-act="replay">🔁 Rejouer</button>
        <button class="btn big" data-act="lobby">🏠 Salon</button>
      </div>`;
    if (isTeamMode()) {
      const [w, l] = ["A", "B"].sort((a, b) => S.teamScores[b] - S.teamScores[a]);
      const tie = S.teamScores.A === S.teamScores.B;
      return `<div class="center-stack">
        <h1 class="final-title">${tie ? "🤝 Égalité parfaite !" : `🏆 ${teamLabel(w)} gagne !`}</h1>
        <div class="podium">${[w, l].map((t, i) => `
          <div class="podium-step p${tie ? 1 : i + 1}"><div class="medal">${tie ? "🥇" : medals[i]}</div><div class="pname">${teamLabel(t)}</div>
          <div class="muted small">${S.players.filter(p => p.team === t).map(p => esc(p.name)).join(" & ")}</div><div class="pscore">${S.teamScores[t]} pts</div></div>`).join("")}
        </div>
        ${again}
      </div>`;
    }
    if (isCoop()) return `<div class="center-stack">
        <h1 class="final-title">${S.mode === "solo" ? "🎯 Bravo !" : "🤝 Bravo l'équipe !"}</h1>
        <div class="big-label"><b>${S.coopTotal}</b> mots en ${S.totalRounds} manche(s)</div>
        <div class="muted">${S.players.map(p => esc(p.name)).join(", ")}</div>
        <a class="btn ghost" href="records.html" target="_blank">🏆 Voir tous les records ${S.mode === "solo" ? "Solo" : "Coop"}</a>
        ${again}
      </div>`;
    const sorted = S.players.slice().sort((a, b) => b.score - a.score);
    return `<div class="center-stack">
      <h1 class="final-title">🏆 Fin de la partie !</h1>
      <div class="podium">${sorted.slice(0, 3).map((p, i) => `
        <div class="podium-step p${i + 1}"><div class="medal">${medals[i]}</div><div class="pname">${esc(p.name)}</div><div class="pscore">${p.score} pts</div></div>`).join("")}
      </div>
      <ol class="final-list">${sorted.slice(3).map(p => `<li>${esc(p.name)} — ${p.score} pts</li>`).join("")}</ol>
      <div class="row center">
        <button class="btn big primary" data-act="replay">🔁 Rejouer</button>
        <button class="btn big" data-act="lobby">🏠 Salon</button>
      </div>
    </div>`;
  }

  /* ===================== Événements ===================== */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const act = b.dataset.act;
    switch (act) {
      case "kick": if (confirm("Retirer ce joueur ?")) removePlayer(b.dataset.id); break;
      case "bid": if (hostCanBid() && sameTurn(b.dataset.seq)) placeBid(S.currentBidder, Number(b.dataset.v)); break;
      case "bidCustom": { const v = Number($("#customBid")?.value); if (v > S.highestBid && hostCanBid() && sameTurn(b.dataset.seq)) placeBid(S.currentBidder, v); break; }
      case "pass": if (hostCanBid() && sameTurn(b.dataset.seq)) pass(S.currentBidder); break;
      case "takeover": if (S.phase === "bidding" && Number(b.dataset.seq) === S.turnSeq) { hostTakeover = true; turnAt = Date.now(); render(); } break;
      case "endNow": endChallenge(); break;
      case "hostMic": { const p = P(b.dataset.id); if (p) setHostMic(p.id, !p.hostMic); break; }
      case "setMode": {
        if (S.phase !== "lobby" || !MODES[b.dataset.mode] || S.players.length > maxOf(b.dataset.mode)) break;
        if (S.round > 0 && S.round < S.totalRounds && settings.mode !== b.dataset.mode && !confirm("Une partie est en cours : changer de mode la recommencera de zéro. Continuer ?")) break;
        if (settings.mode !== b.dataset.mode) S.round = 0;
        settings.mode = b.dataset.mode; saveSettings(); update(); break;
      }
      case "team": { const p = P(b.dataset.id); if (p && S.phase === "lobby") { p.team = p.team === "A" ? "B" : "A"; update(); } break; }
      case "micRestart": stopLocalMic(); setTimeout(startLocalMic, 300); break;
      case "toggleFound": { const f = S.found[+b.dataset.i]; if (f) { f.removed = !f.removed; update(); } break; }
      case "lvote": { const r = S.rejected[+b.dataset.i]; if (r) vote(b.dataset.pid, r.w, b.dataset.yes === "1"); break; }
      case "force": {
        const r = S.rejected[+b.dataset.i]; if (!r) break;
        const v = b.dataset.v === "1";
        r.forced = r.forced === v ? null : v; update(); break;
      }
      case "finalize": finalizeRound(); break;
      case "jkUse": onJoker(b.dataset.pid, true, b.dataset.target || null, b.dataset.announce === "1"); break;
      case "jkKeep": onJoker(b.dataset.pid, false); break;
      case "jkSkip": resolveJokers(); break;
      case "pickCat": onPick("host", b.dataset.id); break;
      case "jkContinue": proceedRound(); break;
      case "next": afterRound(); break;
      case "replay": startGame(false); break;
      case "lobby": goLobby(); break;
      case "catsAll": setEnabled(allCats().filter(c => !ADULT.has(c.id)).map(c => c.id), true); renderCats(); break;
      case "catsNone": setEnabled(allCats().map(c => c.id), false); renderCats(); break;
      case "packToggle": {
        const id = b.dataset.id;
        openPack = openPack === id ? null : id;
        renderCats();
        const d = $("#packDetail"); if (d) d.scrollIntoView({ block: "nearest", behavior: "smooth" });
        break;
      }
      case "packAll": case "packNone": {
        const p = packsWithCats().find(x => x.id === b.dataset.id); if (!p) break;
        setEnabled(p.list.map(c => c.id), act === "packAll"); renderCats(); break;
      }
      case "seg": {
        const inp = $("#" + b.dataset.target); if (!inp) break;
        inp.value = b.dataset.v; readSettings(); break;
      }
      case "editcat": {
        e.preventDefault();
        const c = customCats.find(x => x.id === b.dataset.id); if (!c) break;
        $("#ccId").value = c.id; $("#ccName").value = c.name; $("#ccEmoji").value = c.emoji || ""; $("#ccWords").value = c.words;
        $(".custom-cat").open = true; $("#ccName").focus(); break;
      }
      case "delcat": {
        e.preventDefault();
        if (!confirm("Supprimer cette catégorie perso ?")) break;
        customCats = customCats.filter(x => x.id !== b.dataset.id);
        localStorage.setItem(LS_CUSTOM, JSON.stringify(customCats));
        renderCats(); break;
      }
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.id === "customBid") {
      e.preventDefault();
      const v = Number(e.target.value); if (v > S.highestBid && hostCanBid() && sameTurn(e.target.dataset.seq)) placeBid(S.currentBidder, v);
    }
  });

  document.addEventListener("submit", (e) => {
    if (e.target.id === "manualForm") {
      e.preventDefault();
      const inp = $("#manualWord");
      const v = inp.value.trim();
      inp.value = "";
      if (v && (S.phase === "challenge" || S.phase === "finishing" || S.phase === "review")) handleSpeech(v, null, "clavier", S.mode === "race" ? ($("#manualTeam")?.value || "A") : "main");
    }
  });

  $("#addLocalForm").addEventListener("submit", (e) => {
    e.preventDefault();
    addLocal($("#localName").value);
    $("#localName").value = "";
    $("#localName").focus();
  });

  $("#catList").addEventListener("change", (e) => {
    const t = e.target;
    if (t.dataset.cat) setEnabled([t.dataset.cat], t.checked);
    else if (t.dataset.pack) {
      const p = packsWithCats().find(x => x.id === t.dataset.pack); if (!p) return;
      // pack partiellement coché -> on coche tout ; sinon on suit la case
      const all = p.list.every(c => isEnabled(c.id));
      setEnabled(p.list.map(c => c.id), !all);
    } else return;
    renderCats();
  });

  $("#customCatForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#ccName").value.trim();
    const words = $("#ccWords").value.trim();
    if (!name || !words) return;
    const id = $("#ccId").value || "perso-" + uid();
    const cat = { id, name, emoji: $("#ccEmoji").value.trim() || "🎯", words, custom: true };
    const i = customCats.findIndex(c => c.id === id);
    if (i >= 0) customCats[i] = cat; else customCats.push(cat);
    setEnabled([id], true);
    openPack = "mes-categories";
    localStorage.setItem(LS_CUSTOM, JSON.stringify(customCats));
    e.target.reset(); $("#ccId").value = "";
    $(".custom-cat").open = false;
    renderCats();
  });
  $("#ccCancel").addEventListener("click", () => { $("#customCatForm").reset(); $("#ccId").value = ""; $(".custom-cat").open = false; });

  ["#setRounds", "#setDuration", "#setBidTime", "#setJokers", "#setAmbiance", "#setVoiceBids"].forEach(s => $(s).addEventListener("change", readSettings));
  // mode demandé dans l'adresse (liens de l'accueil : host.html?mode=duo)
  const urlMode = new URLSearchParams(location.search).get("mode");
  if (MODES[urlMode]) { settings.mode = urlMode; saveSettings(); }
  $("#setAmbiance").checked = Sound.ambiance;
  $("#setVoiceBids").checked = settings.voiceBids !== false;
  $("#setJokers").checked = settings.jokers !== false;
  $("#btnStart").addEventListener("click", () => {
    if (S.round > 0 && S.round < S.totalRounds && !confirm("Une partie est en cours. Recommencer de zéro (scores remis à 0) ?")) return;
    startGame(false);
  });
  $("#btnResume").addEventListener("click", () => startGame(true));
  $("#btnLobby").addEventListener("click", () => { if (confirm("Revenir au salon ? La manche en cours sera annulée.")) { if (["draw", "jokers", "pick", "jokerReveal", "bidding", "countdown", "challenge", "finishing", "review"].includes(S.phase)) S.round = Math.max(0, S.round - 1); goLobby(); } });
  $("#btnMute").addEventListener("click", (e) => { e.currentTarget.textContent = Sound.toggle() ? "🔇" : "🔊"; });
  $("#btnMute").textContent = Sound.muted ? "🔇" : "🔊";
  $("#joinBox").addEventListener("click", async (e) => {
    if (e.target.id === "retryNet") { e.preventDefault(); openRoom(); }
    const button = e.target.closest("#btnCopyCode, #btnCopy");
    if (!button) return;
    const copyCode = button.id === "btnCopyCode";
    try {
      await navigator.clipboard.writeText(copyCode ? S.code : joinUrl());
      if (!button.isConnected) return;
      button.textContent = "✅ Copié";
    } catch (_) {
      if (!button.isConnected) return;
      if (copyCode) {
        const range = document.createRange();
        range.selectNodeContents($("#joinCode"));
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      } else {
        $("#joinLinkInput").select();
      }
      button.textContent = "Texte sélectionné";
    }
    clearTimeout(button.copyTimer);
    button.copyTimer = setTimeout(() => {
      button.textContent = copyCode ? "📋 Copier le code" : "📋 Copier le lien";
    }, 1500);
  });

  $("#btnMicTest").addEventListener("click", () => window.QALPG.micDiagnostic($("#micTestOut"), 8));

  window.addEventListener("beforeunload", (e) => {
    if (S.phase !== "lobby" && S.phase !== "gameEnd") { e.preventDefault(); e.returnValue = ""; }
  });

  // Pour les tests automatisés / la console
  window.__qalpgHost = { S, handleSpeech, handleInterim, voiceBid, addLocal, placeBid, pass, endChallenge, finalizeRound, afterRound, startGame , onJoker, resolveJokers, onPick, proceedRound, setHand: (h) => { hand = h; update(); }, getHand: () => hand, getMods: () => mods };

  /* ===================== Démarrage ===================== */
  restore();
  $("#setRounds").value = settings.rounds;
  $("#setDuration").value = settings.duration;
  $("#setBidTime").value = settings.bidTime;
  syncSeg();
  renderCats();
  openRoom();
  renderJoin();
  update();
})();
