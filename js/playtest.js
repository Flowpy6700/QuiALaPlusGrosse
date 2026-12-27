/*
 * Page « Playtest » : 5 semaines de test, toutes les catégories.
 * - tableau : catégories en lignes, phases en colonnes, case colorée selon les retours
 *   (🔴 critique, 🟠 moyen, 🟢 parfait, gris = pas encore testée) ;
 * - formulaire de retour guidé (pseudo, catégorie, notes, mots non détectés…) ;
 * - fiche détaillée d'une case et synthèse des problèmes d'une phase.
 * Les retours sont stockés dans la table Supabase playtest_feedback (voir README › Playtest).
 * Un testeur peut renvoyer un retour pour la même case : seul son dernier retour compte.
 * Réservation : le testeur choisit son pseudo en haut de la page, puis clique sur une case grise
 * pour se la réserver (table playtest_claims) ; il peut la libérer s'il ne veut plus la faire.
 */
(function () {
  "use strict";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const app = document.getElementById("app");
  const CFG = window.QALPG_DAILY_CONFIG || {};
  const PT = window.QALPG_PLAYTEST || { testers: [], phases: [] };
  const API = CFG.supabaseUrl && CFG.supabaseKey ? CFG.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/playtest_feedback" : "";
  const HEADERS = () => ({ apikey: CFG.supabaseKey, Authorization: "Bearer " + CFG.supabaseKey, "Content-Type": "application/json" });
  const CLAIM_API = API ? API.replace(/playtest_feedback$/, "playtest_claims") : "";
  const SHOT_API = CFG.supabaseUrl ? CFG.supabaseUrl.replace(/\/+$/, "") + "/storage/v1/object/playtest/" : "";
  const SHOT_PUBLIC = CFG.supabaseUrl ? CFG.supabaseUrl.replace(/\/+$/, "") + "/storage/v1/object/public/playtest/" : "";
  const MAX_SHOTS = 4;
  let claimsOk = true;   // false si la table des réservations est absente : on ouvre directement le formulaire
  const LS_PSEUDO = "qalpg-playtest-pseudo";
  const TESTERS = (PT.testers || []).slice().sort((a, b) => a.localeCompare(b, "fr", { sensitivity: "base" }));
  let me = localStorage.getItem(LS_PSEUDO) || "";
  if (TESTERS.length && !TESTERS.includes(me)) me = "";
  const setMe = (v) => { me = v; if (v) localStorage.setItem(LS_PSEUDO, v); else localStorage.removeItem(LS_PSEUDO); };
  const VERSION = (window.QALPG && window.QALPG.APP_VERSION) || "";

  /* ---------- Catégories rangées par pack ---------- */
  const ALL = window.QALPG_CATEGORIES.slice();
  const CATS = new Map(ALL.map(c => [c.id, c]));
  const GROUPS = [];
  const placed = new Set();
  for (const p of window.QALPG_PACKS || []) {
    if (p.custom) continue;
    const list = p.cats.map(id => CATS.get(id)).filter(Boolean);
    list.forEach(c => placed.add(c.id));
    if (list.length) GROUPS.push({ id: p.id, name: p.name, emoji: p.emoji, list });
  }
  const orphans = ALL.filter(c => !placed.has(c.id));
  if (orphans.length) GROUPS.push({ id: "autres", name: "Autres", emoji: "🎲", list: orphans });
  const TOTAL = GROUPS.reduce((n, g) => n + g.list.length, 0);

  /* ---------- Phases ---------- */
  const today = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; })();   // date locale (pas UTC)
  const PHASES = PT.phases;
  const fmtDay = (d) => new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  const phaseLabel = (p) => `${fmtDay(p.start)} → ${fmtDay(p.end)}`;
  const currentPhase = (() => {
    const p = PHASES.find(p => today >= p.start && today <= p.end);
    if (p) return p.n;
    if (PHASES.length && today < PHASES[0].start) return PHASES[0].n;
    return PHASES.length ? PHASES[PHASES.length - 1].n : 1;
  })();
  const phaseState = (p) => today < p.start ? "à venir" : today > p.end ? "terminée" : "en cours";

  /* ---------- Barèmes ---------- */
  const VERDICTS = {
    vert: { emoji: "🟢", label: "Parfait", desc: "Presque tout a été détecté, ça s'enchaîne bien, rien à signaler" },
    orange: { emoji: "🟠", label: "Moyen", desc: "Jouable, mais des mots ratés, des lenteurs ou des réponses qui manquent" },
    rouge: { emoji: "🔴", label: "Critique", desc: "Trop d'erreurs, beaucoup de mots pas reconnus, injouable ou frustrant" },
  };
  const RANK = { rouge: 0, orange: 1, vert: 2 };
  const CRITERIA = [
    { key: "detection", label: "🎤 Détection des mots", help: "Le jeu a-t-il reconnu ce que tu as dit ?", low: "presque rien", high: "tout" },
    { key: "fluidite", label: "⚡ Fluidité", help: "Les mots s'affichent vite, pas de bug, la partie s'enchaîne bien", low: "très lent / buggé", high: "parfait" },
    { key: "liste", label: "📚 Liste de réponses", help: "Les bonnes réponses que tu as citées étaient-elles dans la liste ?", low: "il en manquait plein", high: "rien ne manquait" },
  ];
  const FUN = { genial: "🔥 Génial", sympa: "😀 Sympa", bof: "😐 Pas ouf", revoir: "👎 À revoir" };
  const DIFF = { facile: "Trop facile", equilibree: "Équilibrée", dure: "Trop dure" };
  const MODES = { classique: "🍆 Classique", solo: "🎯 Solo", daily: "📅 Défi du jour", duo: "⚔️ Duo — enchères", race: "🏁 Duo — en même temps", coop: "🤝 Coop" };
  const DEVICES = { pc: "💻 PC", android: "📱 Android", iphone: "🍏 iPhone / iPad", autre: "Autre" };

  /* ---------- Données ---------- */
  let rows = [];          // tous les retours
  let latest = new Map(); // "phase|cat" -> [dernier retour de chaque testeur]
  let claims = new Map(); // "phase|cat" -> { pseudo, created_at }
  let view = { q: "", pack: "", only: "" };

  function index() {
    const byKey = new Map();
    const sorted = rows.slice().sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)));
    for (const r of sorted) byKey.set(`${r.phase}|${r.category_id}|${String(r.pseudo).toLowerCase()}`, r);
    latest = new Map();
    for (const r of byKey.values()) {
      const k = `${r.phase}|${r.category_id}`;
      if (!latest.has(k)) latest.set(k, []);
      latest.get(k).push(r);
    }
  }
  const cellOf = (phase, catId) => latest.get(`${phase}|${catId}`) || [];
  const claimOf = (phase, catId) => claims.get(`${phase}|${catId}`) || null;
  const fold = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const sameName = (a, b) => String(a || "").toLowerCase() === String(b || "").toLowerCase();
  async function loadClaims() {
    if (!CLAIM_API) return;
    try {
      const res = await fetch(`${CLAIM_API}?select=phase,category_id,pseudo,created_at&limit=10000`, { headers: HEADERS() });
      if (!res.ok) { claimsOk = false; return; }
      claimsOk = true;
      claims = new Map((await res.json()).map(c => [`${c.phase}|${c.category_id}`, c]));
    } catch (_) {}
  }
  /* Une case = une seule personne ; une personne = une seule fois chaque catégorie (toutes phases confondues).
     Renvoie la raison du refus, ou "" si la personne peut prendre cette case. */
  function blockReason(pseudo, phase, catId) {
    if (!pseudo) return "";
    const done = cellOf(phase, catId), cl = claimOf(phase, catId);
    const other = done.find(r => !sameName(r.pseudo, pseudo));
    if (other) return `Cette case a déjà été testée par <b>${esc(other.pseudo)}</b>.`;
    if (cl && !sameName(cl.pseudo, pseudo)) return `Cette case est réservée par <b>${esc(cl.pseudo)}</b>.`;
    for (const p of PHASES) {
      if (p.n === phase) continue;
      if (cellOf(p.n, catId).some(r => sameName(r.pseudo, pseudo))) return `Tu as déjà testé cette catégorie pendant la <b>phase ${p.n}</b>. Chaque catégorie ne se teste qu'une fois par personne : choisis-en une autre.`;
      const c2 = claimOf(p.n, catId);
      if (c2 && sameName(c2.pseudo, pseudo)) return `Tu as déjà réservé cette catégorie pour la <b>phase ${p.n}</b>. Chaque catégorie ne se teste qu'une fois par personne : choisis-en une autre.`;
    }
    return "";
  }
  /* Classement : nombre de catégories testées par personne, toutes phases confondues. */
  function ranking() {
    const done = new Map(), resa = new Map(), names = new Map();
    const key = (n) => String(n || "").toLowerCase();
    for (const t of TESTERS) names.set(key(t), t);
    for (const list of latest.values()) for (const r of list) {
      if (!names.has(key(r.pseudo))) names.set(key(r.pseudo), r.pseudo);
      if (!done.has(key(r.pseudo))) done.set(key(r.pseudo), new Set());
      done.get(key(r.pseudo)).add(r.category_id);
    }
    for (const c of claims.values()) if (!cellOf(c.phase, c.category_id).length) resa.set(key(c.pseudo), (resa.get(key(c.pseudo)) || 0) + 1);
    const list = [...names.entries()].map(([k, name]) => ({ name, n: done.has(k) ? done.get(k).size : 0, resa: resa.get(k) || 0 }))
      .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name, "fr", { sensitivity: "base" }));
    let rank = 0, prev = -1;
    list.forEach((x, i) => { if (x.n !== prev) { rank = i + 1; prev = x.n; } x.rank = rank; });
    return list;
  }
  const worst = (list) => list.reduce((w, r) => (w === null || RANK[r.verdict] < RANK[w] ? r.verdict : w), null);

  async function load() {
    if (!API) { app.innerHTML = page(`<p class="warn">La base en ligne n'est pas configurée.</p>`); return; }
    app.innerHTML = page(`<p class="muted center">Chargement…</p>`);
    try {
      const res = await fetch(`${API}?select=*&order=created_at.asc&limit=10000`, { headers: HEADERS() });
      if (!res.ok) throw new Error(res.status);
      rows = await res.json();
      index();
      await loadClaims();
      render();
    } catch (e) {
      app.innerHTML = page(`<div class="card center"><p class="warn">Impossible de charger les retours pour le moment.</p>
        <button class="btn" onclick="location.reload()">🔄 Réessayer</button></div>`);
    }
  }
  const page = (inner) => `<div class="pt-wrap"><h1 class="final-title">🧪 Playtest</h1>${inner}</div>`;

  /* ---------- Rendu principal ---------- */
  function phaseStats(n) {
    let tested = 0, reserved = 0; const c = { vert: 0, orange: 0, rouge: 0 };
    for (const g of GROUPS) for (const cat of g.list) {
      const w = worst(cellOf(n, cat.id));
      if (w) { tested++; c[w]++; } else if (claimOf(n, cat.id)) reserved++;
    }
    return { tested, reserved, ...c };
  }

  function render() {
    const q = fold(view.q.trim());
    const head = PHASES.map(p => {
      const s = phaseStats(p.n);
      return `<th class="pt-ph ${p.n === currentPhase ? "now" : ""}"><b>Phase ${p.n}</b><small>${phaseLabel(p)}</small>
        <small class="pt-state">${phaseState(p)}</small>
        <small class="pt-prog">${s.tested}/${TOTAL}</small></th>`;
    }).join("");
    const body = GROUPS.filter(g => !view.pack || g.id === view.pack).map(g => {
      const list = g.list.filter(c => {
        if (q && !fold(c.name).includes(q)) return false;
        if (view.only === "todo") return !cellOf(currentPhase, c.id).length && !claimOf(currentPhase, c.id);
        if (view.only === "mine") return PHASES.some(p => { const cl = claimOf(p.n, c.id); return (cl && sameName(cl.pseudo, me)) || cellOf(p.n, c.id).some(r => sameName(r.pseudo, me)); });
        if (view.only === "pb") return PHASES.some(p => { const w = worst(cellOf(p.n, c.id)); return w === "rouge" || w === "orange"; });
        return true;
      });
      if (!list.length) return "";
      return `<tr class="pt-group"><th colspan="${PHASES.length + 1}">${esc(g.emoji)} ${esc(g.name)} <span class="muted">· ${list.length}</span></th></tr>` +
        list.map(c => `<tr><th class="pt-cat" scope="row">${esc(c.emoji || "🎯")} ${esc(c.name)}</th>${PHASES.map(p => {
          const l = cellOf(p.n, c.id), w = worst(l), cl = claimOf(p.n, c.id);
          const who = l.map(r => esc(r.pseudo)).join(", ");
          const mine = cl && sameName(cl.pseudo, me);
          const cls = w || (cl ? "resa" + (mine ? " mine" : "") : "vide");
          const title = w ? `${VERDICTS[w].label} — ${who}` : cl ? `Réservée par ${cl.pseudo}` : "Libre : clique pour la réserver";
          const inner = w ? `${VERDICTS[w].emoji}<span>${who}</span>` : cl ? `📌<span>${esc(cl.pseudo)}</span>` : p.n === currentPhase ? "＋" : "";
          return `<td><button class="pt-cell ${cls} ${p.n === currentPhase ? "now" : ""}" data-cat="${esc(c.id)}" data-phase="${p.n}" title="${esc(title)}">${inner}</button></td>`;
        }).join("")}</tr>`).join("");
    }).join("");
    const s = phaseStats(currentPhase);
    const p = PHASES.find(x => x.n === currentPhase);
    app.innerHTML = page(`
      <p class="tagline">Chaque semaine, on teste <b>toutes</b> les catégories une fois. Choisis une catégorie encore grise, joue une vraie partie avec, puis dis-nous comment ça s'est passé.</p>
      <div class="card pt-me ${me ? "" : "empty"}">
        <label>👤 Je suis
          ${TESTERS.length ? `<select id="ptMe"><option value="">— Choisis ton pseudo —</option>${TESTERS.map(t => `<option ${t === me ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>`
            : `<input id="ptMe" maxlength="40" placeholder="Ton pseudo" value="${esc(me)}">`}
        </label>
        <p class="muted small">${me ? `Clique sur une case grise <b>＋</b> pour te la réserver (📌, ${PT.maxClaims || 5} max. en attente de retour). Une case = une seule personne, et chaque catégorie ne se teste qu'une fois par personne. Re-clique sur ta case pour donner ton retour ou la libérer.` : `Choisis ton pseudo, puis clique sur les cases grises pour te les réserver.`}</p>
      </div>
      <div class="card pt-now">
        <div><b>Phase ${currentPhase}</b> · ${p ? phaseLabel(p) : ""} <span class="muted">(${p ? phaseState(p) : ""})</span></div>
        <div class="pt-bar"><i class="vert" style="width:${(s.vert / TOTAL) * 100}%"></i><i class="orange" style="width:${(s.orange / TOTAL) * 100}%"></i><i class="rouge" style="width:${(s.rouge / TOTAL) * 100}%"></i></div>
        <div class="muted small">${s.tested} catégorie(s) testée(s) sur ${TOTAL} · 🟢 ${s.vert} · 🟠 ${s.orange} · 🔴 ${s.rouge} · 📌 ${s.reserved} réservée(s) · ${TOTAL - s.tested - s.reserved} libre(s)</div>
        <div class="pt-actions">
          <a class="btn primary big" href="host.html?mode=solo" target="_blank" rel="noopener" title="Ouvre le jeu dans un nouvel onglet">▶️ Jouer</a>
          <button class="btn primary big" id="ptNew">✍️ Donner un retour</button>
          <button class="btn" id="ptHow">📖 Comment tester ?</button>
          <button class="btn" id="ptSum">📊 Synthèse de la phase</button>
        </div>
      </div>
      ${(() => { const R = ranking(); const top = R.length ? R[0].n : 0; return `<div class="card pt-rank"><h2>🏆 Classement des testeurs <small class="muted">· catégories testées, toutes phases confondues</small></h2>
        <ol>${R.map(x => `<li class="${x.n && x.rank <= 3 ? "podium r" + x.rank : ""} ${sameName(x.name, me) ? "me" : ""}"><span class="pt-rk">${x.n ? x.rank : "–"}</span><b>${esc(x.name)}</b>
          <span class="pt-rbar"><i style="width:${top ? (x.n / top) * 100 : 0}%"></i></span><span class="pt-rn">${x.n} <small>catégorie${x.n > 1 ? "s" : ""}</small>${x.resa ? ` <small class="muted">· 📌 ${x.resa}</small>` : ""}</span></li>`).join("")}</ol></div>`; })()}
      <div class="pt-legend">${Object.values(VERDICTS).map(v => `<span>${v.emoji} <b>${v.label}</b> <small class="muted">${v.desc}</small></span>`).join("")}<span>📌 <b>Réservée</b> <small class="muted">quelqu'un s'en occupe</small></span><span>⬜ <b>Libre</b></span></div>
      <div class="pt-filters">
        <input id="ptQ" type="search" placeholder="🔎 Chercher une catégorie" value="${esc(view.q)}">
        <select id="ptPack"><option value="">Tous les packs</option>${GROUPS.map(g => `<option value="${esc(g.id)}" ${view.pack === g.id ? "selected" : ""}>${esc(g.emoji)} ${esc(g.name)}</option>`).join("")}</select>
        <select id="ptOnly">
          <option value="">Toutes les catégories</option>
          <option value="todo" ${view.only === "todo" ? "selected" : ""}>Libres cette semaine</option>
          <option value="mine" ${view.only === "mine" ? "selected" : ""}>📌 Mes cases</option>
          <option value="pb" ${view.only === "pb" ? "selected" : ""}>Avec un problème (🟠 ou 🔴)</option>
        </select>
      </div>
      <div class="pt-table-wrap"><table class="pt-table"><thead><tr><th class="pt-cat">Catégorie</th>${head}</tr></thead><tbody>${body || `<tr><td colspan="${PHASES.length + 1}" class="muted center">Aucune catégorie ne correspond.</td></tr>`}</tbody></table></div>
      <div id="ptModal"></div>`);
    bind();
  }

  function bind() {
    const $ = (id) => document.getElementById(id);
    $("ptNew").onclick = () => openForm();
    $("ptHow").onclick = openHow;
    $("ptSum").onclick = () => openSummary(currentPhase);
    $("ptQ").oninput = (e) => { view.q = e.target.value; const pos = e.target.selectionStart; render(); const el = $("ptQ"); el.focus(); el.setSelectionRange(pos, pos); };
    $("ptPack").onchange = (e) => { view.pack = e.target.value; render(); };
    $("ptOnly").onchange = (e) => { view.only = e.target.value; render(); };
    const meEl = $("ptMe");
    meEl.onchange = () => { setMe(meEl.value.trim()); render(); };
    app.querySelectorAll(".pt-cell").forEach(b => b.onclick = () => onCell(+b.dataset.phase, b.dataset.cat));
  }

  /* ---------- Réservations ---------- */
  function askPseudo() {
    const card = app.querySelector(".pt-me");
    card.classList.add("flash-me"); card.scrollIntoView({ block: "center", behavior: "smooth" });
    setTimeout(() => card.classList.remove("flash-me"), 1600);
    const el = document.getElementById("ptMe"); if (el) el.focus();
  }
  async function claim(phase, catId) {
    const k = `${phase}|${catId}`;
    claims.set(k, { phase, category_id: catId, pseudo: me, created_at: new Date().toISOString() }); render();
    try {
      const res = await fetch(CLAIM_API, { method: "POST", headers: Object.assign(HEADERS(), { Prefer: "return=minimal" }),
        body: JSON.stringify({ phase, category_id: catId, pseudo: me }) });
      if (!res.ok) throw new Error(res.status);
    } catch (e) {
      claims.delete(k);
      await loadClaims(); render();
      const cl = claimOf(phase, catId);
      if (cl && !sameName(cl.pseudo, me)) { modal(`<h2>Oups</h2><p>Cette case vient d'être réservée par <b>${esc(cl.pseudo)}</b>.</p>`); return; }
      if (cl) return;   // déjà à moi
      if (!claimsOk) { openForm({ cat: catId, phase }); return; }   // réservations indisponibles : on passe au retour
      modal(`<h2>Oups</h2><p>La réservation a échoué. Vérifie ta connexion et réessaie.</p>`);
    }
  }
  async function unclaim(phase, catId) {
    const k = `${phase}|${catId}`, old = claims.get(k);
    claims.delete(k); render();
    try {
      const res = await fetch(`${CLAIM_API}?phase=eq.${phase}&category_id=eq.${encodeURIComponent(catId)}&pseudo=eq.${encodeURIComponent(old.pseudo)}`,
        { method: "DELETE", headers: HEADERS() });
      if (!res.ok) throw new Error(res.status);
    } catch (_) { claims.set(k, old); render(); modal(`<h2>Oups</h2><p>Impossible de libérer la case. Réessaie.</p>`); }
  }
  function onCell(phase, catId) {
    const c = CATS.get(catId), cl = claimOf(phase, catId);
    if (cellOf(phase, catId).length) { openDetails(phase, catId); return; }
    if (!cl) {
      if (!me) { askPseudo(); return; }
      const why = blockReason(me, phase, catId);
      if (why) { modal(`<h2>${esc(c.emoji || "🎯")} ${esc(c.name)}</h2><p>${why}</p>`); return; }
      if (CLAIM_API && claimsOk) {
        const max = PT.maxClaims || 0;
        if (max) {
          const open = [...claims.values()].filter(x => sameName(x.pseudo, me) && !cellOf(x.phase, x.category_id).length);
          if (open.length >= max) {
            modal(`<h2>Maximum atteint</h2><p>Tu as déjà <b>${max} cases réservées</b> sans avoir donné ton retour.</p>
              <p class="muted">Donne ton retour sur une de tes cases, ou libère-en une, pour en débloquer une nouvelle.</p>`);
            return;
          }
        }
        claim(phase, catId);
      } else openForm({ cat: catId, phase });
      return;
    }
    const mine = sameName(cl.pseudo, me);
    const { root, close } = modal(`<h2>${esc(c.emoji || "🎯")} ${esc(c.name)}</h2>
      <p class="muted">Phase ${phase} · ${phaseLabel(PHASES.find(p => p.n === phase))}</p>
      <p>${mine ? "📌 Cette case est <b>à toi</b>. Joue une partie avec cette catégorie, puis donne ton retour." : `📌 Réservée par <b>${esc(cl.pseudo)}</b>.`}</p>
      <div class="pt-actions">
        ${mine ? `<button class="btn primary" id="ptGo">✍️ Donner mon retour</button><button class="btn" id="ptFree">❌ Libérer la case</button>` : ""}
      </div>${mine ? "" : `<p class="muted small">Une case ne peut être prise que par une seule personne.</p>`}`);
    const go = root.querySelector("#ptGo");
    if (go) go.onclick = () => { close(); openForm({ cat: catId, phase }); };
    const free = root.querySelector("#ptFree");
    if (free) free.onclick = () => { close(); unclaim(phase, catId); };
  }

  /* ---------- Fenêtres ---------- */
  function modal(html) {
    const m = document.getElementById("ptModal");
    m.innerHTML = `<div class="pt-overlay"><div class="pt-modal card"><button class="pt-close" aria-label="Fermer">✕</button>${html}</div></div>`;
    const close = () => { m.innerHTML = ""; document.removeEventListener("keydown", onKey); };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    m.querySelector(".pt-close").onclick = close;
    m.querySelector(".pt-overlay").onclick = (e) => { if (e.target.classList.contains("pt-overlay")) close(); };
    return { root: m.querySelector(".pt-modal"), close };
  }

  function openHow() {
    modal(`<h2>📖 Comment tester une catégorie</h2>
      <ol class="pt-how">
        <li><b>Choisis ton pseudo</b> en haut de la page (« 👤 Je suis »), puis <b>clique sur une case grise</b> de la semaine en cours : elle est réservée à ton nom 📌. Tu changes d'avis ? Reclique dessus et choisis <b>❌ Libérer la case</b>.</li>
        <li><b>Joue une vraie partie</b> sur <a href="index.html">le jeu</a> avec cette catégorie : dans le salon, décoche tout et ne garde qu'elle. Parle normalement, comme en soirée.</li>
        <li><b>Enregistre-toi</b> (dictaphone du téléphone, ou enregistrement de l'écran avec le son). En réécoutant, tu sauras exactement ce que tu as dit et ce que le jeu a affiché.</li>
        <li><b>Un mot n'apparaît pas ? Redis-le</b> une ou deux fois, bien articulé. S'il passe au 2ᵉ essai, ce n'est pas grave. Ce qu'on cherche, ce sont les mots qui <b>ne passent jamais</b>.</li>
        <li><b>À la fin de la partie, fais une capture d'écran</b> de l'écran de résultats : on y voit les mots qui ont compté. Ouvre aussi <b>« 👂 Ce que le micro a entendu »</b> et fais une 2ᵉ capture : c'est ce que le micro a vraiment écrit. S'il y a beaucoup de ratés, ces captures valent de l'or.</li>
        <li><b>Clique sur ta case 📌 → ✍️ Donner mon retour</b> et remplis le formulaire (2 minutes) : les mots <b>jamais détectés</b>, les mots <b>validés à tort</b>, tes captures d'écran, et ce que le micro a écrit si tu veux le copier-coller.</li>
        <li>Choisis la <b>couleur</b> : 🟢 si c'était parfait, 🟠 si c'était moyen, 🔴 si c'était critique.</li>
      </ol>
      <p class="muted">Pour chaque mot raté, précise si possible <b>comment tu l'as prononcé</b> et ce que le micro a écrit à la place (ex. « Hannibal » → le micro a écrit « a nid bal »). C'est ce qui nous aide le plus.</p>
      <p class="muted">Tu t'es trompé ? Renvoie simplement un retour pour la même catégorie et la même phase : seul ton <b>dernier</b> retour compte.</p>
      <p class="muted">Entre deux phases, les catégories sont corrigées. Le but : finir la phase 5 avec <b>que des cases vertes</b> 🟢.</p>`);
  }

  /* ---------- Captures d'écran : réduites en JPEG puis envoyées dans Supabase Storage ---------- */
  function shrink(file) {
    return new Promise((ok, ko) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const max = 1600, r = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas"); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        c.toBlob(b => b ? ok(b) : ko(new Error("image")), "image/jpeg", 0.82);
      };
      img.onerror = () => { URL.revokeObjectURL(url); ko(new Error("image")); };
      img.src = url;
    });
  }
  async function uploadShot(blob, prefix) {
    const name = `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.jpg`;
    const res = await fetch(SHOT_API + name, { method: "POST", headers: { apikey: CFG.supabaseKey, Authorization: "Bearer " + CFG.supabaseKey, "Content-Type": "image/jpeg" }, body: blob });
    if (!res.ok) throw new Error(await res.text());
    return SHOT_PUBLIC + name;
  }
  const shotList = (txt) => String(txt || "").split(/\s+/).filter(u => SHOT_PUBLIC && u.startsWith(SHOT_PUBLIC));

  function stars(key, val) {
    return `<div class="pt-stars" data-key="${key}">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-v="${n}" class="${val >= n ? "on" : ""}">${n}</button>`).join("")}</div>`;
  }
  const choice = (name, opts, val) => `<div class="pt-choice" data-name="${name}">${Object.entries(opts).map(([k, l]) =>
    `<button type="button" data-v="${k}" class="${val === k ? "on" : ""}">${l}</button>`).join("")}</div>`;

  function openForm(pre = {}) {
    const f = { pseudo: me || localStorage.getItem(LS_PSEUDO) || "", phase: pre.phase || currentPhase, cat: pre.cat || "", verdict: "", fun: "", difficulty: "", mode: "classique", device: "", detection: 0, fluidite: 0, liste: 0 };
    const testers = TESTERS;
    const catOptions = () => GROUPS.map(g => `<optgroup label="${esc(g.emoji)} ${esc(g.name)}">${g.list.map(c => {
      const done = cellOf(f.phase, c.id).length;
      return `<option value="${esc(c.id)}" ${f.cat === c.id ? "selected" : ""}>${done ? "✔ " : ""}${esc(c.name)}</option>`;
    }).join("")}</optgroup>`).join("");
    const { root, close } = modal(`<h2>✍️ Mon retour de playtest</h2>
      <form id="ptForm" class="pt-form" novalidate>
        <div class="pt-row">
          <label>Ton pseudo *
            ${testers.length
              ? `<select name="pseudo" required><option value="">— Choisis ton pseudo —</option>${testers.map(t => `<option ${t === f.pseudo ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>`
              : `<input name="pseudo" required maxlength="40" placeholder="Ton pseudo" value="${esc(f.pseudo)}">`}
          </label>
          <label>Phase *
            <select name="phase">${PHASES.map(p => `<option value="${p.n}" ${p.n === f.phase ? "selected" : ""}>Phase ${p.n} · ${phaseLabel(p)}</option>`).join("")}</select>
          </label>
        </div>
        <label>Catégorie testée * <small class="muted">(✔ = déjà testée pendant cette phase)</small>
          <select name="cat" required><option value="">— Choisis la catégorie —</option>${catOptions()}</select>
        </label>

        <fieldset><legend>🎮 La partie</legend>
          <div class="pt-row">
            <label>Mode de jeu <select name="mode">${Object.entries(MODES).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></label>
            <label>Joueurs <input name="players" type="number" min="1" max="20" placeholder="ex. 3"></label>
            <label>Mots trouvés <input name="score" type="number" min="0" max="999" placeholder="ex. 18"></label>
          </div>
          <div class="pt-sub">Appareil utilisé pour parler</div>
          ${choice("device", DEVICES, f.device)}
        </fieldset>

        <fieldset><legend>📏 Les notes (1 = nul, 5 = parfait) *</legend>
          ${CRITERIA.map(c => `<div class="pt-crit"><div><b>${c.label}</b><small class="muted">${c.help}</small></div>${stars(c.key, f[c.key])}
            <div class="pt-scale muted"><span>1 = ${c.low}</span><span>5 = ${c.high}</span></div></div>`).join("")}
        </fieldset>

        <fieldset><legend>🎉 Ton ressenti *</legend>
          <div class="pt-sub">La catégorie est-elle fun ?</div>${choice("fun", FUN, f.fun)}
          <div class="pt-sub">Difficulté</div>${choice("difficulty", DIFF, f.difficulty)}
        </fieldset>

        <fieldset><legend>📝 Les détails (le plus utile pour corriger !)</legend>
          <label>🙉 Mots dits mais <b>pas détectés</b> <small class="muted">(séparés par des virgules)</small>
            <textarea name="missed" rows="2" maxlength="2000" placeholder="ex. Hannibal, sauce samouraï, ketchup"></textarea></label>
          <label>🤨 Mots <b>validés à tort</b> <small class="muted">(le jeu a compté un mot qu'il n'aurait pas dû)</small>
            <textarea name="wrong" rows="2" maxlength="2000" placeholder="ex. j'ai dit « je sais pas » et il a validé « Saï »"></textarea></label>
          <label>👂 Ce que le micro a écrit <small class="muted">(facultatif : copie-colle le bloc « Ce que le micro a entendu » de l'écran de fin)</small>
            <textarea name="heard" rows="2" maxlength="4000" placeholder="ex. j'ai dit Hannibal · le micro a écrit « a nid bal »"></textarea></label>
          <label>📸 Captures d'écran <small class="muted">(facultatif, ${MAX_SHOTS} max : écran de fin + « Ce que le micro a entendu »)</small>
            <input type="file" name="shots" accept="image/*" multiple></label>
          <div class="pt-shots" id="ptShots"></div>
          <label>🐞 Bugs ou lenteurs
            <textarea name="bugs" rows="2" maxlength="2000" placeholder="ex. les mots mettaient 3 secondes à s'afficher"></textarea></label>
          <label>💡 Commentaire libre, idées
            <textarea name="comment" rows="3" maxlength="3000" placeholder="Ce qui a bien marché, ce qui t'a frustré, une idée…"></textarea></label>
        </fieldset>

        <fieldset><legend>🚦 Verdict *</legend>
          <div class="pt-verdicts">${Object.entries(VERDICTS).map(([k, v]) => `<button type="button" data-v="${k}" class="pt-v ${k}"><b>${v.emoji} ${v.label}</b><small>${v.desc}</small></button>`).join("")}</div>
          <p class="muted small" id="ptSuggest"></p>
        </fieldset>

        <p class="warn" id="ptErr" hidden></p>
        <button class="btn primary big" type="submit" id="ptSend">📨 Envoyer mon retour</button>
      </form>`);
    const form = root.querySelector("#ptForm");
    const err = root.querySelector("#ptErr");
    const suggest = () => {
      const v = CRITERIA.map(c => f[c.key]);
      if (v.some(x => !x)) return;
      const min = Math.min(...v), avg = v.reduce((a, b) => a + b, 0) / v.length;
      const s = min <= 2 ? "rouge" : avg >= 4 && min >= 4 ? "vert" : "orange";
      root.querySelector("#ptSuggest").textContent = `D'après tes notes, on dirait plutôt ${VERDICTS[s].emoji} ${VERDICTS[s].label}. C'est toi qui choisis.`;
      if (!f.verdict) setVerdict(s);
    };
    const setVerdict = (v) => { f.verdict = v; root.querySelectorAll(".pt-v").forEach(b => b.classList.toggle("on", b.dataset.v === v)); };
    root.querySelectorAll(".pt-stars").forEach(g => g.querySelectorAll("button").forEach(b => b.onclick = () => {
      f[g.dataset.key] = +b.dataset.v;
      g.querySelectorAll("button").forEach(x => x.classList.toggle("on", +x.dataset.v <= f[g.dataset.key]));
      suggest();
    }));
    root.querySelectorAll(".pt-choice").forEach(g => g.querySelectorAll("button").forEach(b => b.onclick = () => {
      f[g.dataset.name] = b.dataset.v;
      g.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
    }));
    root.querySelectorAll(".pt-v").forEach(b => b.onclick = () => setVerdict(b.dataset.v));
    let shots = [];
    const shotsEl = root.querySelector("#ptShots");
    const drawShots = () => {
      shotsEl.innerHTML = shots.map((s, i) => `<div class="pt-shot"><img src="${s.url}" alt=""><button type="button" data-i="${i}" aria-label="Retirer">✕</button></div>`).join("");
      shotsEl.querySelectorAll("button").forEach(b => b.onclick = () => { URL.revokeObjectURL(shots[+b.dataset.i].url); shots.splice(+b.dataset.i, 1); drawShots(); });
    };
    form.shots.onchange = async () => {
      for (const file of [...form.shots.files]) {
        if (shots.length >= MAX_SHOTS) break;
        try { const blob = await shrink(file); shots.push({ blob, url: URL.createObjectURL(blob) }); } catch (_) {}
      }
      form.shots.value = ""; drawShots();
    };
    form.phase.onchange = () => { f.phase = +form.phase.value; f.cat = form.cat.value; form.cat.innerHTML = `<option value="">— Choisis la catégorie —</option>${catOptions()}`; };
    form.onsubmit = async (e) => {
      e.preventDefault();
      const pseudo = form.pseudo.value.trim(), cat = form.cat.value;
      const missing = [];
      if (!pseudo) missing.push("ton pseudo");
      if (!cat) missing.push("la catégorie");
      if (CRITERIA.some(c => !f[c.key])) missing.push("les 3 notes");
      if (!f.fun) missing.push("si c'est fun");
      if (!f.difficulty) missing.push("la difficulté");
      if (!f.verdict) missing.push("le verdict");
      if (missing.length) { err.hidden = false; err.textContent = "Il manque : " + missing.join(", ") + "."; err.scrollIntoView({ block: "center" }); return; }
      const why = blockReason(pseudo, +form.phase.value, cat);
      if (why) { err.hidden = false; err.innerHTML = why; err.scrollIntoView({ block: "center" }); return; }
      err.hidden = true;
      const num = (v) => { const n = parseInt(v, 10); return Number.isFinite(n) ? n : null; };
      const body = {
        phase: +form.phase.value, category_id: cat, category_name: (CATS.get(cat) || {}).name || cat, pseudo,
        verdict: f.verdict, detection: f.detection, fluidite: f.fluidite, liste: f.liste, fun: f.fun, difficulty: f.difficulty,
        mode: form.mode.value, device: f.device || null, players: num(form.players.value), score: num(form.score.value),
        missed_words: form.missed.value.trim() || null, wrong_words: form.wrong.value.trim() || null,
        bugs: form.bugs.value.trim() || null, comment: form.comment.value.trim() || null, app_version: VERSION || null,
      };
      const btn = root.querySelector("#ptSend"); btn.disabled = true; btn.textContent = "Envoi…";
      try {
        const urls = [];
        for (let i = 0; i < shots.length; i++) {
          btn.textContent = `Envoi des captures ${i + 1}/${shots.length}…`;
          try { urls.push(await uploadShot(shots[i].blob, `p${body.phase}-${cat}`.replace(/[^a-z0-9-]/gi, ""))); }
          catch (_) { throw new Error("shots"); }
        }
        const heard = form.heard.value.trim();
        if (heard || urls.length) {
          const links = urls.join(" "), room = 3000 - (links ? links.length + 1 : 0);   // les liens des captures ne doivent jamais être coupés
          const txt = [body.comment, heard ? "👂 Micro : " + heard : ""].filter(Boolean).join("\n").slice(0, Math.max(0, room));
          body.comment = [txt, links].filter(Boolean).join("\n");
        }
        btn.textContent = "Envoi…";
        const res = await fetch(API, { method: "POST", headers: Object.assign(HEADERS(), { Prefer: "return=representation" }), body: JSON.stringify(body) });
        if (!res.ok) throw new Error(await res.text());
        const saved = await res.json();
        rows.push(...saved); index();
        if (!me) setMe(pseudo);
        close(); render();
        const c = CATS.get(cat);
        modal(`<div class="center"><h2>Merci ${esc(pseudo)} ! 🙏</h2><p>Ton retour sur <b>${esc(c ? c.name : cat)}</b> est enregistré : ${VERDICTS[f.verdict].emoji} ${VERDICTS[f.verdict].label}.</p>
          <p class="muted">Il reste ${TOTAL - phaseStats(body.phase).tested} catégorie(s) à tester pendant la phase ${body.phase}.</p>
          <button class="btn primary" id="ptAgain">✍️ Tester une autre catégorie</button></div>`).root.querySelector("#ptAgain").onclick = () => openForm({ phase: body.phase });
      } catch (e2) {
        btn.disabled = false; btn.textContent = "📨 Envoyer mon retour";
        err.hidden = false; err.textContent = e2 && e2.message === "shots" ? "L'envoi des captures a échoué. Réessaie, ou retire-les pour envoyer sans." : "L'envoi a échoué. Vérifie ta connexion et réessaie.";
      }
    };
  }

  const fmtDate = (s) => { try { return new Date(s).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); } catch (_) { return ""; } };
  function feedbackCard(r) {
    const v = VERDICTS[r.verdict] || VERDICTS.orange;
    const line = (label, txt) => txt ? `<p><b>${label}</b> ${esc(txt)}</p>` : "";
    return `<div class="pt-fb ${esc(r.verdict)}">
      <div class="pt-fb-head"><b>${v.emoji} ${esc(r.pseudo)}</b><span class="muted small">${fmtDate(r.created_at)}${r.app_version ? " · v" + esc(r.app_version) : ""}</span></div>
      <div class="pt-fb-notes">${CRITERIA.map(c => `<span>${c.label} <b>${r[c.key] || "–"}/5</b></span>`).join("")}
        <span>${esc(FUN[r.fun] || "")}</span><span>${esc(DIFF[r.difficulty] || "")}</span></div>
      <div class="muted small">${esc(MODES[r.mode] || "")}${r.players ? ` · ${r.players} joueur(s)` : ""}${r.score != null ? ` · ${r.score} mots trouvés` : ""}${r.device ? ` · ${esc(DEVICES[r.device] || r.device)}` : ""}</div>
      ${line("🙉 Pas détectés :", r.missed_words)}${line("🤨 Validés à tort :", r.wrong_words)}${line("🐞 Bugs :", r.bugs)}${line("💡", String(r.comment || "").split(/\s+/).some(u => shotList(u).length) ? String(r.comment).replace(/\S+/g, w => shotList(w).length ? "" : w).trim() : r.comment)}
      ${shotList(r.comment).length ? `<div class="pt-shots">${shotList(r.comment).map(u => `<a href="${esc(u)}" target="_blank" rel="noopener" class="pt-shot"><img src="${esc(u)}" alt="capture" loading="lazy"></a>`).join("")}</div>` : ""}
    </div>`;
  }

  function openDetails(phase, catId) {
    const c = CATS.get(catId);
    const cur = cellOf(phase, catId);
    const others = PHASES.filter(p => p.n !== phase && cellOf(p.n, catId).length);
    const { root } = modal(`<h2>${esc(c.emoji || "🎯")} ${esc(c.name)}</h2>
      <p class="muted">Phase ${phase} · ${phaseLabel(PHASES.find(p => p.n === phase))} · ${cur.length} retour(s)</p>
      ${cur.map(feedbackCard).join("")}
      ${others.length ? `<details class="pt-others"><summary>Voir les autres phases</summary>${others.map(p => `<h3>Phase ${p.n}</h3>${cellOf(p.n, catId).map(feedbackCard).join("")}`).join("")}</details>` : ""}
      <button class="btn primary" id="ptAdd">✍️ Ajouter mon retour sur cette catégorie</button>`);
    root.querySelector("#ptAdd").onclick = () => openForm({ cat: catId, phase });
  }

  function openSummary(phase) {
    const items = [];
    for (const g of GROUPS) for (const c of g.list) {
      const l = cellOf(phase, c.id), w = worst(l);
      if (w === "rouge" || w === "orange") items.push({ c, l, w });
    }
    items.sort((a, b) => RANK[a.w] - RANK[b.w] || a.c.name.localeCompare(b.c.name, "fr"));
    const s = phaseStats(phase);
    const text = items.map(({ c, l, w }) => `${VERDICTS[w].emoji} ${c.name}\n` + l.map(r =>
      `  - ${r.pseudo} (${r.verdict}, détection ${r.detection}/5, fluidité ${r.fluidite}/5, liste ${r.liste}/5)` +
      (r.missed_words ? `\n    pas détectés : ${r.missed_words}` : "") + (r.wrong_words ? `\n    validés à tort : ${r.wrong_words}` : "") +
      (r.bugs ? `\n    bugs : ${r.bugs}` : "") + (r.comment ? `\n    commentaire : ${r.comment}` : "")).join("\n")).join("\n\n");
    const { root } = modal(`<h2>📊 Synthèse · phase
        <select id="ptSumPh">${PHASES.map(p => `<option value="${p.n}" ${p.n === phase ? "selected" : ""}>${p.n}</option>`).join("")}</select></h2>
      <p>${s.tested}/${TOTAL} testées · 🟢 ${s.vert} · 🟠 ${s.orange} · 🔴 ${s.rouge}</p>
      ${items.length ? `<p class="muted small">Les catégories à corriger, de la plus critique à la moins critique. Le bouton copie tout pour l'envoyer à Claude.</p>
        <button class="btn" id="ptCopy">📋 Copier la synthèse</button>
        ${items.map(({ c, l }) => `<h3>${esc(c.emoji || "🎯")} ${esc(c.name)}</h3>${l.map(feedbackCard).join("")}`).join("")}`
        : `<p class="muted">Aucune catégorie 🟠 ou 🔴 pour cette phase.</p>`}`);
    root.querySelector("#ptSumPh").onchange = (e) => openSummary(+e.target.value);
    const copy = root.querySelector("#ptCopy");
    if (copy) copy.onclick = async () => {
      try { await navigator.clipboard.writeText(`Playtest — phase ${phase}\n\n${text}`); copy.textContent = "✅ Copié !"; }
      catch (_) { copy.textContent = "Copie impossible"; }
    };
  }

  // Rafraîchit les cases quand on revient sur la page, et toutes les minutes (sauf si une fenêtre est ouverte)
  async function refresh() {
    if (!API || document.hidden || document.querySelector("#ptModal .pt-overlay")) return;
    try {
      const res = await fetch(`${API}?select=*&order=created_at.asc&limit=10000`, { headers: HEADERS() });
      if (!res.ok) return;
      rows = await res.json(); index(); await loadClaims();
      if (!document.querySelector("#ptModal .pt-overlay") && app.querySelector(".pt-table")) {
        const y = window.scrollY, wrap = app.querySelector(".pt-table-wrap"), sx = wrap ? wrap.scrollLeft : 0, sy = wrap ? wrap.scrollTop : 0;
        const focusQ = document.activeElement && document.activeElement.id === "ptQ";
        render(); window.scrollTo(0, y);
        const w2 = app.querySelector(".pt-table-wrap"); if (w2) { w2.scrollLeft = sx; w2.scrollTop = sy; }
        if (focusQ) document.getElementById("ptQ").focus();
      }
    } catch (_) {}
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  setInterval(refresh, 60000);

  load();
})();
