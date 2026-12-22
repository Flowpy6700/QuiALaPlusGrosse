/*
 * Matcher : compare ce qui a été dit au micro avec le dictionnaire d'une catégorie.
 *
 * - normalise (minuscules, accents, tirets, apostrophes, pluriels simples)
 * - reconnaît les expressions de plusieurs mots ("bleu marine", "lie de vin")
 * - tolère les petites fautes de reconnaissance vocale (distance de Levenshtein)
 * - ignore les mots de liaison ("et", "euh", "le", ...)
 * - les mots inconnus sont gardés pour le vote de fin de manche
 */
(function () {
  const STOPWORDS = new Set((
    "le la les l un une des du de d et ou euh heu hum hmm bah ben bon alors aussi puis voila voilà " +
    "oui non encore apres après ca ça c est j je tu il elle on nous vous ils elles a au aux en y " +
    "ah oh eh hein mais donc car ni que qui quoi comment ensuite enfin truc machin chose attends " +
    "attend euhm mmh pff ok okay bref genre style mot mots couleur couleurs plus moins tres très " +
    "eau eaux marque marques source sources gazeuse gazeuses petillante petillantes plate plates minerale minerales " +
    "soda sodas zero light max diet sans sucre gout saveur canette bouteille " +
    "merde putain mince zut puree allez vas sais pas deja franchement attendez " +
    "s t m n qu"
  ).split(/\s+/).map(w => w.normalize("NFD").replace(/[̀-ͯ]/g, "")));

  function baseNormalize(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/œ/g, "oe").replace(/æ/g, "ae")
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[’'`´‘_\-–—.,;:!?«»"()\[\]{}\/\\]+/g, " ")
      .replace(/[^a-z0-9& ]+/g, " ")
      // lettres collées aux chiffres (« Ben10 », « Foot2Rue ») = séparées
      .replace(/([a-z])(\d)/g, "$1 $2").replace(/(\d)([a-z])/g, "$1 $2")
      .replace(/\s+/g, " ")
      .trim()
      // nombres dits en lettres = en chiffres (« Saw sept » = « Saw 7 », « Toy Story deux » = « Toy Story 2 »)
      .replace(/\b(deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze)\b/g, (m) => NUMBERS[m]);
  }
  // vrais mots de liaison et tics de langage : dits seuls, ils ne valident jamais une réponse,
  // sauf si l'accent fait la différence (« maïs » ≠ « mais », « dé » ≠ « de ») — voir analyze()
  const FUNCTION_WORDS = new Set((
    "le la les l un une des du de d et ou mais car ca donc ni que qui quoi comment " +
    "je tu il elle on nous vous ils elles a au aux en y oui non ok okay bref chose truc machin " +
    "euh heu hum hmm bah ben bon alors aussi puis voila encore apres ensuite enfin attends attend hein ah oh eh " +
    "genre style mot mots plus moins tres avec pour par sur sous dans s t m n qu sais sait"
  ).split(/\s+/));
  // même découpage que baseNormalize, mais en GARDANT les accents (« maïs » ≠ « mais », « dé » ≠ « de »)
  function accentTokens(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/œ/g, "oe").replace(/æ/g, "ae")
      .normalize("NFC")
      .replace(/[’'`´‘_\-–—.,;:!?«»"()\[\]{}\/\\]+/g, " ")
      .replace(/[^a-z0-9&\u00e0-\u00ff ]+/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .split(" ").filter(Boolean);
  }
  const NUMBERS = { deux: "2", trois: "3", quatre: "4", cinq: "5", six: "6", sept: "7", huit: "8", neuf: "9", dix: "10", onze: "11", douze: "12" };

  // Clé d'un token : retire le pluriel simple
  function tokenKey(t) {
    if (t.length > 3 && /[sx]$/.test(t)) return t.slice(0, -1);
    return t;
  }

  function phraseKey(tokens) {
    return tokens.map(tokenKey).join(" ");
  }

  function levenshtein(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = new Array(b.length + 1);
    for (let j = 0; j <= b.length; j++) prev[j] = j;
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let rowMin = i;
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        if (cur[j] < rowMin) rowMin = cur[j];
      }
      if (rowMin > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }

  // jamais de tolérance quand les chiffres diffèrent (« Assassin's Creed 3 » ≠ « Assassin's Creed 2 »)
  const digitsOf = (s) => s.replace(/[^0-9]/g, "");
  function fuzzyMax(len) {
    if (len >= 9) return 2;
    if (len >= 5) return 1;
    return 0;
  }

  /**
   * Clé de prononciation « à la française » (simplifiée) : deux prénoms qui se prononcent pareil
   * ont la même clé (Lucas = Luca = Lukas = Luka ; Mohamed = Mohammed ; Kevin = Kévin = Kevyn).
   * Utilisée pour les catégories marquées spellingGroups (prénoms).
   */
  function phonetic(word, loose) {
    // tréma et accent grave gardés en repère avant d'enlever les accents : Anaïs ≠ Anne, Naël ≠ Neil, Inès (s prononcé)
    let w = String(word || "").toLowerCase().replace(/ï/g, "1").replace(/ë/g, "2").replace(/è/g, "3");
    w = w.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z123]/g, "");
    if (!w) return "";
    // s final : muet après a / ou / e simple (Lucas, Louis, Jules), prononcé après i, y, è (Mathis, Yanis, Inès)
    const finalS = /(as|ous|uis|es|us)$/.test(w);
    const R = [
      [/sch|sh|ch/g, "X"], [/ph/g, "f"], [/th/g, "t"], [/ck|cq|qu|q/g, "k"],
      [/gu(?=[eiy])/g, "g"], [/g(?=[eiy])/g, "j"], [/c(?=[eiy])/g, "s"], [/c/g, "k"],
      ...(loose ? [[/(?<=eau|au|ou|eu)x$/, ""]] : []),
      [/x/g, "ks"], [/y/g, "i"], [/w/g, "v"], [/h/g, ""],
      ...(loose ? [
        [/ee|ea(?!u)/g, "i"], [/gn/g, "ni"], [/tion/g, "sion"], [/z/g, "s"], [/tX/g, "X"], [/^e(?=[mn][bp])/, ""],
      ] : []),
      [/([a-zX])\1+/g, "$1"],
      [/eau|au/g, "o"], [/ou|oo/g, "U"], [/(ai|ei|ae|ey)(?![aeiou])/g, "e"], [/3/g, "e"],
      [/(ain|ein|in|im|un|um)(?![aeiouAEIOU12])/g, "I"],
      [/(an|am|en|em)(?![aeiouIOU12])/g, "A"], [/(on|om)(?![aeiouAIU12])/g, "O"],
      [/1/g, "i"], [/2/g, "e"],
    ];
    for (const [re, to] of R) w = w.replace(re, to);
    if (finalS) w = w.replace(/s$/, "");
    w = w.replace(/(?<=.)[tdxz]+$/, "");    // consonnes finales muettes (Arnaud, Margot, Eliott)
    w = w.replace(/(?<=..)e$/, "");          // e final muet (Jérôme, Maxime)
    if (loose) w = w.replace(/U/g, "u");
    w = w.replace(/([a-zA-Z])\1+/g, "$1");
    return w;
  }

  /** Empreinte sonore d'une expression : mots collés, pluriels retirés (« Mister V » ≈ « mistervé »). */
  function phonPhrase(toks) {
    if (toks.some((t) => /[0-9]/.test(t))) return "";   // un chiffre ne se compare pas au son (« 3 » ≠ « 2 »)
    const parts = toks.map((t) => phonetic(tokenKey(t), true));
    return parts.some((p) => !p) ? "" : parts.join("").replace(/([a-zA-Z])\1+/g, "$1");   // « louf fi » = Luffy   // un nombre (« 69 ») ne s'écrit pas en sons : pas d'empreinte
  }

  /** Construit l'index d'une catégorie à partir de sa chaîne "words". */
  function buildIndex(category) {
    const index = new Map();      // clé normalisée (sans pluriel) -> mot canonique
    const exact = new Map();      // forme normalisée exacte -> mot canonique (prioritaire : Lucas ≠ Luca)
    const keys = [];              // pour la recherche floue
    const phon = new Map();       // empreinte sonore -> mot canonique (null si deux réponses différentes se prononcent pareil)
    const phonKeys = [];
    const compact = new Map();    // réponse sans espaces -> mot canonique (null si ambigu)
    const compactKeys = [];
    let maxLen = 1;
    // réponse d'un seul mot qui, sans accents, est un mot de liaison (« maïs », « dé ») :
    // forme normalisée -> orthographes accentuées qui la distinguent du mot courant
    const stopForms = new Map();
    const entries = String(category.words || "")
      .split(/[,\n;]+/).map(s => s.trim()).filter(Boolean);
    for (const entry of entries) {
      const variants = entry.split("/").map(s => s.trim()).filter(Boolean);
      const canonical = variants[0];
      for (const v of variants) {
        const toks = baseNormalize(v).split(" ").filter(Boolean);
        if (!toks.length) continue;
        const key = phraseKey(toks);
        const ex = toks.join(" ");
        if (!exact.has(ex)) exact.set(ex, canonical);
        if (toks.length === 1 && FUNCTION_WORDS.has(toks[0])) {
          const acc = accentTokens(v);
          if (acc.length === 1 && acc[0] !== toks[0]) {
            if (!stopForms.has(toks[0])) stopForms.set(toks[0], new Set());
            stopForms.get(toks[0]).add(acc[0]);
          }
        }
        if (!index.has(key)) {
          index.set(key, canonical);
          keys.push({ key, len: toks.length });
        }
        maxLen = Math.max(maxLen, toks.length);
        const ck = toks.map(tokenKey).join("");
        if (ck.length >= 4) {
          if (!compact.has(ck)) { compact.set(ck, canonical); compactKeys.push(ck); }
          else if (compact.get(ck) !== canonical) compact.set(ck, null);
        }
        const pk = phonPhrase(toks);
        if (pk.length >= 3) {
          if (!phon.has(pk)) { phon.set(pk, canonical); phonKeys.push({ key: pk, len: toks.length }); }
          else if (phon.get(pk) !== canonical && !category.spellingGroups) phon.set(pk, null);
        }
      }
    }
    // groupes d'orthographes (prénoms) : mot canonique -> tous les mots qui se prononcent pareil
    let groups = null;
    if (category.spellingGroups) {
      const byKey = new Map();
      for (const entry of entries) {
        const canonical = entry.split("/")[0].trim();
        const k = phonetic(canonical);
        if (!k) continue;
        if (!byKey.has(k)) byKey.set(k, []);
        byKey.get(k).push(canonical);
      }
      groups = new Map();
      for (const list of byKey.values()) if (list.length > 1) for (const w of list) groups.set(w, list);
    }
    const ignore = new Set(baseNormalize(category.ignore || "").split(" ").filter(Boolean));
    // mots de liaison qu'on accepte quand même comme réponse dans cette catégorie
    // (« allow: "bref" » pour la série Bref, « allow: "*" » pour les Mots de 3 lettres : les, que, pas…)
    const allowAll = String(category.allow || "").trim() === "*";
    const allow = new Set(allowAll ? [] : baseNormalize(category.allow || "").split(" ").filter(Boolean));
    // noms japonais (category.lang === "ja") : empreinte sans le e final, que le japonais prononce
    // (« tsou na dé » = Tsunade, « saso ké » = Sasuke) ; sert au recollage des morceaux
    let jaPhon = null;
    if (category.lang === "ja") {
      jaPhon = new Map();
      for (const [k, w] of phon) { const j = k.replace(/e$/, ""); if (j.length < 3) continue; if (!jaPhon.has(j)) jaPhon.set(j, w); else if (jaPhon.get(j) !== w) jaPhon.set(j, null); }
    }
    return { ignore, allow, allowAll, stopForms, index, exact, keys, phon, phonKeys, compact, compactKeys, groups, jaPhon, maxLen: Math.min(maxLen, 12), size: entries.length };
  }

  function lookupExact(idx, toks) {
    return idx.exact.get(toks.join(" ")) || idx.index.get(phraseKey(toks)) || null;
  }

  function lookup(idx, toks) {
    const ex = idx.exact.get(toks.join(" "));
    if (ex) return ex;
    const key = phraseKey(toks);
    if (idx.index.has(key)) return idx.index.get(key);
    // chevaux -> cheval
    if (toks.length === 1 && /aux$/.test(toks[0])) {
      const k2 = tokenKey(toks[0].replace(/aux$/, "al"));
      if (idx.index.has(k2)) return idx.index.get(k2);
    }
    // recherche floue (expressions de 1 ou 2 mots)
    if (toks.length <= 2) {
      const max = fuzzyMax(key.replace(/ /g, "").length);
      if (max > 0) {
        let best = null, bestD = max + 1;
        for (const k of idx.keys) {
          if (k.len !== toks.length) continue;
          const allowed = Math.min(max, fuzzyMax(k.key.replace(/ /g, "").length));
          if (allowed <= 0 || digitsOf(key) !== digitsOf(k.key)) continue;
          const d = levenshtein(key, k.key, allowed);
          if (d <= allowed && d < bestD) { bestD = d; best = k.key; if (d === 1) break; }
        }
        if (best !== null) return idx.index.get(best);
      }
    }
    // même prononciation, autre orthographe (« Nino » -> Ninho, « squeezy » -> Squeezie)
    if (idx.phon) {
      const pk = phonPhrase(toks);
      if (pk.length >= 3) {
        const hit = idx.phon.get(pk);
        if (hit) return hit;
        // prononciation très proche (1 son de différence) pour les mots assez longs
        if (hit === undefined && toks.length <= 2 && pk.length >= 6) {
          let best = null, n = 0;
          for (const k of idx.phonKeys) {
            if (k.key.length < 6 || Math.abs(k.key.length - pk.length) > 1) continue;
            if (levenshtein(pk, k.key, 1) <= 1) {
              const w = idx.phon.get(k.key);
              if (!w) continue;
              if (best && best !== w) { n = 2; break; }
              best = w; n = 1;
            }
          }
          if (n === 1) return best;
        }
      }
    }
    return null;
  }

  /**
   * Morceaux collés : « kaka shi » -> Kakashi, « rocklee » -> Rock Lee, « y tachi » -> Itachi.
   * Les espaces sont retirés des deux côtés ; tolérance aux fautes et au son comme pour un mot seul.
   */
  function lookupCompact(idx, toks) {
    const ck = toks.map(tokenKey).join("");
    if (ck.length < 4) return null;
    const hit = idx.compact.get(ck);
    if (hit) return hit;
    if (hit === null) return null;
    const max = fuzzyMax(ck.length);
    if (max > 0) {
      let best = null, bestD = max + 1, tie = false;
      for (const k of idx.compactKeys) {
        if (Math.abs(k.length - ck.length) > max) continue;
        const allowed = Math.min(max, fuzzyMax(k.length));
        if (allowed <= 0 || digitsOf(ck) !== digitsOf(k)) continue;
        const d = levenshtein(ck, k, allowed);
        if (d > allowed) continue;
        const w = idx.compact.get(k);
        if (!w) continue;
        if (d < bestD) { bestD = d; best = w; tie = false; } else if (d === bestD && w !== best) tie = true;
      }
      if (best && !tie) return best;
    }
    let pk = phonPhrase(toks);
    if (pk.length >= (idx.jaPhon ? 3 : 4) && idx.phon.get(pk)) return idx.phon.get(pk);
    if (idx.jaPhon && pk.length >= 4 && /s$/.test(pk)) { pk = pk.slice(0, -1); if (idx.phon.get(pk)) return idx.phon.get(pk); }   // « chan ks » = Shanks
    if (idx.jaPhon && pk.length >= 3) { const j = idx.jaPhon.get(pk.replace(/e$/, "")); if (j) return j; }
    // noms japonais : un son de différence, si une seule réponse colle (« tran ks » = Trunks, « cri line » = Krilin) ;
    // pas avec un mot de liaison (« du coup » ≠ Roucoups)
    if (idx.jaPhon && pk.length >= 4 && !toks.some((t) => FUNCTION_WORDS.has(t) || STOPWORDS.has(t))) {
      let best = null, n = 0;
      for (const k of idx.phonKeys) {
        if (k.key.length < 4 || Math.abs(k.key.length - pk.length) > 1) continue;
        if (levenshtein(pk, k.key, 1) <= 1) {
          const w = idx.phon.get(k.key);
          if (!w) continue;
          if (best && best !== w) { n = 2; break; }
          best = w; n = 1;
        }
      }
      if (n === 1) return best;
    }
    return null;
  }
  /** Recollage strict (dernier morceau = « dé », « ké »… pour les noms japonais) : son exact uniquement. */
  function lookupCompactJa(idx, toks) {
    const pk = phonPhrase(toks).replace(/e$/, "");
    return pk.length >= 4 ? idx.jaPhon.get(pk) || null : null;
  }

  /**
   * Analyse un texte. Retourne { matched: [{word, said}], unknown: [said] }
   * (les doublons ne sont pas filtrés ici, c'est le jeu qui s'en charge)
   */
  function analyze(idx, text) {
    const raw = baseNormalize(text).split(" ").filter(Boolean);
    const acc = accentTokens(text);
    const accOk = acc.length === raw.length;   // découpages alignés : on peut comparer les accents mot à mot
    const matched = [], unknown = [], unknownAt = [];
    let i = 0;
    while (i < raw.length) {
      let found = null, n = Math.min(idx.maxLen, raw.length - i);
      for (; n >= 1; n--) {
        const toks = raw.slice(i, i + n);
        // expression qui commence ou finit par un mot de liaison (« le soldat de l'hiver », « jessie j ») :
        // acceptée uniquement si elle est écrite telle quelle dans le dictionnaire (pas de tolérance aux fautes)
        const isStop = (t) => STOPWORDS.has(t) || (idx.ignore && idx.ignore.has(t));
        const edgeStop = isStop(toks[0]) || isStop(toks[n - 1]);
        found = edgeStop ? lookupExact(idx, toks) : lookup(idx, toks);
        // une expression approximative ne doit pas avaler un mot qui est déjà une bonne réponse à lui seul
        // (« Rihanna Rosé » ≠ Diana Ross, « Joker The Flash » ≠ Joker 2)
        if (found && n >= 2 && !lookupExact(idx, toks) && lookupExact(idx, [toks[0]])) found = null;
        // un mot de liaison seul (« de », « mais », « car », « ok ») ne valide une réponse que si l'accent
        // fait la différence et a bien été entendu (« dé », « maïs ») ; sinon c'est juste la phrase du joueur
        if (found && n === 1 && FUNCTION_WORDS.has(toks[0]) && !idx.allowAll && !(idx.allow && idx.allow.has(toks[0]))) {
          const forms = idx.stopForms && idx.stopForms.get(toks[0]);
          if (!(forms && accOk && forms.has(acc[i]))) found = null;
        }
        if (found) break;
      }
      // repli : le micro a coupé (ou recollé) un nom ; on recolle 2 à 4 morceaux non reconnus
      if (!found) {
        for (let k = Math.min(4, raw.length - i); k >= 2; k--) {
          const toks = raw.slice(i, i + k);
          // on ne recolle pas par-dessus un mot déjà reconnu tout seul
          if (toks.slice(1).some((t) => !STOPWORDS.has(t) && lookupExact(idx, [t]))) continue;
          if (toks.every((t) => STOPWORDS.has(t) || (idx.ignore && idx.ignore.has(t)))) continue;
          let w;
          if (isStopTok(idx, toks[k - 1])) {
            if (!(idx.jaPhon && /^[a-z]{1,2}e$/.test(toks[k - 1]))) continue;
            w = lookupCompactJa(idx, toks);
          } else w = lookupCompact(idx, toks);
          if (w) { found = w; n = k; break; }
        }
      }
      if (found) {
        matched.push({ word: found, said: raw.slice(i, i + n).join(" "), start: i, end: i + n });
        i += n;
      } else {
        if (!STOPWORDS.has(raw[i]) && !(idx.ignore && idx.ignore.has(raw[i])) && !/^\d+$/.test(raw[i])) { unknown.push(raw[i]); unknownAt.push(i); }
        i++;
      }
    }
    return { matched, unknown, unknownAt, tokens: raw };
  }
  function isStopTok(idx, t) { return STOPWORDS.has(t) || (idx.ignore && idx.ignore.has(t)); }

  window.QALPGMatcher = { buildIndex, analyze, normalize: baseNormalize, phraseKey, phonetic };
})();
