/*
 * Page « Records » : les meilleurs scores de tous les modes, avec des filtres.
 * Sources (Supabase) :
 *  - game_records  : chaque manche jouée (classique, duo, duo en même temps, coop, solo) avec la durée ;
 *  - daily_scores  : les parties du Défi du jour (60 secondes) ;
 *  - coop_records  : les anciens records coop (avant game_records, durée inconnue).
 */
(function () {
  "use strict";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const app = document.getElementById("app");
  const CFG = window.QALPG_DAILY_CONFIG || {};
  const BASE = CFG.supabaseUrl && CFG.supabaseKey ? CFG.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/" : "";
  const HEAD = { apikey: CFG.supabaseKey, Authorization: "Bearer " + CFG.supabaseKey };
  const CATS = new Map(window.QALPG_CATEGORIES.map(c => [c.id, c]));
  const PACK_OF = new Map();
  for (const p of window.QALPG_PACKS || []) for (const id of p.cats || []) PACK_OF.set(id, p.id);
  const PACKS = (window.QALPG_PACKS || []).filter(p => !p.custom && p.cats.length);
  const MODES = {
    classique: { emoji: "🍆", name: "Classique" },
    solo: { emoji: "🎯", name: "Solo" },
    daily: { emoji: "📅", name: "Défi du jour" },
    duo: { emoji: "⚔️", name: "Duo — enchères" },
    race: { emoji: "🏁", name: "Duo — en même temps" },
    coop: { emoji: "🤝", name: "Coop" },
  };
  const DAILY_DURATION = 60;
  const fmtDate = (s) => { try { return new Date(s).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }); } catch (_) { return ""; } };
  const names = (n) => String(n || "").split(",").map(x => x.trim()).filter(Boolean);
  const chips = (n) => names(n).map(x => `<span class="chip rec-name">${esc(x)}</span>`).join("");

  let rows = [];
  const view = { mode: "", dur: "", pack: "", q: "", list: "best" };

  async function get(table, select, order) {
    const res = await fetch(`${BASE}${table}?select=${select}&order=${order}&limit=10000`, { headers: HEAD });
    if (!res.ok) throw new Error(table + " " + res.status);
    return res.json();
  }

  async function load() {
    const shell = (inner) => `<div class="records-wrap"><h1 class="final-title">🏆 Records</h1>${inner}</div>`;
    if (!BASE) { app.innerHTML = shell(`<p class="muted center">Les records en ligne ne sont pas activés.</p>`); return; }
    app.innerHTML = shell(`<p class="muted center">Chargement…</p>`);
    const [game, daily, coop] = await Promise.all([
      get("game_records", "mode,category,count,duration,names,players,team,created_at", "created_at.asc").catch(() => []),
      get("daily_scores", "day,pseudo,score,category,created_at", "created_at.asc").catch(() => []),
      get("coop_records", "category,count,names,players,created_at", "created_at.asc").catch(() => []),
    ]);
    rows = game.map(r => ({ mode: r.mode, cat: r.category, count: r.count, dur: r.duration, names: r.names, team: r.team, at: r.created_at }))
      .concat(daily.map(r => ({ mode: "daily", cat: r.category, count: r.score, dur: DAILY_DURATION, names: r.pseudo, at: r.created_at || r.day })));
    // anciens records coop, sauf ceux déjà présents dans game_records
    const seen = new Set(game.filter(r => r.mode === "coop").map(r => `${r.category}|${r.count}|${r.names}`));
    for (const r of coop) if (!seen.has(`${r.category}|${r.count}|${r.names}`)) rows.push({ mode: "coop", cat: r.category, count: r.count, dur: null, names: r.names, at: r.created_at });
    rows = rows.filter(r => CATS.has(r.cat) && r.count > 0 && MODES[r.mode]);
    render();
  }

  function filtered() {
    const q = view.q.trim().toLowerCase();
    return rows.filter(r => {
      if (view.mode && r.mode !== view.mode) return false;
      if (view.dur && String(r.dur) !== view.dur) return false;
      if (view.pack && PACK_OF.get(r.cat) !== view.pack) return false;
      if (q && !CATS.get(r.cat).name.toLowerCase().includes(q) && !String(r.names).toLowerCase().includes(q)) return false;
      return true;
    });
  }

  function render() {
    const list = filtered();
    let shown;
    if (view.list === "best") {
      // meilleur score par catégorie et par mode (le plus ancien gagne en cas d'égalité)
      const best = new Map();
      for (const r of list) {
        const k = r.cat + "|" + r.mode, b = best.get(k);
        if (!b || r.count > b.count || (r.count === b.count && String(r.at) < String(b.at))) best.set(k, r);
      }
      shown = [...best.values()];
    } else shown = list.slice();
    shown.sort((a, b) => b.count - a.count || String(a.at).localeCompare(String(b.at)));
    const holders = new Map();
    if (view.list === "best") for (const r of shown) for (const n of names(r.names)) holders.set(n, (holders.get(n) || 0) + 1);
    const top = [...holders.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "fr")).slice(0, 10);
    const durs = [...new Set(rows.map(r => r.dur).filter(Boolean))].sort((a, b) => a - b);
    const count = (m) => rows.filter(r => !m || r.mode === m).length;
    const LIMIT = 300;

    app.innerHTML = `<div class="records-wrap">
      <h1 class="final-title">🏆 Records</h1>
      <p class="tagline">Les meilleurs scores de chaque catégorie, dans tous les modes : combien de mots, en combien de secondes, et par qui.</p>
      <div class="rec-modes">${[["", "Tous", "🏆"]].concat(Object.entries(MODES).map(([k, m]) => [k, m.name, m.emoji])).map(([k, n, e]) =>
        `<button class="chip-btn ${view.mode === k ? "on" : ""}" data-mode="${k}">${e} ${esc(n)} <small>${count(k)}</small></button>`).join("")}</div>
      <div class="rec-filters">
        <input id="recSearch" type="search" placeholder="🔎 Catégorie ou pseudo" value="${esc(view.q)}">
        <select id="recPack"><option value="">Tous les packs</option>${PACKS.map(p => `<option value="${esc(p.id)}" ${view.pack === p.id ? "selected" : ""}>${esc(p.emoji)} ${esc(p.name)}</option>`).join("")}</select>
        <select id="recDur"><option value="">⏱️ Toutes durées</option>${durs.map(d => `<option value="${d}" ${view.dur === String(d) ? "selected" : ""}>⏱️ ${d} secondes</option>`).join("")}</select>
        <select id="recList"><option value="best" ${view.list === "best" ? "selected" : ""}>🥇 Meilleurs scores</option><option value="all" ${view.list === "all" ? "selected" : ""}>📋 Tous les scores</option></select>
      </div>
      ${top.length ? `<div class="card rec-honor"><h2>👑 Le plus de records${view.mode ? " · " + esc(MODES[view.mode].name) : ""}</h2>
        <ol>${top.map(([n, c]) => `<li><b>${esc(n)}</b> <span class="muted">· ${c} record${c > 1 ? "s" : ""}</span></li>`).join("")}</ol></div>` : ""}
      <p class="muted center small">${shown.length} ${view.list === "best" ? "record(s)" : "score(s)"}${shown.length > LIMIT ? ` · les ${LIMIT} premiers affichés` : ""}</p>
      ${!rows.length ? `<div class="card center"><p>Aucun score pour l'instant.</p><p class="muted">Lance une partie : chaque manche jouée apparaît ici.</p>
        <a class="btn primary big" href="host.html">🎬 Créer une partie</a></div>`
        : !shown.length ? `<p class="muted center">Aucun score avec ces filtres.</p>` : ""}
      <div class="rec-table">${shown.slice(0, LIMIT).map((r, i) => {
        const c = CATS.get(r.cat), m = MODES[r.mode];
        return `<div class="card rec-row">
          <div class="rec-rank">${i + 1}</div>
          <div class="rec-main">
            <div class="rec-cat">${esc(c.emoji || "🎯")} ${esc(c.name)}</div>
            <div class="rec-meta"><span class="rec-mode">${m.emoji} ${esc(m.name)}</span>${r.team ? `<span class="muted small">${esc(r.team)}</span>` : ""}<span class="muted small">${fmtDate(r.at)}</span></div>
            <div class="rec-names">${chips(r.names)}</div>
          </div>
          <div class="rec-score"><span class="rec-count">${r.count}<small> mots</small></span><span class="rec-dur">⏱️ ${r.dur ? r.dur + " s" : "—"}</span></div>
        </div>`;
      }).join("")}</div>
      <p class="center"><a class="btn" href="index.html">🏠 Accueil</a></p>
    </div>`;
    bind();
  }

  function bind() {
    const $ = (id) => document.getElementById(id);
    app.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => { view.mode = b.dataset.mode; render(); });
    $("recPack").onchange = (e) => { view.pack = e.target.value; render(); };
    $("recDur").onchange = (e) => { view.dur = e.target.value; render(); };
    $("recList").onchange = (e) => { view.list = e.target.value; render(); };
    $("recSearch").oninput = (e) => { view.q = e.target.value; const pos = e.target.selectionStart; render(); const n = $("recSearch"); n.focus(); n.setSelectionRange(pos, pos); };
  }

  load();
})();
