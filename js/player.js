/*
 * Manette joueur (téléphone) : rejoint la partie de l'hôte via PeerJS,
 * permet de surenchérir, de parler dans le micro pendant le défi et de voter.
 */
(function () {
  const { $, esc, renderInto, Sound, Listener, askMicPermission, micHelp, micDiagnostic, isIOS, Net, keepAwake } = window.QALPG;

  const params = new URLSearchParams(location.search);
  let code = (params.get("code") || localStorage.getItem("qalpg-last-code") || "").toUpperCase();
  let myName = localStorage.getItem("qalpg-name") || "";
  let pid = null;            // id attribué par l'hôte
  let S = null;              // dernier état reçu
  let peer = null, conn = null;
  let joined = false, connecting = false, kicked = false;
  let retryTimer = null;
  let lastRx = 0;
  let welcomedConn = null;   // connexion sur laquelle l'hôte nous a accueillis (« welcome »)            // dernier message reçu de l'hôte (pour détecter une connexion morte)
  let listener = null, micState = "", micDetail = "", myInterim = "", flushing = false;
  let lastInterimSent = 0;
  let myVoice = localStorage.getItem("qalpg-voicebid") !== "0";   // ce joueur veut annoncer à la voix
  let prevPhase = null, prevBidder = null, prevRemaining = null, prevRecord = false, prevGoal = false;
  let prevTurnSeq = null, turnShownAt = 0;
  /** C'est bien mon tour, et le tour n'a pas commencé à l'instant (un double tap ne « déborde » pas) ? */
  const myBidTurn = () => S && S.phase === "bidding" && S.currentBidder === myKey() && Date.now() - turnShownAt > 400;
  let myJoker = null;        // mon joker (secret : envoyé par l'hôte à moi seul)
  const JK = window.QALPG_JOKER;
  const app = $("#app");

  /* ---------------- Connexion ---------------- */
  function savedPidFor(c) { return localStorage.getItem("qalpg-pid-" + c); }

  function connect() {
    if (!Net.available()) { showJoin("Le module réseau n'a pas pu être chargé. Vérifie ta connexion internet."); return; }
    connecting = true;
    netBar("Connexion à la partie " + code + "…");
    try { conn && conn.close(); } catch (_) {}
    if (!peer || peer.destroyed || peer.disconnected) {
      try { peer && peer.destroy(); } catch (_) {}
      const myPeer = new window.Peer({ debug: 1 });
      peer = myPeer;
      // Les événements d'un ancien « peer » (remplacé lors d'une reconnexion) sont ignorés :
      // sinon sa fermeture relance une reconnexion, qui ferme la nouvelle connexion… en boucle.
      const current = () => peer === myPeer;
      myPeer.on("open", () => { if (current()) openConn(); });
      myPeer.on("error", (e) => {
        if (!current()) return;
        console.warn("PeerJS", e.type, e);
        if (e.type === "peer-unavailable") {
          if (!joined) { connecting = false; netBar(); showJoin("Partie introuvable. Vérifie le code (l'écran hôte doit être ouvert)."); }
          else scheduleRetry();
        } else if (["network", "server-error", "socket-error", "socket-closed", "disconnected"].includes(e.type)) {
          scheduleRetry();
        }
      });
      myPeer.on("disconnected", () => { if (current() && joined) scheduleRetry(); });
    } else {
      openConn();
    }
  }

  function openConn() {
    const c = peer.connect(Net.peerId(code), { reliable: true });
    conn = c;
    const current = () => conn === c;   // même principe : on ignore les événements d'une ancienne connexion
    // une tentative qui n'aboutit pas en 5 s est relancée (sinon le téléphone peut rester bloqué sur « Connexion… »)
    // idem si la connexion s'ouvre mais que l'hôte ne nous accueille pas (message « hello » perdu)
    setTimeout(() => { if (joined && !kicked && current() && (!c.open || welcomedConn !== c)) forceReconnect(); }, 5000);
    c.on("open", () => { if (current()) c.send({ t: "hello", name: myName, pid: savedPidFor(code) }); });
    c.on("data", (m) => { if (!current()) return; lastRx = Date.now(); onMessage(m); });
    c.on("close", () => { if (current() && !kicked && joined) scheduleRetry(); });
    c.on("error", () => { if (current() && joined) scheduleRetry(); });
  }

  function scheduleRetry(delay = 1000) {
    if (kicked) return;
    netBar("Reconnexion en cours…");
    clearTimeout(retryTimer);
    retryTimer = setTimeout(forceReconnect, delay);
  }

  /** Repart de zéro : nouvelle connexion au serveur et à l'hôte (l'hôte nous reconnaît grâce à notre id sauvegardé). */
  function forceReconnect() {
    if (kicked || !code) return;
    clearTimeout(retryTimer);
    lastRx = Date.now();     // évite de relancer en boucle pendant la reconnexion
    const oldConn = conn, oldPeer = peer;
    conn = null; peer = null;
    try { oldConn && oldConn.close(); } catch (_) {}
    try { oldPeer && oldPeer.destroy(); } catch (_) {}
    connect();
  }

  // Battement de cœur : un « ping » toutes les 3 s ; si l'hôte ne répond plus depuis 10 s, on se reconnecte.
  setInterval(() => {
    if (!joined || kicked || document.hidden) return;
    if (conn && conn.open) send({ t: "ping" });
    if (Date.now() - lastRx > 10000) forceReconnect();
  }, 3000);

  // Retour sur la page après avoir changé d'appli / verrouillé le téléphone : on vérifie tout de suite la connexion.
  function onBack() {
    if (!joined || kicked || document.hidden) return;
    if (!conn || !conn.open) { forceReconnect(); return; }
    // la connexion a l'air ouverte, mais elle peut être morte : on vérifie que l'hôte répond
    const t = Date.now();
    send({ t: "ping" });
    setTimeout(() => { if (joined && !kicked && lastRx < t) forceReconnect(); }, 1500);
  }
  document.addEventListener("visibilitychange", onBack);
  window.addEventListener("pageshow", onBack);
  window.addEventListener("online", onBack);
  window.addEventListener("focus", onBack);

  function send(msg) { if (conn && conn.open) { try { conn.send(msg); } catch (_) {} } }

  function onMessage(msg) {
    if (!msg) return;
    if (msg.t === "welcome") {
      pid = msg.pid; joined = true; connecting = false; welcomedConn = conn;
      myName = msg.name;
      localStorage.setItem("qalpg-pid-" + code, pid);
      localStorage.setItem("qalpg-last-code", code);
      netBar();
      $("#meBadge").textContent = "👤 " + myName;
      $("#meBadge").classList.remove("hidden");
      window.__qalpgWantAwake = true; keepAwake();
    } else if (msg.t === "state") {
      S = msg.s; pid = msg.you || pid; myJoker = msg.joker || null;
      onState();
    } else if (msg.t === "replaced") {
      // le même joueur s'est connecté depuis un autre onglet / appareil : on s'efface au lieu de se battre pour la place
      kicked = true; joined = false;
      try { conn.close(); } catch (_) {}
      stopMic();
      showJoin("Ton profil est maintenant utilisé sur un autre onglet ou appareil. Appuie sur « C'est parti » pour le reprendre ici.");
    } else if (msg.t === "full") {
      kicked = true; joined = false;
      try { conn.close(); } catch (_) {}
      showJoin(`La partie est complète : ${msg.max || 3} joueurs maximum en mode ${msg.mode || "coop"}.`);
    } else if (msg.t === "kicked") {
      kicked = true; joined = false;
      try { conn.close(); } catch (_) {}
      localStorage.removeItem("qalpg-pid-" + code);
      stopMic();
      showJoin("Tu as été retiré de la partie par l'hôte.");
    }
  }

  /* ---------------- Micro ---------------- */
  function startMic() {
    if (!Listener.supported()) { micState = "unsupported"; send({ t: "mic", state: micState }); return; }
    if (!listener) {
      listener = new Listener({
        onFinal: (t, alts) => {
          myInterim = "";
          send({ t: "speech", text: t, alts });
          render();
        },
        onInterim: (t) => {
          myInterim = t;
          const now = Date.now();
          if (now - lastInterimSent > 300) { lastInterimSent = now; send({ t: "interim", text: t }); }
          const el = $("#myInterim"); if (el) el.textContent = t ? "💬 " + t : "";
        },
        onState: (st, d) => {
          micState = st; micDetail = d || "";
          send({ t: "mic", state: st + (d ? " (" + d + ")" : "") });
          render();
        },
      });
    }
    listener.start();
  }
  function stopMic() { if (listener && listener.active) listener.stop(); }

  /* ---------------- Réactions à l'état ---------------- */
  function onState() {
    const amChallenger = amSpeaker();
    const onHostMic = !!(me() && me().hostMic);   // je parle dans le micro de l'écran principal
    if (onHostMic && listener && listener.active && S.phase !== "finishing") stopMic();
    // micro : on le démarre dès le décompte pour qu'il soit prêt au GO
    if (amChallenger && (S.phase === "countdown" || S.phase === "challenge")) {
      // sur iPhone, un démarrage sans toucher de l'écran est refusé : le joueur appuie sur « Activer le micro »
      if ((!listener || !listener.active) && !isIOS && !onHostMic) startMic();
    } else if (amChallenger && S.phase === "finishing") {
      // fin du temps : le micro termine d'analyser la phrase en cours, l'envoie, puis prévient l'hôte
      if (!flushing) {
        flushing = true;
        if (listener && listener.active) listener.finish(() => send({ t: "flushed" }), 4000);
        else send({ t: "flushed" });
      }
    } else if (S.phase === "bidding" && S.currentBidder === myKey() && S.voiceBids && myVoice) {
      // mon tour d'enchère : le micro écoute « 7 ! » ou « stop ! » (sur iPhone, il faut appuyer sur le bouton)
      if ((!listener || !listener.active) && !isIOS && !onHostMic && prevBidder !== myKey()) startMic();
    } else if (listener && listener.active && S.phase !== "challenge") {
      setTimeout(() => { if (!S || (S.phase !== "challenge" && !(S.phase === "bidding" && S.currentBidder === myKey() && myVoice))) stopMic(); }, 1500);
    }
    if (S.phase !== "finishing") flushing = false;
    // sons & vibrations
    if (S.phase !== prevPhase) {
      if (S.phase === "challenge") Sound.play("go");
      if (S.phase === "roundEnd" && S.result) Sound.play(S.result.success ? "win" : "lose");
      if (S.phase === "countdown") Sound.drumroll(Math.max(1, S.countdown || 3));
      if (S.phase === "jokers" && S.jkDeciders.includes(pid)) { navigator.vibrate?.([60, 40, 60]); Sound.play("joker"); }
      if (S.phase === "jokerReveal") Sound.play("joker");
    }
    // ambiance pendant le défi, sauf sur le téléphone de celui qui parle (son micro l'entendrait)
    if (S.phase === "challenge" && !amSpeaker()) {
      if (S.remaining !== prevRemaining) Sound.tension(S.remaining);
      if (S.recordPlayed && !prevRecord) Sound.play("record");
      else if (S.goalPlayed && !prevGoal) Sound.play("goal");
    }
    prevRemaining = S.remaining; prevRecord = !!S.recordPlayed; prevGoal = !!S.goalPlayed;
    if (S.phase === "bidding" && S.currentBidder === myKey() && prevBidder !== myKey()) {
      navigator.vibrate?.([80, 60, 80]);
      Sound.play("bid");
    }
    if (S.currentBidder !== prevBidder || S.turnSeq !== prevTurnSeq) turnShownAt = Date.now();
    prevPhase = S.phase; prevBidder = S.currentBidder; prevTurnSeq = S.turnSeq;
    render();
  }

  /* ---------------- Rendu ---------------- */
  const me = () => S && S.players.find(p => p.id === pid);
  const TEAMS = { A: "🔴 Équipe Rouge", B: "🔵 Équipe Bleue" };
  const isTeamId = (id) => id === "A" || id === "B";
  const nameOf = (id) => isTeamId(id) ? TEAMS[id] : id === "coop" ? "L'équipe" : id === "race" ? "Les deux équipes" : (S.players.find(p => p.id === id) || {}).name || "?";
  const teamMode = () => S && (S.mode === "duo" || S.mode === "race");
  /** Je joue pour moi, ou pour mon équipe en mode duo (enchères). */
  const myKey = () => S && S.mode === "duo" ? (me() || {}).team : pid;
  const amSpeaker = () => !!(S && (S.speakers || []).includes(pid));
  const groupOf = (id) => S && S.mode === "race" ? ((S.players.find(p => p.id === id) || {}).team || "A") : "main";
  const myGroup = () => groupOf(pid);
  const groupCount = (g) => S.found.filter(f => (f.g || "main") === g).length;

  function catTitle() {
    return S.category ? `<div class="cat-title small-cat"><span class="cat-emoji">${esc(S.category.emoji)}</span>${esc(S.category.name)}</div>` : "";
  }

  function render() {
    if (!joined || !S) return;
    document.body.dataset.phase = S.phase;
    const v = ({
      lobby: vLobby, draw: vDraw, jokers: vJokers, pick: vPick, jokerReveal: vJokerReveal, bidding: vBidding, countdown: vCountdown, challenge: vChallenge, finishing: vChallenge,
      review: vReview, roundEnd: vRoundEnd, gameEnd: vGameEnd,
    }[S.phase] || vLobby)();
    const m = me();
    const jd = myJoker && JK(myJoker);
    const jk = jd && S.phase !== "jokers" && S.phase !== "lobby" ? `<div class="my-joker muted">🃏 Ton joker secret : ${jd.emoji} ${esc(jd.name)}${jd.reveal === "passive" ? " (passif)" : ""}</div>` : "";
    renderInto(app, v + (m ? `<div class="my-score">Ton score : <b>${m.score}</b> pts${S.round ? ` · Manche ${S.round}/${S.totalRounds}` : ""}${jk}</div>` : ""));
  }

  function vLobby() {
    return `<div class="center-stack">
      <h2>✅ Tu es dans la partie !</h2>
      <p>En attente du lancement par l'hôte…</p>
      ${S.mode && S.mode !== "classic" ? `<p class="big-label">${{ duo: "⚔️ Duo — enchères", race: "🏁 Duo — en même temps", coop: "🤝 Coop", solo: "🎯 Solo" }[S.mode] || ""}</p>` : ""}
      ${teamMode() && me() ? `<p>Ton équipe : <b>${TEAMS[me().team] || "?"}</b> <span class="muted small">(l'hôte peut te changer d'équipe)</span></p>` : ""}
      <ul class="player-list compact">${S.players.map(p => `<li class="${p.id === pid ? "me" : ""}">${p.local ? "🖥️" : "📱"} ${esc(p.name)}${teamMode() && TEAMS[p.team] ? " " + TEAMS[p.team].slice(0, 2) : ""}</li>`).join("")}</ul>
      <form id="renameForm" class="row"><input id="renameInput" maxlength="20" value="${esc(myName)}" placeholder="Pseudo"><button class="btn small">✏️ Renommer</button></form>
      <button class="btn ghost" id="btnMicTest">🎤 Tester mon micro</button>
      <div id="micTestOut" class="small"></div>
      ${Listener.supported() ? "" : `<p class="hint warn">⚠️ Ton navigateur ne gère pas la reconnaissance vocale. Utilise Chrome (Android) ou Safari (iPhone). Tu pourras quand même taper tes mots.</p>`}
    </div>`;
  }

  function vDraw() {
    return `<div class="center-stack"><div class="big-label">Manche ${S.round}</div><div class="roulette">🎲 Tirage…</div></div>`;
  }

  /* ----- Jokers ----- */
  function vJokers() {
    const def = myJoker && JK(myJoker);
    const deciding = S.jkDeciders.includes(pid) && !S.jkDecided.includes(pid);
    let body;
    if (!def) body = `<p class="muted">Tu n'as plus de joker. Les autres décident…</p>`;
    else if (def.reveal === "passive") body = `<div class="jk-card"><div class="jk-name">${def.emoji} ${esc(def.name)}</div><div class="jk-desc">${esc(def.desc)}</div><div class="muted small">Rien à faire : il se déclenche tout seul.</div></div>`;
    else if (!deciding) body = `<div class="jk-card done"><div class="jk-name">${def.emoji} ${esc(def.name)}</div><div class="muted">✅ Tu le gardes pour plus tard.</div></div>`;
    else {
      const targets = (def.id === "swap" || def.id === "steal" ? S.players.map(p => p.id) : S.order).filter(id => id !== pid);
      let actions;
      if (def.target) actions = `<p class="small">Qui vises-tu ?</p><div class="jk-targets">${targets.map(t => `<button class="btn primary" data-act="jkUse" data-target="${t}">🎯 ${esc(nameOf(t))}</button>`).join("")}</div>`;
      else if (def.reveal === "choice") actions = `<button class="btn big primary" data-act="jkUse" data-announce="1">🔊 Activer et l'annoncer</button>
        <button class="btn big primary" data-act="jkUse" data-announce="0">🤫 Activer en secret (surprise à la fin)</button>`;
      else actions = `<button class="btn big primary" data-act="jkUse">⚡ Activer maintenant</button>`;
      body = `<div class="jk-card"><div class="jk-name">${def.emoji} ${esc(def.name)}</div><div class="jk-desc">${esc(def.desc)}</div>
        ${actions}<button class="btn ghost" data-act="jkKeep">Garder pour une prochaine manche</button></div>`;
    }
    return `${catTitle()}
      <div class="big-label">🃏 Jokers <span class="pill ${S.jkRemaining <= 5 ? "danger" : ""}">⏱️ ${S.jkRemaining}s</span></div>
      ${body}`;
  }
  function vPick() {
    const mine = S.pickBy === pid;
    return `<div class="center-stack">
      <div class="big-label">🎯 ${mine ? "Choisis la catégorie !" : `<b>${esc(nameOf(S.pickBy))}</b> choisit la catégorie…`} <span class="pill">⏱️ ${S.pickRemaining}s</span></div>
      ${mine ? `<div class="pick-options">${S.pickOptions.map(o => `<button class="btn big primary" data-act="pickCat" data-id="${esc(o.id)}">${esc(o.emoji)} ${esc(o.name)}</button>`).join("")}</div>` : ""}
    </div>`;
  }
  function vJokerReveal() {
    return `<div class="center-stack">${catTitle()}<div class="big-label">🃏 Jokers !</div>
      <div class="jk-announce">${S.announce.map(a => `<div class="jk-line">${esc(a)}</div>`).join("")}</div></div>`;
  }
  function notesHtml() {
    return S.notes && S.notes.length ? `<div class="jk-notes compact">${S.notes.map(n => `<div>${esc(n)}</div>`).join("")}</div>` : "";
  }

  function vBidding() {
    const myTurn = S.currentBidder === myKey();
    const inRound = S.order.includes(myKey());
    const passed = S.passed.includes(myKey());
    const next = S.highestBid + 1;
    let body;
    if (S.banned && S.banned.includes(pid)) body = `<p class="muted">⛔ Tu es banni(e) de cette manche. Tu pourras quand même voter.</p>`;
    else if (!inRound) body = `<p class="muted">Tu rejoindras la prochaine manche. Regarde l'écran !</p>`;
    else if (passed) body = `<p class="muted">🏳️ Tu t'es couché pour cette manche.</p>`;
    else if (myTurn) body = `
      <div class="your-turn">🔥 À toi ! ${S.bidRemaining != null ? `<span class="pill ${S.bidRemaining <= 5 ? "danger" : ""}">⏱️ ${S.bidRemaining}s</span>` : ""}</div>
      <div class="bid-buttons phone">
        <button class="btn huge primary" data-act="bid" data-v="${next}">J'en cite ${next} !</button>
        <div class="row">
          <button class="btn big" data-act="bid" data-v="${next + 1}">${next + 1}</button>
          <button class="btn big" data-act="bid" data-v="${next + 2}">${next + 2}</button>
          <button class="btn big" data-act="bid" data-v="${next + 4}">${next + 4}</button>
        </div>
        <div class="row"><input id="customBid" type="number" inputmode="numeric" min="${next}" max="999" placeholder="Autre : ${next}+"><button class="btn" data-act="bidCustom">OK</button></div>
        <button class="btn big danger" data-act="pass" ${S.highestBid ? "" : "disabled"}>🏳️ Je m'arrête</button>
        ${S.voiceBids && me() && me().hostMic ? `<p class="hint">🖥️ Tu peux aussi annoncer à voix haute dans le micro de l'écran principal.</p>` : ""}
        ${S.voiceBids && !(me() && me().hostMic) ? (myVoice
          ? (listener && listener.active && micState === "listening"
              ? `<div class="voice-bid">🎤 Je t'écoute : dis <b>« ${next} ! »</b> ou <b>« stop ! »</b><br><span id="myInterim" class="muted">${myInterim ? "💬 " + esc(myInterim) : ""}</span></div>`
              : `<button class="btn big" data-act="voiceBid">🎤 Annoncer à la voix</button>`)
            + `<button class="btn small ghost" data-act="voiceToggle">Plutôt cliquer (couper la voix)</button>`
          : `<button class="btn small ghost" data-act="voiceToggle">🎤 Annoncer à la voix</button>`) : ""}
        ${S.voiceMsg && Date.now() - S.voiceMsg.at < 3000 ? `<p class="warn">${esc(S.voiceMsg.text)}</p>` : ""}
        ${S.highestBid ? "" : `<p class="hint">Tu ouvres les enchères : annonce au moins 1.</p>`}
      </div>`;
    else body = `<p>Au tour de <b>${esc(nameOf(S.currentBidder))}</b>…</p>`;
    return `${catTitle()}
      <div class="bid-current small">
        ${S.highestBid ? `<div class="muted">Plus grosse annonce</div><div class="bid-value">${S.highestBid}</div><div>par <b>${esc(nameOf(S.highestBidder))}</b>${S.highestBidder === myKey() ? (S.mode === "duo" ? " (ton équipe)" : " (toi)") : ""}</div>`
          : `<div class="muted">Aucune annonce</div>`}
      </div>
      ${body}`;
  }

  function micBlock() {
    if (me() && me().hostMic) return `<div class="mic-on">🖥️ Parle dans le <b>micro de l'écran principal</b> !</div>
      <p class="hint">Ton téléphone n'écoute pas : approche-toi du PC.</p>
      <button class="btn small ghost" data-act="phoneMic">📱 Réessayer avec mon micro</button>`;
    const hostBtn = `<button class="btn" data-act="useHostMic">🖥️ Parler dans le micro de l'écran principal</button>`;
    let status;
    if (micState === "paused") status = `<div class="warn">⏸️ Le micro s'est mis en pause.</div>`;
    else if (micState === "listening") status = `<div class="mic-on">🎤 Je t'écoute… parle !</div>`;
    else if (micState === "denied") status = `<div class="err">🚫 Micro refusé (${esc(micDetail || "?")}).</div><p class="hint warn">${esc(micHelp(micDetail))}</p>`;
    else if (micState === "unsupported") status = `<div class="warn">Micro non supporté : tape tes mots ci-dessous.</div>`;
    else if (micState === "error") status = `<div class="warn">⚠️ Souci avec le micro. Réessaie, ou tape tes mots ci-dessous.</div>`;
    else status = isIOS ? `<div class="mic-on">👇 Appuie pour activer ton micro, puis parle !</div>`
      : `<div class="warn">Le micro ne s'est pas lancé tout seul ?</div>`;
    return `${status}
      ${micState !== "listening" && micState !== "unsupported" ? `<button class="btn huge primary" data-act="mic">🎤 ${micState === "paused" ? "Relancer" : "Activer"} le micro</button>` : ""}
      ${micState !== "listening" || isIOS ? hostBtn : ""}
      <div id="myInterim" class="interim">${myInterim ? "💬 " + esc(myInterim) : ""}</div>
      ${["unsupported", "denied", "error"].includes(micState) ? `<form id="typeForm" class="row"><input id="typeWord" placeholder="Tape un mot" autocomplete="off" autocapitalize="off"><button class="btn">➕</button></form>` : ""}`;
  }

  function vCountdown() {
    const amCh = amSpeaker();
    const label = (S.mode === "coop" || S.mode === "solo") ? `${S.mode === "solo" ? "🎯 Solo" : "🤝 Tous ensemble"} : un max de mots !${S.target ? ` Record : <b>${S.target}</b>${S.recordBy ? ` (${esc(S.recordBy)})` : ""}` : ""}`
      : S.mode === "race" ? `🏁 ${TEAMS[myGroup()] || ""} : un max de mots, plus que l'autre équipe !`
      : amCh ? `C'est ${S.mode === "duo" ? "ton équipe" : "toi"} ! Cite${S.mode === "duo" ? "z" : ""} <b>${S.target}</b> mots !`
      : `<b>${esc(nameOf(S.challenger))}</b> doit citer <b>${S.target}</b> mots`;
    return `<div class="center-stack">
      ${catTitle()}
      <div class="big-label">${label}</div>
      <div class="countdown" data-n="${S.countdown}">${S.countdown}</div>
      ${notesHtml()}
      ${amCh ? micBlock() : ""}
    </div>`;
  }

  function vChallenge() {
    const amCh = amSpeaker();
    const g = amCh ? myGroup() : "main";
    const count = S.mode === "race" ? groupCount(g) : groupCount("main");
    const pct = S.target ? Math.min(100, Math.round(count / Math.max(1, S.target) * 100)) : 100;
    const other = S.mode === "race" ? (g === "A" ? "B" : "A") : null;
    return `${catTitle()}
      <div class="challenge-grid phone">
        <div class="counter ${S.target && count >= S.target ? "reached" : ""}">${S.mode === "race" ? `<div class="muted small">${TEAMS[g]}</div>` : ""}<div class="count">${count}${S.target ? `<span>/${S.target}</span>` : ""}</div>${S.target ? `<div class="bar"><div style="width:${pct}%"></div></div>` : ""}</div>
        <div class="timer ${S.remaining <= 10 ? "danger" : ""}"><div class="time">${S.phase === "finishing" ? "⏳" : S.remaining + "s"}</div></div>
      </div>
      ${other ? `<p class="muted">${TEAMS[other]} : <b>${groupCount(other)}</b> mot(s)</p>` : ""}
      ${notesHtml()}
      ${S.phase === "finishing" ? `<p class="flash finishing">⏱️ Temps écoulé ! Analyse des derniers mots…</p>`
        : amCh ? micBlock() + (S.mode === "classic" || S.mode === "duo" ? `<button class="btn small ghost" data-act="done">⏹️ ${S.mode === "duo" ? "On a fini" : "J'ai fini"}</button>` : "")
        : `<p class="muted">🎤 ${esc(nameOf(S.challenger))} parle…</p>`}
      <div class="words small-words">${S.found.filter(f => (f.g || "main") === g).slice(-40).map(f => `<span class="word">${esc(f.word)}</span>`).join("")}</div>`;
  }

  function vReview() {
    const amCh = amSpeaker();
    const mine = (r) => amCh && myGroup() === (r.g || "main");      // mot de ma liste : je ne vote pas dessus
    const count = S.mode === "race" ? groupCount(myGroup()) : S.found.filter(f => !f.removed).length;
    const head = (S.mode === "coop" || S.mode === "solo") ? `🤝 L'équipe : ${count} mot(s) validé(s)`
      : S.mode === "race" ? `${TEAMS.A} : ${groupCount("A")} · ${TEAMS.B} : ${groupCount("B")}`
      : `<b>${esc(nameOf(S.challenger))}</b> : ${count} mot(s) validé(s) pour ${S.target} annoncé(s)`;
    const list = S.rejected.filter(r => !(S.mode === "coop" || S.mode === "solo"));
    return `${catTitle()}
      <div class="review-head"><div>${head}</div></div>
      <h3>🗳️ Mots non reconnus</h3>
      ${(S.mode === "coop" || S.mode === "solo") ? `<p class="hint">L'hôte accepte ou refuse les mots non reconnus.</p>`
        : amCh ? `<p class="hint">${S.mode === "race" ? "Vote sur les mots de l'autre équipe ! Elle vote sur les vôtres." : "Les autres joueurs votent pour accepter ou non tes mots…"}</p>` : `<p class="hint">Ce mot compte-t-il ? Vote !</p>`}
      <div class="vote-list phone">${list.map(r => {
        const my = r.votes[pid];
        let yes = 0, no = 0;
        Object.entries(r.votes).forEach(([k, v]) => { if (!((S.speakers || []).includes(k) && groupOf(k) === (r.g || "main"))) v ? yes++ : no++; });
        return `<div class="vote-item ${r.forced === true ? "accepted" : r.forced === false ? "refused" : ""}">
          <span class="vote-word">${S.mode === "race" ? TEAMS[r.g || "A"].slice(0, 2) + " " : ""}${esc(r.w)}</span>
          <span class="tally">👍 ${yes} · 👎 ${no}</span>
          ${mine(r) ? "" : `<span><button class="btn small ${my === true ? "primary" : "ghost"}" data-act="vote" data-w="${esc(r.w)}" data-g="${esc(r.g || "main")}" data-yes="1">👍</button>
          <button class="btn small ${my === false ? "danger" : "ghost"}" data-act="vote" data-w="${esc(r.w)}" data-g="${esc(r.g || "main")}" data-yes="0">👎</button></span>`}
        </div>`;
      }).join("") || `<p class="muted">Rien à voter 👌</p>`}</div>
      <details><summary>✅ Mots validés (${count})</summary><div class="words small-words">${S.found.filter(f => !f.removed && (S.mode !== "race" || (f.g || "main") === myGroup())).map(f => `<span class="word">${esc(f.word)}</span>`).join("")}</div></details>
      <p class="muted small">L'hôte valide le résultat sur l'écran principal.</p>`;
  }

  function vRoundEnd() {
    const r = S.result;
    if ((r.mode === "coop" || r.mode === "solo")) return `<div class="center-stack">
      <div class="result ${r.success ? "win" : "lose"}"><div class="result-emoji">${r.newRecord ? "🔥" : "🤝"}</div>
        <div class="result-text">${r.mode === "solo" ? "Tu as cité" : "L'équipe a cité"} <b>${r.count}</b> mot(s)</div>
        <div class="result-delta">${r.newRecord ? (r.record ? `Nouveau record ! (ancien : ${r.record}${r.recordBy ? ` par ${esc(r.recordBy)}` : ""})` : "Premier record !") : `Record : ${r.record}${r.recordBy ? ` par ${esc(r.recordBy)}` : ""}`}</div>
        ${r.newRecord && r.saved ? `<div class="muted small">🌍 Record enregistré en ligne</div>` : ""}</div>
      ${scores()}</div>`;
    if (r.mode === "race") return `<div class="center-stack">
      <div class="result win"><div class="result-emoji">${r.winner ? TEAMS[r.winner].slice(0, 2) : "🤝"}</div>
        <div class="result-text">${r.winner ? `<b>${TEAMS[r.winner]}</b> gagne la manche !` : "Égalité !"}</div>
        <div class="result-delta">🔴 +${r.counts.A} · 🔵 +${r.counts.B}</div></div>
      ${scores()}</div>`;
    return `<div class="center-stack">
      <div class="result ${r.success ? "win" : "lose"}">
        <div class="result-emoji">${r.success ? "🎉" : "💀"}</div>
        <div class="result-text"><b>${esc(r.name)}</b> ${r.success ? "a réussi" : "a échoué"} : ${r.count}/${r.target}</div>
        <div class="result-delta">${r.delta > 0 ? "+" : ""}${r.delta} pts</div>
      </div>
      ${(r.lines && r.lines.length) || (r.others && r.others.length) ? `<div class="jk-result">${(r.lines || []).map(l => `<div class="jk-line">${esc(l)}</div>`).join("")}${(r.others || []).map(o => `<div class="jk-line other">${esc(o.name)} : ${o.delta > 0 ? "+" : ""}${o.delta} pts</div>`).join("")}</div>` : ""}
      ${scores()}
    </div>`;
  }

  function scores() {
    if (teamMode()) {
      const ts = S.teamScores || { A: 0, B: 0 };
      return `<ol class="final-list">${["A", "B"].sort((a, b) => ts[b] - ts[a]).map(t => `<li class="${me() && me().team === t ? "me" : ""}">${TEAMS[t]} — <b>${ts[t]}</b> pts</li>`).join("")}</ol>`;
    }
    if ((S.mode === "coop" || S.mode === "solo")) return `<p class="big-label">🤝 Total de l'équipe : <b>${S.coopTotal || 0}</b></p>`;
    const sorted = S.players.slice().sort((a, b) => b.score - a.score);
    return `<ol class="final-list">${sorted.map(p => `<li class="${p.id === pid ? "me" : ""}">${esc(p.name)} — <b>${p.score}</b> pts</li>`).join("")}</ol>`;
  }

  function vGameEnd() {
    if (teamMode()) {
      const ts = S.teamScores || { A: 0, B: 0 };
      const mine = me() && me().team, other = mine === "A" ? "B" : "A";
      return `<div class="center-stack"><h2>🏆 Fin de la partie</h2>
        <div class="big-label">${ts.A === ts.B ? "🤝 Égalité !" : ts[mine] > ts[other] ? "🥇 Ton équipe a la plus grosse !" : "😢 L'autre équipe l'emporte"}</div>${scores()}</div>`;
    }
    if ((S.mode === "coop" || S.mode === "solo")) return `<div class="center-stack"><h2>🤝 Fin de la partie</h2>${scores()}</div>`;
    const sorted = S.players.slice().sort((a, b) => b.score - a.score);
    const rank = sorted.findIndex(p => p.id === pid) + 1;
    return `<div class="center-stack">
      <h2>🏆 Fin de la partie</h2>
      <div class="big-label">${rank === 1 ? "🥇 Tu as la plus grosse !" : `Tu finis ${rank}${rank === 1 ? "er" : "e"}`}</div>
      ${scores()}
    </div>`;
  }

  /* ---------------- Écran de connexion ---------------- */
  function showJoin(error) {
    joined = false;
    document.body.dataset.phase = "join";
    renderInto(app, `<div class="center-stack join-form">
      <h2>📱 Rejoindre une partie</h2>
      ${error ? `<p class="err">${esc(error)}</p>` : ""}
      <form id="joinForm">
        <label>Code de la partie<input id="codeInput" maxlength="8" value="${esc(code)}" placeholder="ABCDE" autocapitalize="characters" autocomplete="off" required></label>
        <label>Ton pseudo<input id="nameInput" maxlength="20" value="${esc(myName)}" placeholder="Pseudo" autocomplete="nickname" required></label>
        <button class="btn huge primary" type="submit">🚀 C'est parti</button>
      </form>
      <button class="btn ghost" id="btnMicTest" type="button">🎤 Tester mon micro</button>
      <div id="micTestOut" class="small"></div>
      <p class="hint">Astuce : autorise le micro quand le navigateur le demande, tu en auras besoin pour jouer.</p>
    </div>`);
    setTimeout(() => { const i = code ? $("#nameInput") : $("#codeInput"); i && !myName && i.focus(); }, 50);
  }

  function netBar(text) {
    const b = $("#netBar");
    b.textContent = text || "";
    b.classList.toggle("hidden", !text);
  }

  /* ---------------- Événements ---------------- */
  document.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = e.target.id;
    if (id === "joinForm") {
      code = $("#codeInput").value.trim().toUpperCase();
      myName = $("#nameInput").value.trim().slice(0, 20);
      if (!code || !myName) return;
      localStorage.setItem("qalpg-name", myName);
      kicked = false;
      history.replaceState(null, "", "?code=" + encodeURIComponent(code));
      askMicPermission(); // déclenche la demande d'autorisation tôt (geste utilisateur)
      connect();
      renderInto(app, `<div class="center-stack"><div class="spinner"></div><p>Connexion à la partie <b>${esc(code)}</b>…</p></div>`);
    } else if (id === "renameForm") {
      const n = $("#renameInput").value.trim();
      if (n) { myName = n; localStorage.setItem("qalpg-name", n); send({ t: "rename", name: n }); }
    } else if (id === "typeForm") {
      const inp = $("#typeWord"); const v = inp.value.trim(); inp.value = "";
      if (v) send({ t: "speech", text: v });
      inp.focus();
    }
  });

  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-act]");
    if (b) {
      const act = b.dataset.act;
      if (act === "bid") { if (myBidTurn()) send({ t: "bid", value: Number(b.dataset.v), seq: S.turnSeq }); }
      else if (act === "bidCustom") { const v = Number($("#customBid")?.value); if (v > S.highestBid && myBidTurn()) send({ t: "bid", value: v, seq: S.turnSeq }); }
      else if (act === "pass") { if (myBidTurn()) send({ t: "pass", seq: S.turnSeq }); }
      // iPhone : la reconnaissance doit démarrer DIRECTEMENT dans le geste (pas après un await / setTimeout)
      else if (act === "mic") { if (listener) listener.stop(); startMic(); }
      else if (act === "useHostMic") { stopMic(); send({ t: "hostMic", on: true }); }
      else if (act === "phoneMic") { send({ t: "hostMic", on: false }); if (listener) listener.stop(); startMic(); }
      else if (act === "voiceBid") { if (listener) listener.stop(); startMic(); render(); }
      else if (act === "voiceToggle") {
        myVoice = !myVoice; localStorage.setItem("qalpg-voicebid", myVoice ? "1" : "0");
        if (myVoice) { if (listener) listener.stop(); startMic(); } else stopMic();
        render();
      }
      else if (act === "done") send({ t: "done" });
      else if (act === "vote") send({ t: "vote", w: b.dataset.w, g: b.dataset.g, yes: b.dataset.yes === "1" });
      else if (act === "jkUse") send({ t: "joker", use: true, target: b.dataset.target || null, announce: b.dataset.announce === "1" });
      else if (act === "jkKeep") send({ t: "joker", use: false });
      else if (act === "pickCat") send({ t: "pickCat", id: b.dataset.id });
      return;
    }
    if (e.target.id === "btnMicTest") {
      micDiagnostic($("#micTestOut")); // synchrone : obligatoire sur iPhone
    }
  });

  $("#btnMute").addEventListener("click", (e) => { e.currentTarget.textContent = Sound.toggle() ? "🔇" : "🔊"; });
  $("#btnMute").textContent = Sound.muted ? "🔇" : "🔊";

  /* ---------------- Démarrage ---------------- */
  // Lien direct (QR code) avec pseudo déjà connu : connexion immédiate
  if (params.get("code") && myName) {
    connect();
    renderInto(app, `<div class="center-stack"><div class="spinner"></div><p>Connexion à la partie <b>${esc(code)}</b>…</p>
      <button class="btn ghost small" onclick="location.href='play.html'">Changer de pseudo / code</button></div>`);
  } else {
    showJoin();
  }
})();
