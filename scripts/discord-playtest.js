/*
 * Message Discord du playtest, lancé par .github/workflows/playtest-discord.yml.
 *   node scripts/discord-playtest.js quotidien   (chaque matin, 10 h heure de Paris)
 *   node scripts/discord-playtest.js accueil     (message d'accueil, à lancer une fois à la main)
 *   node scripts/discord-playtest.js test        (message de test)
 * Secrets GitHub : DISCORD_WEBHOOK (obligatoire), DISCORD_ROLE_ID (facultatif : l'identifiant du rôle Playtester).
 * Sans DISCORD_WEBHOOK, le message est seulement affiché dans la console.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ["js/daily-config.js", "js/categories.js", "js/playtest-config.js"]) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f });
}
const W = ctx.window;
const CFG = W.QALPG_DAILY || W.QALPG_DAILY_CONFIG || Object.values(W).find(v => v && v.supabaseUrl) || {};
const PT = W.QALPG_PLAYTEST;
const CATS = W.QALPG_CATEGORIES;
const TOTAL = CATS.length;
const PAGE = "https://flowpy6700.github.io/QuiALaPlusGrosse/playtest.html";
const WEBHOOK = process.env.DISCORD_WEBHOOK || "";
const ROLE = (process.env.DISCORD_ROLE_ID || "").trim();
const MENTION = ROLE ? `<@&${ROLE}>` : "@everyone";
const mode = process.argv[2] || "quotidien";

const todayParis = () => process.env.FAKE_TODAY || new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris" }).format(new Date());
const dayDiff = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
const fmtDate = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });
const key = (s) => String(s || "").trim().toLowerCase();

async function get(table, select) {
  const url = `${CFG.supabaseUrl.replace(/\/+$/, "")}/rest/v1/${table}?select=${select}&limit=10000`;
  const res = await fetch(url, { headers: { apikey: CFG.supabaseKey, Authorization: `Bearer ${CFG.supabaseKey}` } });
  if (!res.ok) throw new Error(`${table} : ${res.status}`);
  return res.json();
}

function phaseStats(n, feedback, claims) {
  const worst = new Map();
  const RANK = { rouge: 0, orange: 1, vert: 2 };
  for (const r of feedback) {
    if (r.phase !== n) continue;
    const w = worst.get(r.category_id);
    if (!w || RANK[r.verdict] < RANK[w]) worst.set(r.category_id, r.verdict);
  }
  const reserved = claims.filter(c => c.phase === n && !worst.has(c.category_id)).length;
  const count = { vert: 0, orange: 0, rouge: 0 };
  for (const v of worst.values()) if (count[v] !== undefined) count[v]++;
  const tested = worst.size;
  return { tested, reserved, free: Math.max(0, TOTAL - tested - reserved), count };
}

function ranking(feedback) {
  const names = new Map(), done = new Map();
  for (const t of PT.testers) names.set(key(t), t);
  for (const r of feedback) {
    if (!names.has(key(r.pseudo))) names.set(key(r.pseudo), r.pseudo);
    if (!done.has(key(r.pseudo))) done.set(key(r.pseudo), new Set());
    done.get(key(r.pseudo)).add(r.category_id);
  }
  return [...names].map(([k, name]) => ({ name, n: done.has(k) ? done.get(k).size : 0 }))
    .filter(x => x.n > 0).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name, "fr"));
}

const statLine = (s) => `**${s.tested}** catégories testées sur ${TOTAL} (🟢 ${s.count.vert} · 🟠 ${s.count.orange} · 🔴 ${s.count.rouge})\n📌 ${s.reserved} réservées · ⬜ ${s.free} encore libres`;
const plural = (n, w) => `${n} ${w}${n > 1 ? "s" : ""}`;

function podium(feedback) {
  const r = ranking(feedback).slice(0, 3);
  if (!r.length) return "🏆 Personne n'a encore donné de retour : la première place est libre !";
  const medals = ["🥇", "🥈", "🥉"];
  return "🏆 **Classement**\n" + r.map((x, i) => `${medals[i]} ${x.name} : ${plural(x.n, "catégorie")}`).join("\n");
}

function welcome() {
  const p = PT.phases;
  return `${MENTION}
Bip boup ! Moi, c'est **Robergine** 🤖🍆, le robot du playtest de « Qui a la plus grosse ? ».
Du ${fmtDate(p[0].start)} au ${fmtDate(p[p.length - 1].end)}, ${p.length} semaines pour tester les ${TOTAL} catégories du jeu. Chaque semaine = une phase.

**Comment faire**
1. Va sur ${PAGE} et choisis ton pseudo dans « Je suis ».
2. Clique sur une case grise ＋ pour la réserver (${PT.maxClaims || 5} max. en attente de retour).
3. Joue une vraie partie avec cette catégorie. Le mode Solo suffit.
4. Reclique sur ta case et donne ton retour : les mots pas détectés, les mots validés à tort, des captures de l'écran de fin.

**Les règles**
- Une case = une seule personne.
- Une même catégorie, tu ne la testes qu'une fois sur les ${p.length} semaines.

Je passe chaque matin à 10 h pour faire le point, et le classement des testeurs est sur la page 🏆\n— Robergine`;
}

async function daily() {
  const today = todayParis();
  const phases = PT.phases;
  const last = phases[phases.length - 1];
  const cur = phases.find(p => today >= p.start && today <= p.end);
  const isFinal = !cur && dayDiff(last.end, today) === 1;
  if (!cur && !isFinal) { console.log(`${today} : pas de phase en cours, aucun message.`); return null; }

  const [feedback, claims] = await Promise.all([
    get("playtest_feedback", "phase,category_id,pseudo,verdict"),
    get("playtest_claims", "phase,category_id,pseudo"),
  ]);

  if (isFinal) {
    const all = new Set(feedback.map(r => r.category_id)).size;
    return `${MENTION}
Bip boup ! 🏁 **Le playtest est terminé !**
${plural(feedback.length, "retour")} au total, ${all} catégories testées au moins une fois sur ${TOTAL}.
Bilan de la phase ${last.n} : ${statLine(phaseStats(last.n, feedback, claims)).replace(/\n.*/, "")}

${podium(feedback)}

Merci à tous ! Bip boup… Robergine se met en veille 🤖🍆\n${PAGE}`;
  }

  const day = dayDiff(cur.start, today) + 1;
  const len = dayDiff(cur.start, cur.end) + 1;
  const s = phaseStats(cur.n, feedback, claims);
  const parts = [`${MENTION} Bip boup !`];
  if (day === 1 && cur.n > 1) {
    const prev = phaseStats(cur.n - 1, feedback, claims);
    parts.push(`🚀 **La phase ${cur.n} commence !** (du ${fmtDate(cur.start)} au ${fmtDate(cur.end)})`,
      `Bilan de la phase ${cur.n - 1} : **${prev.tested}** catégories testées sur ${TOTAL} (🟢 ${prev.count.vert} · 🟠 ${prev.count.orange} · 🔴 ${prev.count.rouge}).`,
      `À vous de jouer !`);
  } else if (day === 1) {
    parts.push(`🚀 **La phase 1 commence aujourd'hui !** (du ${fmtDate(cur.start)} au ${fmtDate(cur.end)})`);
  } else {
    parts.push(`☀️ **Phase ${cur.n}, jour ${day} sur ${len}**${day === len ? " : dernier jour !" : ""}`);
  }
  if (!(day === 1 && cur.n > 1)) parts.push(statLine(s));
  parts.push("", podium(feedback), "", `👉 ${PAGE}`, "— Robergine 🤖🍆");
  return parts.join("\n");
}

async function send(content) {
  if (!content) return;
  if (!WEBHOOK) { console.log("(pas de DISCORD_WEBHOOK : message non envoyé)\n\n" + content); return; }
  const res = await fetch(WEBHOOK + (WEBHOOK.includes("?") ? "&" : "?") + "wait=true", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      content,
      allowed_mentions: ROLE ? { roles: [ROLE] } : { parse: ["everyone"] },
    }),
  });
  if (!res.ok) throw new Error(`Discord : ${res.status} ${await res.text()}`);
  console.log("Message envoyé.\n\n" + content);
}

(async () => {
  let content;
  if (mode === "accueil") content = welcome();
  else if (mode === "test") content = `Bip boup ! 🧪 Robergine au rapport : ceci est un message de test. S'il s'affiche, tout marche ! Le point quotidien arrive chaque matin à 10 h. (mention : ${ROLE ? "rôle Playtester" : "@everyone"}, sans notification)`;
  else content = await daily();
  if (mode === "test") {
    if (!WEBHOOK) { console.log(content); return; }
    const res = await fetch(WEBHOOK, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content, allowed_mentions: { parse: [] } }) });
    if (!res.ok) throw new Error(`Discord : ${res.status} ${await res.text()}`);
    console.log("Message de test envoyé.");
    return;
  }
  await send(content);
})().catch(e => { console.error(e.message); process.exit(1); });
