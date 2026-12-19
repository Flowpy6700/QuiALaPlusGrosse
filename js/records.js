/*
 * Page « Records Coop » : le record de chaque catégorie, avec les pseudos de toute l'équipe,
 * et l'historique des records successifs. Les données viennent de la table Supabase coop_records.
 */
(function () {
  "use strict";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const app = document.getElementById("app");
  const CFG = window.QALPG_DAILY_CONFIG || {};
  const API = CFG.supabaseUrl && CFG.supabaseKey ? CFG.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/coop_records" : "";
  const CATS = new Map(window.QALPG_CATEGORIES.map(c => [c.id, c]));
  const fmtDate = (s) => { try { return new Date(s).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }); } catch (_) { return ""; } };
  const pseudos = (names) => String(names || "").split(",").map(n => n.trim()).filter(Boolean)
    .map(n => `<span class="chip rec-name">${esc(n)}</span>`).join("");

  let rows = [], query = "";

  async function load() {
    if (!API) { app.innerHTML = `<div class="center-stack"><h1 class="final-title">🏆 Records Coop</h1><p class="muted">Les records en ligne ne sont pas activés.</p></div>`; return; }
    app.innerHTML = `<div class="center-stack"><h1 class="final-title">🏆 Records Coop</h1><p class="muted">Chargement…</p></div>`;
    try {
      const res = await fetch(`${API}?select=category,count,names,players,created_at&order=count.desc,created_at.asc&limit=5000`,
        { headers: { apikey: CFG.supabaseKey, Authorization: "Bearer " + CFG.supabaseKey } });
      if (!res.ok) throw new Error(res.status);
      rows = await res.json();
      render();
    } catch (_) {
      app.innerHTML = `<div class="center-stack"><h1 class="final-title">🏆 Records Coop</h1><p class="warn">Impossible de charger les records pour le moment.</p>
        <button class="btn" onclick="location.reload()">🔄 Réessayer</button></div>`;
    }
  }

  function render() {
    // par catégorie : records triés du plus gros au plus petit (le premier = le record actuel)
    const byCat = new Map();
    for (const r of rows) { if (!CATS.has(r.category)) continue; if (!byCat.has(r.category)) byCat.set(r.category, []); byCat.get(r.category).push(r); }
    const q = query.trim().toLowerCase();
    const list = [...byCat.entries()]
      .map(([id, recs]) => ({ cat: CATS.get(id), recs }))
      .filter(x => !q || x.cat.name.toLowerCase().includes(q) || x.recs.some(r => String(r.names).toLowerCase().includes(q)))
      .sort((a, b) => b.recs[0].count - a.recs[0].count || a.cat.name.localeCompare(b.cat.name, "fr"));
    // tableau d'honneur : qui détient le plus de records
    const holders = new Map();
    for (const recs of byCat.values()) for (const n of String(recs[0].names).split(",").map(s => s.trim()).filter(Boolean)) holders.set(n, (holders.get(n) || 0) + 1);
    const top = [...holders.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "fr")).slice(0, 10);

    app.innerHTML = `<div class="records-wrap">
      <h1 class="final-title">🏆 Records Coop</h1>
      <p class="tagline">Le meilleur score de chaque catégorie en mode 🤝 Coop, avec toute l'équipe qui l'a réalisé.</p>
      ${byCat.size ? `<p class="muted center">${byCat.size} catégorie(s) avec un record sur ${CATS.size}</p>` : ""}
      ${top.length ? `<div class="card rec-honor"><h2>👑 Le plus de records</h2>
        <ol>${top.map(([n, c]) => `<li><b>${esc(n)}</b> <span class="muted">· ${c} record${c > 1 ? "s" : ""}</span></li>`).join("")}</ol></div>` : ""}
      ${byCat.size ? `<input id="recSearch" class="rec-search" type="search" placeholder="🔎 Chercher une catégorie ou un pseudo" value="${esc(query)}">` : ""}
      ${!byCat.size ? `<div class="card center"><p>Aucun record pour l'instant.</p><p class="muted">Lance une partie en mode <b>🤝 Coop</b> : le premier score de chaque catégorie devient le record à battre !</p>
        <a class="btn primary big" href="host.html">🎬 Créer une partie</a></div>` : ""}
      ${byCat.size && !list.length ? `<p class="muted center">Aucun résultat pour « ${esc(query)} ».</p>` : ""}
      <div class="rec-list">${list.map(({ cat, recs }) => {
        const best = recs[0], older = recs.slice(1);
        return `<div class="card rec-card">
          <div class="rec-head"><span class="rec-cat">${esc(cat.emoji || "🎯")} ${esc(cat.name)}</span><span class="rec-count">${best.count}<small> mots</small></span></div>
          <div class="rec-names">${pseudos(best.names)}</div>
          <div class="muted small">${fmtDate(best.created_at)}</div>
          ${older.length ? `<details class="rec-older"><summary>Anciens records (${older.length})</summary>
            <ul>${older.map(r => `<li><b>${r.count}</b> · ${esc(r.names)} <span class="muted">· ${fmtDate(r.created_at)}</span></li>`).join("")}</ul></details>` : ""}
        </div>`;
      }).join("")}</div>
      <p class="center"><a class="btn" href="index.html">🏠 Accueil</a></p>
    </div>`;
    const s = document.getElementById("recSearch");
    if (s) s.addEventListener("input", () => { query = s.value; const pos = s.selectionStart; render(); const n = document.getElementById("recSearch"); n.focus(); n.setSelectionRange(pos, pos); });
  }

  load();
})();
