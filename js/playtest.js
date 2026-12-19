/*
 * Page « Playtest » : 5 semaines de test, toutes les catégories.
 * - tableau : catégories en lignes, phases en colonnes, case colorée selon les retours
 *   (🔴 critique, 🟠 moyen, 🟢 parfait, gris = pas encore testée) ;
 * - formulaire de retour guidé (pseudo, catégorie, notes, mots non détectés…) ;
 * - fiche détaillée d'une case et synthèse des problèmes d'une phase.
 * Les retours sont stockés dans la table Supabase playtest_feedback (voir README › Playtest).
 * Un testeur peut renvoyer un retour pour la même case : seul son dernier retour compte.
 */
(function () {
  "use strict";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const app = document.getElementById("app");
  const CFG = window.QALPG_DAILY_CONFIG || {};
  const PT = window.QALPG_PLAYTEST || { testers: [], phases: [] };
  const API = CFG.supabaseUrl && CFG.supabaseKey ? CFG.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/playtest_feedback" : "";
  const HEADERS = () => ({ apikey: CFG.supabaseKey, Authorization: "Bearer " + CFG.supabaseKey, "Content-Type": "application/json" });
  const LS_PSEUDO = "qalpg-playtest-pseudo";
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
  const today = new Date().toISOString().slice(0, 10);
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
  const MODES = { classique: "🍆 Classique", duo: "⚔️ Duo — enchères", race: "🏁 Duo — en même temps", coop: "🤝 Coop", daily: "📅 Défi du jour" };
  const DEVICES = { pc: "💻 PC", android: "📱 Android", iphone: "🍏 iPhone / iPad", autre: "Autre" };

  /* ---------- Données ---------- */
  let rows = [];          // tous les retours
  let latest = new Map(); // "phase|cat" -> [dernier retour de chaque testeur]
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
  const worst = (list) => list.reduce((w, r) => (w === null || RANK[r.verdict] < RANK[w] ? r.verdict : w), null);

  async function load() {
    if (!API) { app.innerHTML = page(`<p class="warn">La base en ligne n'est pas configurée.</p>`); return; }
    app.innerHTML = page(`<p class="muted center">Chargement…</p>`);
    try {
      const res = await fetch(`${API}?select=*&order=created_at.asc&limit=10000`, { headers: HEADERS() });
      if (!res.ok) throw new Error(res.status);
      rows = await res.json();
      index();
      render();
    } catch (e) {
      app.innerHTML = page(`<div class="card center"><p class="warn">Impossible de charger les retours pour le moment.</p>
        <button class="btn" onclick="location.reload()">🔄 Réessayer</button></div>`);
    }
  }
  const page = (inner) => `<div class="pt-wrap"><h1 class="final-title">🧪 Playtest</h1>${inner}</div>`;

  /* ---------- Rendu principal ---------- */
  function phaseStats(n) {
    let tested = 0; const c = { vert: 0, orange: 0, rouge: 0 };
    for (const g of GROUPS) for (const cat of g.list) { const w = worst(cellOf(n, cat.id)); if (w) { tested++; c[w]++; } }
    return { tested, ...c };
  }

  function render() {
    const q = view.q.trim().toLowerCase();
    const head = PHASES.map(p => {
      const s = phaseStats(p.n);
      return `<th class="pt-ph ${p.n === currentPhase ? "now" : ""}"><b>Phase ${p.n}</b><small>${phaseLabel(p)}</small>
        <small class="pt-state">${phaseState(p)}</small>
        <small class="pt-prog">${s.tested}/${TOTAL}</small></th>`;
    }).join("");
    const body = GROUPS.filter(g => !view.pack || g.id === view.pack).map(g => {
      const list = g.list.filter(c => {
        if (q && !c.name.toLowerCase().includes(q)) return false;
        if (view.only === "todo") return !cellOf(currentPhase, c.id).length;
        if (view.only === "pb") return PHASES.some(p => { const w = worst(cellOf(p.n, c.id)); return w === "rouge" || w === "orange"; });
        return true;
      });
      if (!list.length) return "";
      return `<tr class="pt-group"><th colspan="${PHASES.length + 1}">${esc(g.emoji)} ${esc(g.name)} <span class="muted">· ${list.length}</span></th></tr>` +
        list.map(c => `<tr><th class="pt-cat" scope="row">${esc(c.emoji || "🎯")} ${esc(c.name)}</th>${PHASES.map(p => {
          const l = cellOf(p.n, c.id), w = worst(l);
          const who = l.map(r => esc(r.pseudo)).join(", ");
          return `<td><button class="pt-cell ${w || "vide"} ${p.n === currentPhase ? "now" : ""}" data-cat="${esc(c.id)}" data-phase="${p.n}"
            title="${w ? `${VERDICTS[w].label} — ${who}` : "Pas encore testée"}">${w ? `${VERDICTS[w].emoji}<span>${who}</span>` : p.n === currentPhase ? "＋" : ""}</button></td>`;
        }).join("")}</tr>`).join("");
    }).join("");
    const s = phaseStats(currentPhase);
    const p = PHASES.find(x => x.n === currentPhase);
    app.innerHTML = page(`
      <p class="tagline">Chaque semaine, on teste <b>toutes</b> les catégories une fois. Choisis une catégorie encore grise, joue une vraie partie avec, puis dis-nous comment ça s'est passé.</p>
      <div class="card pt-now">
        <div><b>Phase ${currentPhase}</b> · ${p ? phaseLabel(p) : ""} <span class="muted">(${p ? phaseState(p) : ""})</span></div>
        <div class="pt-bar"><i class="vert" style="width:${(s.vert / TOTAL) * 100}%"></i><i class="orange" style="width:${(s.orange / TOTAL) * 100}%"></i><i class="rouge" style="width:${(s.rouge / TOTAL) * 100}%"></i></div>
        <div class="muted small">${s.tested} catégorie(s) testée(s) sur ${TOTAL} · 🟢 ${s.vert} · 🟠 ${s.orange} · 🔴 ${s.rouge} · encore ${TOTAL - s.tested} à tester</div>
        <div class="pt-actions">
          <button class="btn primary big" id="ptNew">✍️ Donner un retour</button>
          <button class="btn" id="ptHow">📖 Comment tester ?</button>
          <button class="btn" id="ptSum">📊 Synthèse de la phase</button>
        </div>
      </div>
      <div class="pt-legend">${Object.values(VERDICTS).map(v => `<span>${v.emoji} <b>${v.label}</b> <small class="muted">${v.desc}</small></span>`).join("")}<span>⬜ <b>Pas encore testée</b></span></div>
      <div class="pt-filters">
        <input id="ptQ" type="search" placeholder="🔎 Chercher une catégorie" value="${esc(view.q)}">
        <select id="ptPack"><option value="">Tous les packs</option>${GROUPS.map(g => `<option value="${esc(g.id)}" ${view.pack === g.id ? "selected" : ""}>${esc(g.emoji)} ${esc(g.name)}</option>`).join("")}</select>
        <select id="ptOnly">
          <option value="">Toutes les catégories</option>
          <option value="todo" ${view.only === "todo" ? "selected" : ""}>Pas encore testées cette semaine</option>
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
    app.querySelectorAll(".pt-cell").forEach(b => b.onclick = () => {
      const cat = b.dataset.cat, phase = +b.dataset.phase;
      if (cellOf(phase, cat).length) openDetails(phase, cat);
      else openForm({ cat, phase });
    });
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
        <li><b>Choisis une catégorie grise</b> dans la colonne de la semaine en cours (bouton <b>＋</b>). Si tout est déjà pris, reteste une catégorie 🟠 ou 🔴.</li>
        <li><b>Joue une vraie partie</b> sur <a href="index.html">le jeu</a> avec cette catégorie : dans le salon, décoche tout et ne garde qu'elle. Parle normalement, comme en soirée.</li>
        <li><b>Note au fur et à mesure</b> les mots que tu as dits et qui ne sont <b>pas apparus</b>, et ceux qui ont été <b>validés alors qu'ils n'auraient pas dû</b>.</li>
        <li><b>Clique sur ✍️ Donner un retour</b>, choisis ton pseudo et remplis le formulaire. C'est 2 minutes.</li>
        <li>Choisis la <b>couleur</b> : 🟢 si c'était parfait, 🟠 si c'était moyen, 🔴 si c'était critique.</li>
      </ol>
      <p class="muted">Tu t'es trompé ? Renvoie simplement un retour pour la même catégorie et la même phase : seul ton <b>dernier</b> retour compte.</p>
      <p class="muted">Entre deux phases, les catégories sont corrigées. Le but : finir la phase 5 avec <b>que des cases vertes</b> 🟢.</p>`);
  }

  function stars(key, val) {
    return `<div class="pt-stars" data-key="${key}">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-v="${n}" class="${val >= n ? "on" : ""}">${n}</button>`).join("")}</div>`;
  }
  const choice = (name, opts, val) => `<div class="pt-choice" data-name="${name}">${Object.entries(opts).map(([k, l]) =>
    `<button type="button" data-v="${k}" class="${val === k ? "on" : ""}">${l}</button>`).join("")}</div>`;

  function openForm(pre = {}) {
    const f = { pseudo: localStorage.getItem(LS_PSEUDO) || "", phase: pre.phase || currentPhase, cat: pre.cat || "", verdict: "", fun: "", difficulty: "", mode: "classique", device: "", detection: 0, fluidite: 0, liste: 0 };
    const testers = PT.testers || [];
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
        const res = await fetch(API, { method: "POST", headers: Object.assign(HEADERS(), { Prefer: "return=representation" }), body: JSON.stringify(body) });
        if (!res.ok) throw new Error(await res.text());
        const saved = await res.json();
        rows.push(...saved); index();
        localStorage.setItem(LS_PSEUDO, pseudo);
        close(); render();
        const c = CATS.get(cat);
        modal(`<div class="center"><h2>Merci ${esc(pseudo)} ! 🙏</h2><p>Ton retour sur <b>${esc(c ? c.name : cat)}</b> est enregistré : ${VERDICTS[f.verdict].emoji} ${VERDICTS[f.verdict].label}.</p>
          <p class="muted">Il reste ${TOTAL - phaseStats(body.phase).tested} catégorie(s) à tester pendant la phase ${body.phase}.</p>
          <button class="btn primary" id="ptAgain">✍️ Tester une autre catégorie</button></div>`).root.querySelector("#ptAgain").onclick = () => openForm({ phase: body.phase });
      } catch (e2) {
        btn.disabled = false; btn.textContent = "📨 Envoyer mon retour";
        err.hidden = false; err.textContent = "L'envoi a échoué. Vérifie ta connexion et réessaie.";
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
      ${line("🙉 Pas détectés :", r.missed_words)}${line("🤨 Validés à tort :", r.wrong_words)}${line("🐞 Bugs :", r.bugs)}${line("💡", r.comment)}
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

  load();
})();
