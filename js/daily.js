/*
 * Défi du jour (mode Compétition) : la même catégorie pour tout le monde pendant 24 h,
 * une seule partie par jour et par navigateur, 60 secondes pour citer un maximum de mots,
 * puis le classement du jour.
 */
(function () {
  const { $, esc, renderInto, Sound, Listener, micHelp, micDiagnostic } = window.QALPG;
  const M = window.QALPGMatcher;
  const CFG = window.QALPG_DAILY_CONFIG || {};
  const ONLINE = !!(CFG.supabaseUrl && CFG.supabaseKey);
  const DURATION = 60;
  const app = $("#app");

  /* ---------- Jour et catégorie du jour ---------- */
  // la journée change à minuit, heure de Paris
  const dayOf = (d) => new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  const DAY = dayOf(new Date());
  const LS_RESULT = "qalpg-daily-" + DAY;
  const LS_DEVICE = "qalpg-device";

  function hash(str) {   // petit hachage stable (FNV-1a)
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  const ADULT = new Set(((window.QALPG_PACKS || []).find(p => p.id === "adulte") || { cats: [] }).cats);
  const EXCLUDED = new Set(["prenoms-masculins", "prenoms-feminins"]);   // une orthographe en débloque plusieurs : trop facile
  /**
   * Catégorie d'un jour : la même pour tout le monde (calculée à partir de la date, sans serveur).
   * Chaque jour, chaque catégorie reçoit une note tirée de la date ; la plus basse gagne,
   * en écartant celles déjà tombées les 45 jours précédents (pas de répétition rapprochée).
   */
  function categoryOfDay(day) {
    const pool = window.QALPG_CATEGORIES.filter(c => !ADULT.has(c.id) && !EXCLUDED.has(c.id));
    const avoid = Math.min(45, Math.floor(pool.length / 2));
    const t0 = Date.parse(day + "T12:00:00Z");
    const recent = [];
    let pick = null;
    for (let k = 90; k >= 0; k--) {
      const d = new Date(t0 - k * 86400000).toISOString().slice(0, 10);
      let bestH = Infinity; pick = null;
      for (const c of pool) {
        if (recent.includes(c.id)) continue;
        const h = hash(d + "|" + c.id);
        if (h < bestH) { bestH = h; pick = c; }
      }
      recent.push(pick.id); if (recent.length > avoid) recent.shift();
    }
    return pick;
  }
  const CAT = categoryOfDay(DAY);

  function deviceId() {
    let d = localStorage.getItem(LS_DEVICE);
    if (!d) { d = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)); localStorage.setItem(LS_DEVICE, d); }
    return d;
  }

  /* ---------- Classement ---------- */
  const API = ONLINE ? CFG.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/daily_scores" : "";
  const headers = () => ({ apikey: CFG.supabaseKey, Authorization: "Bearer " + CFG.supabaseKey, "Content-Type": "application/json" });

  async function submitScore(r) {
    if (!ONLINE) return { ok: true, local: true };
    try {
      const res = await fetch(API, {
        method: "POST", headers: Object.assign(headers(), { Prefer: "return=minimal" }),
        body: JSON.stringify({ day: DAY, pseudo: r.pseudo, score: r.score, category: CAT.id, device: deviceId() }),
      });
      if (res.status === 409) return { ok: false, already: true };
      return { ok: res.ok };
    } catch (_) { return { ok: false }; }
  }
  async function loadBoard() {
    if (!ONLINE) {
      const mine = safeJSON(localStorage.getItem(LS_RESULT));
      return { list: mine ? [{ pseudo: mine.pseudo, score: mine.score }] : [], local: true };
    }
    try {
      const res = await fetch(`${API}?select=pseudo,score,created_at&day=eq.${DAY}&order=score.desc,created_at.asc&limit=100`, { headers: headers() });
      if (!res.ok) throw new Error(res.status);
      return { list: await res.json() };
    } catch (_) { return { list: [], error: true }; }
  }
  async function rankOf(score) {
    if (!ONLINE) return { rank: 1, total: 1 };
    try {
      const count = async (q) => {
        const res = await fetch(`${API}?select=id&day=eq.${DAY}${q}`, { method: "HEAD", headers: Object.assign(headers(), { Prefer: "count=exact" }) });
        return parseInt((res.headers.get("content-range") || "*/0").split("/")[1], 10) || 0;
      };
      const [better, total] = await Promise.all([count(`&score=gt.${score}`), count("")]);
      return { rank: better + 1, total: Math.max(total, better + 1) };
    } catch (_) { return null; }
  }
  function safeJSON(s) { try { return JSON.parse(s); } catch (_) { return null; } }

  /* ---------- Partie ---------- */
  const index = M.buildIndex(CAT);
  let phase = "intro";           // intro | countdown | play | finishing | done
  let found = [], dupes = 0, interim = "", remaining = DURATION, countdown = 3;
  let listener = null, endAt = 0, tick = null, micState = "", micDetail = "";
  let pseudo = localStorage.getItem("qalpg-name") || "";

  // mots validés pendant la phrase en cours : { words: Set, entries: [{ w, objs: mots ajoutés à found }] }
  let early = null;
  function addWord(word) {
    if (found.includes(word)) { dupes++; Sound.play("dupe"); return []; }
    const objs = [word];
    found.push(word); Sound.play("word");
    const group = index.groups && index.groups.get(word);
    if (group) for (const o of group) if (!found.includes(o)) { found.push(o); objs.push(o); }
    return objs;
  }
  /** Texte provisoire : les mots reconnus s'affichent tout de suite, sauf le dernier entendu (il peut encore changer). */
  function onInterimWords(text) {
    if (phase !== "play" && phase !== "finishing") return false;
    const res = M.analyze(index, String(text).slice(0, 500));
    const n = (res.tokens || []).length;
    if (!early) early = { words: new Set(), entries: [] };
    let changed = false;
    for (const m of res.matched) {
      if (m.end >= n || early.words.has(m.word)) continue;
      early.words.add(m.word);
      early.entries.push({ w: m.word, objs: addWord(m.word) });
      changed = true;
    }
    if (changed) saveProgress();
    return changed;
  }
  function onSpeech(text) {
    const e = early; early = null;
    if (phase !== "play" && phase !== "finishing") return;
    const res = M.analyze(index, String(text).slice(0, 500));
    const confirmed = new Set();
    for (const m of res.matched) {
      if (e && e.words.has(m.word)) { confirmed.add(m.word); continue; }   // déjà compté pendant la phrase
      addWord(m.word);
    }
    // mots provisoires non confirmés par la phrase finale : retirés
    if (e) for (const x of e.entries) if (!confirmed.has(x.w)) found = found.filter((w) => !x.objs.includes(w));
    interim = "";
    saveProgress();
    render();
  }
  // le score est gardé au fur et à mesure : recharger la page en pleine partie ne permet pas de rejouer
  function saveProgress() {
    localStorage.setItem(LS_RESULT, JSON.stringify({ pseudo, score: found.length, words: found.slice(), category: CAT.id, day: DAY, interrupted: true }));
  }

  function start() {
    pseudo = ($("#pseudo")?.value || "").trim().slice(0, 20);
    if (!pseudo) { $("#pseudo")?.focus(); return; }
    localStorage.setItem("qalpg-name", pseudo);
    saveProgress();
    // le micro démarre DIRECTEMENT dans le clic (obligatoire sur iPhone) ; les mots du décompte ne comptent pas
    listener = new Listener({
      onFinal: (t) => onSpeech(t),
      onInterim: (t) => {
        interim = t;
        if (onInterimWords(t)) { render(); return; }
        const el = $("#interim"); if (el) el.textContent = t ? "💬 " + t : "";
      },
      onState: (st, d) => { micState = st; micDetail = d || ""; if (phase !== "done") render(); },
    });
    listener.start();
    window.__qalpgWantAwake = true; window.QALPG.keepAwake();
    phase = "countdown"; countdown = 3;
    Sound.drumroll(3);
    render();
    const step = () => {
      countdown--;
      if (countdown > 0) { render(); setTimeout(step, 1000); return; }
      phase = "play"; endAt = Date.now() + DURATION * 1000; remaining = DURATION;
      Sound.play("go");
      render();
      tick = setInterval(() => {
        const r = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
        if (r !== remaining) { remaining = r; Sound.tension(r); render(); }
        if (Date.now() >= endAt) finish();
      }, 200);
    };
    setTimeout(step, 1000);
  }

  function finish() {
    if (phase !== "play") return;
    clearInterval(tick);
    phase = "finishing"; Sound.play("end");
    render();
    // comme dans le jeu : la phrase commencée avant la fin est analysée et comptée
    const done = () => { if (phase === "finishing") saveAndShow(); };
    if (listener && listener.active) listener.finish(done, 4000); else done();
    setTimeout(done, 5000);
  }

  async function saveAndShow() {
    phase = "done";
    const result = { pseudo, score: found.length, words: found.slice(), category: CAT.id, day: DAY, at: Date.now() };
    localStorage.setItem(LS_RESULT, JSON.stringify(result));
    Sound.play("win");
    render();
    const sent = await submitScore(result);
    result.sent = sent.ok; result.already = !!sent.already;
    localStorage.setItem(LS_RESULT, JSON.stringify(result));
    showBoard(result);
  }

  /* ---------- Rendu ---------- */
  const catTitle = () => `<div class="cat-title"><span class="cat-emoji">${esc(CAT.emoji || "🎯")}</span>${esc(CAT.name)}</div>`;
  function untilTomorrow() {
    // temps restant avant minuit à Paris
    const now = new Date();
    for (let m = 1; m <= 26 * 60; m++) {
      const t = new Date(now.getTime() + m * 60000);
      if (dayOf(t) !== DAY) { const h = Math.floor(m / 60), mm = m % 60; return `${h} h ${String(mm).padStart(2, "0")}`; }
    }
    return "?";
  }

  function render() {
    document.body.dataset.phase = phase;
    if (phase === "intro") renderInto(app, `<div class="center-stack daily">
      <h1 class="final-title">📅 Défi du jour</h1>
      <p class="tagline">Une catégorie surprise, la même pour tout le monde aujourd'hui.<br>
        <b>60 secondes</b> pour citer un maximum de mots au micro. <b>Une seule partie par jour !</b></p>
      <div class="card daily-card">
        <label>Ton pseudo<input id="pseudo" maxlength="20" value="${esc(pseudo)}" placeholder="Pseudo" autocomplete="nickname"></label>
        <button class="btn huge primary" data-act="start">🎲 Découvrir la catégorie et jouer</button>
        <p class="hint">La catégorie apparaît au moment où tu cliques, puis 3, 2, 1… parle !</p>
        ${Listener.supported() ? "" : `<p class="hint warn">⚠️ Ce navigateur ne gère pas la reconnaissance vocale : utilise Chrome / Edge (PC, Android) ou Safari (iPhone).</p>`}
      </div>
      <button class="btn ghost" data-act="micTest">🎤 Tester mon micro avant</button>
      <div id="micTestOut" class="small"></div>
      ${ONLINE ? "" : `<p class="muted small">Classement en ligne pas encore activé : ton score reste sur cet appareil.</p>`}
    </div>`);
    else if (phase === "countdown") renderInto(app, `<div class="center-stack">${catTitle()}
      <div class="countdown" data-n="${countdown}">${countdown}</div>${micLine()}</div>`);
    else if (phase === "play" || phase === "finishing") renderInto(app, `${catTitle()}
      <div class="challenge-grid">
        <div class="counter"><div class="muted">${esc(pseudo)}</div><div class="count">${found.length}</div></div>
        <div class="timer ${remaining <= 10 ? "danger" : ""}"><div class="time">${phase === "finishing" ? "⏳" : remaining + "s"}</div>
          <div class="bar"><div style="width:${Math.round(remaining / DURATION * 100)}%"></div></div></div>
      </div>
      ${phase === "finishing" ? `<div class="flash finishing">⏱️ Temps écoulé ! Analyse des derniers mots…</div>` : micLine()}
      <div class="words">${found.map(w => `<span class="word">${esc(w)}</span>`).join("")}</div>
      <div id="interim" class="interim">${interim ? "💬 " + esc(interim) : "&nbsp;"}</div>`);
    else if (phase === "done") renderInto(app, `<div class="center-stack">${catTitle()}
      <div class="result win"><div class="result-emoji">🏁</div>
        <div class="result-text"><b>${esc(pseudo)}</b>, tu as cité <b>${found.length}</b> mot(s) !</div></div>
      <div id="board" class="card daily-card"><p class="muted">Chargement du classement…</p></div></div>`);
  }
  function micLine() {
    if (micState === "listening") return `<div class="mic-on">🎤 Je t'écoute… parle !</div>`;
    if (micState === "denied") return `<div class="err">🚫 Micro refusé (${esc(micDetail)}).</div><p class="hint warn">${esc(micHelp(micDetail))}</p>`;
    return `<button class="btn big primary" data-act="mic">🎤 ${micState === "paused" ? "Relancer" : "Activer"} le micro</button>`;
  }

  async function showBoard(mine) {
    if (phase !== "done") { phase = "done"; render(); }
    $(".result-text") && mine && ($(".result-text").innerHTML = `<b>${esc(mine.pseudo)}</b>, tu as cité <b>${mine.score}</b> mot(s) !`);
    const [board, rank] = await Promise.all([loadBoard(), mine ? rankOf(mine.score) : null]);
    const medals = ["🥇", "🥈", "🥉"];
    const box = $("#board"); if (!box) return;
    renderInto(box, `
      <h2>🏆 Classement du jour</h2>
      ${rank ? `<div class="big-label">Tu es <b>${rank.rank}${rank.rank === 1 ? "er" : "e"}</b> sur ${rank.total} joueur(s)</div>` : ""}
      ${mine && mine.wasInterrupted ? `<p class="hint warn">Ta partie a été quittée avant la fin : c'est le score atteint à ce moment-là qui compte.</p>` : ""}
      ${mine && mine.already ? `<p class="hint warn">Cet appareil avait déjà un score enregistré aujourd'hui : c'est le premier qui compte.</p>` : ""}
      ${mine && ONLINE && !mine.sent && !mine.already ? `<p class="hint warn">⚠️ Score pas envoyé (problème réseau). <button class="btn small" data-act="resend">Réessayer</button></p>` : ""}
      ${board.error ? `<p class="err">Impossible de charger le classement.</p>` : ""}
      <ol class="final-list daily-board">${board.list.map((r, i) => `<li class="${mine && r.pseudo === mine.pseudo && r.score === mine.score ? "me" : ""}">${medals[i] || (i + 1) + "."} ${esc(r.pseudo)} — <b>${r.score}</b></li>`).join("") || `<li class="muted">Personne pour l'instant</li>`}</ol>
      ${board.local ? `<p class="muted small">Classement en ligne pas encore activé (voir README) : seul ton score est affiché.</p>` : ""}
      <p class="muted">Nouvelle catégorie dans <b>${untilTomorrow()}</b>.</p>
      ${mine && mine.words ? `<details><summary>Tes mots (${mine.words.length})</summary><div class="words small-words">${mine.words.map(w => `<span class="word">${esc(w)}</span>`).join("")}</div></details>` : ""}
      <a class="btn" href="index.html">🏠 Accueil</a>`);
  }

  /* ---------- Événements ---------- */
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    const act = b.dataset.act;
    if (act === "start") start();
    else if (act === "mic") { if (listener) { listener.stop(); listener.start(); } }
    else if (act === "micTest") micDiagnostic($("#micTestOut"), 7);
    else if (act === "resend") { const r = safeJSON(localStorage.getItem(LS_RESULT)); if (r) { const s = await submitScore(r); r.sent = s.ok; r.already = !!s.already; localStorage.setItem(LS_RESULT, JSON.stringify(r)); showBoard(r); } }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.id === "pseudo") start(); });
  $("#btnMute").addEventListener("click", (e) => { e.currentTarget.textContent = Sound.toggle() ? "🔇" : "🔊"; });
  $("#btnMute").textContent = Sound.muted ? "🔇" : "🔊";
  window.addEventListener("beforeunload", (e) => { if (phase === "play" || phase === "countdown") { e.preventDefault(); e.returnValue = ""; } });

  // déjà joué aujourd'hui sur ce navigateur → directement le classement
  const already = safeJSON(localStorage.getItem(LS_RESULT));
  if (already && already.interrupted) {
    // partie quittée en plein milieu : le score atteint à ce moment-là compte
    pseudo = already.pseudo; found = already.words || []; phase = "done"; render();
    delete already.interrupted;
    submitScore(already).then(s => { already.sent = s.ok; already.already = !!s.already; already.wasInterrupted = true; localStorage.setItem(LS_RESULT, JSON.stringify(already)); showBoard(already); });
  } else if (already) { pseudo = already.pseudo; found = already.words || []; phase = "done"; render(); showBoard(already); }
  else render();

  window.__qalpgDaily = { DAY, CAT, categoryOfDay, onSpeech, onInterimWords, setPhase: (p) => { phase = p; }, get state() { return { phase, found, remaining }; }, finish };
})();
