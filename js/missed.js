/*
 * Page « Mots non reconnus » (non listée) : ce que la reconnaissance vocale a écrit pendant les parties
 * sans que le jeu le reconnaisse, regroupé par catégorie. Sert à compléter les listes de réponses.
 * Données : fonction Supabase missed_top (totaux uniquement, pas de pseudo).
 * Chaque texte est repassé dans le matcher actuel : ceux qui sont reconnus maintenant sont masqués.
 */
(function () {
  "use strict";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const app = document.getElementById("app");
  const CFG = window.QALPG_DAILY_CONFIG || {};
  const RPC = CFG.supabaseUrl && CFG.supabaseKey ? CFG.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/rpc/missed_top" : "";
  const M = window.QALPGMatcher;
  const CATS = new Map(window.QALPG_CATEGORIES.map(c => [c.id, c]));
  const indexes = new Map();
  const idxOf = (id) => { if (!indexes.has(id)) indexes.set(id, M.buildIndex(CATS.get(id))); return indexes.get(id); };
  const fmtDate = (s) => { try { return new Date(s).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }); } catch (_) { return ""; } };

  let rows = [], days = 60, query = "", onlyValid = false, showFixed = false;

  const title = `<h1 class="final-title">🕵️ Mots non reconnus</h1>`;
  async function load() {
    if (!RPC) { app.innerHTML = `<div class="center-stack">${title}<p class="muted">La base en ligne n'est pas configurée.</p></div>`; return; }
    app.innerHTML = `<div class="center-stack">${title}<p class="muted">Chargement…</p></div>`;
    try {
      const res = await fetch(RPC, { method: "POST", body: JSON.stringify({ p_days: days }),
        headers: { apikey: CFG.supabaseKey, Authorization: "Bearer " + CFG.supabaseKey, "Content-Type": "application/json" } });
      if (!res.ok) throw new Error(res.status);
      rows = (await res.json()).filter(r => CATS.has(r.cat)).map(r => {
        const a = M.analyze(idxOf(r.cat), r.said);
        return Object.assign(r, { fixed: a.matched.length > 0 && !a.unknown.length, now: a.matched.map(m => m.word) });
      });
      render();
    } catch (_) {
      app.innerHTML = `<div class="center-stack">${title}<p class="warn">Impossible de charger les données pour le moment.</p>
        <button class="btn" onclick="location.reload()">🔄 Réessayer</button></div>`;
    }
  }

  function visible() {
    const q = query.trim().toLowerCase();
    return rows.filter(r => (showFixed || !r.fixed) && (!onlyValid || r.valid_n > 0) &&
      (!q || r.said.toLowerCase().includes(q) || CATS.get(r.cat).name.toLowerCase().includes(q)));
  }

  function render() {
    const list = visible();
    const byCat = new Map();
    for (const r of list) { if (!byCat.has(r.cat)) byCat.set(r.cat, []); byCat.get(r.cat).push(r); }
    const groups = [...byCat.entries()].map(([id, l]) => ({ cat: CATS.get(id), l, total: l.reduce((s, r) => s + r.n, 0) }))
      .sort((a, b) => b.total - a.total);
    const fixedCount = rows.filter(r => r.fixed).length;
    app.innerHTML = `
      <div class="records-wrap">
        ${title}
        <p class="muted center">Ce que le micro a écrit pendant les parties sans que le jeu le reconnaisse (${days} derniers jours).
          <b>✔️</b> = les joueurs l'ont validé au vote : c'est une bonne réponse qui manque dans la liste.</p>
        <div class="miss-tools">
          <input id="q" type="search" placeholder="🔎 Chercher un mot ou une catégorie" value="${esc(query)}">
          <select id="days">${[7, 30, 60, 180, 365].map(d => `<option value="${d}" ${d === days ? "selected" : ""}>${d} jours</option>`).join("")}</select>
          <label class="small"><input type="checkbox" id="valid" ${onlyValid ? "checked" : ""}> validés seulement</label>
          <label class="small"><input type="checkbox" id="fixed" ${showFixed ? "checked" : ""}> afficher les corrigés (${fixedCount})</label>
          <button class="btn small" id="copy">📋 Copier la liste</button>
        </div>
        ${groups.length ? groups.map(g => `
          <details class="card miss-card" open>
            <summary><b>${esc(g.cat.emoji)} ${esc(g.cat.name)}</b> <span class="muted small">· ${g.l.length} texte${g.l.length > 1 ? "s" : ""}, ${g.total} fois</span></summary>
            <ul class="miss-list">
              ${g.l.map(r => `<li>
                <b>« ${esc(r.said)} »</b> <span class="muted small">× ${r.n}${r.valid_n ? ` · <b>✔️ validé ${r.valid_n}×</b>` : ""} · ${fmtDate(r.last_at)}</span>
                ${r.fixed ? ` <span class="chip small">✅ reconnu maintenant : ${esc(r.now.join(", "))}</span>` : ""}
              </li>`).join("")}
            </ul>
          </details>`).join("") : `<p class="muted center">Rien à afficher pour l'instant. Les mots arrivent à la fin de chaque manche jouée.</p>`}
        <p class="center"><a class="btn" href="index.html">🏠 Accueil</a></p>
      </div>`;
    const q = document.getElementById("q");
    q.oninput = () => { query = q.value; const pos = q.selectionStart; render(); const n = document.getElementById("q"); n.focus(); n.setSelectionRange(pos, pos); };
    document.getElementById("days").onchange = (e) => { days = +e.target.value; load(); };
    document.getElementById("valid").onchange = (e) => { onlyValid = e.target.checked; render(); };
    document.getElementById("fixed").onchange = (e) => { showFixed = e.target.checked; render(); };
    document.getElementById("copy").onclick = async (e) => {
      const txt = groups.map(g => `${g.cat.name} (${g.cat.id}) : ` + g.l.map(r => `${r.said} ×${r.n}${r.valid_n ? " ✔" + r.valid_n : ""}`).join(" ; ")).join("\n");
      try { await navigator.clipboard.writeText(txt); e.target.textContent = "✅ Copié"; } catch (_) { e.target.textContent = "❌ Copie impossible"; }
    };
  }

  load();
})();
