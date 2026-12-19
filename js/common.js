/*
 * Utilitaires partagés : micro (Web Speech API), sons, réseau (PeerJS), petites aides.
 */
(function () {
  const PEER_PREFIX = "qalpg-v1-";
  const APP_VERSION = "52"; // à augmenter à chaque mise en ligne (affiché en haut à droite)
  const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  /* ---------------- Aides ---------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  function makeCode(len = 5) {
    let s = "";
    for (let i = 0; i < len; i++) s += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    return s;
  }

  /** Re-render d'un conteneur en conservant le champ texte qui a le focus. */
  function renderInto(el, html) {
    const a = document.activeElement;
    let keep = null;
    if (a && a.id && el.contains(a) && (a.tagName === "INPUT" || a.tagName === "TEXTAREA")) {
      keep = { id: a.id, value: a.value, s: a.selectionStart, e: a.selectionEnd };
    }
    el.innerHTML = html;
    if (keep) {
      const n = document.getElementById(keep.id);
      if (n) {
        n.value = keep.value; n.focus();
        try { n.setSelectionRange(keep.s, keep.e); } catch (_) {}
      }
    }
  }

  /* ---------------- Sons (WebAudio, aucun fichier) ---------------- */
  let actx = null;
  function beep(freq = 660, dur = 0.12, type = "sine", vol = 0.2, delay = 0) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime + delay;
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(actx.destination);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (_) {}
  }
  function ctx() { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); return actx; }
  let noiseBuf = null;
  function noise() {
    const c = ctx();
    if (!noiseBuf) {
      noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const n = c.createBufferSource(); n.buffer = noiseBuf; return n;
  }
  // coup de bruit filtré (caisse claire, cymbale) envoyé sur « out »
  function hit(out, t, { vol = 0.2, dur = 0.08, type = "bandpass", freq = 1800, q = 0.8 } = {}) {
    const c = ctx(), n = noise(), f = c.createBiquadFilter(), g = c.createGain();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    n.connect(f).connect(g).connect(out);
    n.start(t, Math.random() * 0.5); n.stop(t + dur + 0.02);
  }
  // son grave qui « tombe » (grosse caisse, battement de cœur)
  function thump(out, t, { freq = 90, vol = 0.5, dur = 0.25 } = {}) {
    const c = ctx(), o = c.createOscillator(), g = c.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 0.45, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
  }
  let rollBus = null;
  function stopRoll() {
    if (!rollBus) return;
    try { rollBus.gain.cancelScheduledValues(0); rollBus.gain.setValueAtTime(0, ctx().currentTime); rollBus.disconnect(); } catch (_) {}
    rollBus = null;
  }

  const Sound = {
    muted: localStorage.getItem("qalpg-muted") === "1",
    ambiance: localStorage.getItem("qalpg-ambiance") !== "0",
    stopRoll,
    /** Roulement de tambour qui monte pendant « secs » secondes (décompte 3-2-1). */
    drumroll(secs = 3) {
      if (this.muted || !this.ambiance) { [0, 1, 2].slice(0, secs).forEach((i) => beep(520, 0.15, "square", 0.12, i)); return; }
      try {
        stopRoll();
        const c = ctx(); rollBus = c.createGain(); rollBus.connect(c.destination);
        const t0 = c.currentTime + 0.02;
        for (let t = 0; t < secs - 0.05; t += 0.045) {
          const k = t / secs;
          hit(rollBus, t0 + t, { vol: 0.04 + 0.22 * k * k, dur: 0.07, freq: 1500 + 600 * k });
        }
        for (let i = 0; i < secs; i++) thump(rollBus, t0 + i, { freq: 120 + i * 20, vol: 0.45 });  // un coup grave par chiffre
      } catch (_) {}
    },
    /** Battement de tension pour les 10 dernières secondes (r = secondes restantes). */
    tension(r) {
      if (this.muted || r <= 0 || r > 10) return;
      if (!this.ambiance) { if (r <= 5) beep(520, 0.15, "square", 0.12); return; }
      try {
        const c = ctx(), t = c.currentTime + 0.01, out = c.destination;
        const base = 70 + (10 - r) * 6;                       // le cœur monte dans les graves
        thump(out, t, { freq: base, vol: 0.55, dur: 0.22 });
        thump(out, t + 0.22, { freq: base * 0.9, vol: 0.4, dur: 0.2 });
        if (r <= 5) { thump(out, t + 0.5, { freq: base, vol: 0.5, dur: 0.18 }); thump(out, t + 0.68, { freq: base * 0.9, vol: 0.35, dur: 0.16 }); }
        // note aiguue qui monte d'un demi-ton à chaque seconde
        beep(440 * Math.pow(2, (10 - r) / 12), r <= 3 ? 0.12 : 0.08, "triangle", r <= 3 ? 0.1 : 0.06);
        if (r <= 3) beep(440 * Math.pow(2, (10 - r) / 12), 0.08, "triangle", 0.08, 0.5);
      } catch (_) {}
    },
    setAmbiance(on) { this.ambiance = !!on; localStorage.setItem("qalpg-ambiance", on ? "1" : "0"); },
    play(name) {
      if (this.muted) return;
      switch (name) {
        case "tick": beep(520, 0.15, "square", 0.12); break;
        case "go":
          stopRoll();
          beep(880, 0.35, "square", 0.15);
          if (this.ambiance) try { const c = ctx(), t = c.currentTime + 0.01; hit(c.destination, t, { vol: 0.35, dur: 1.2, type: "highpass", freq: 5000, q: 0.5 }); thump(c.destination, t, { freq: 110, vol: 0.6, dur: 0.35 }); } catch (_) {}
          break;
        case "goal": [784, 1047].forEach((f, i) => beep(f, 0.22, "square", 0.13, i * 0.12)); break;
        case "record":
          [523, 659, 784, 1047, 1319].forEach((f, i) => beep(f, 0.14, "square", 0.11, i * 0.08));
          [523, 659, 784, 1047].forEach((f) => beep(f, 0.7, "sawtooth", 0.05, 0.45));
          if (this.ambiance) try { const c = ctx(); hit(c.destination, c.currentTime + 0.45, { vol: 0.3, dur: 1, type: "highpass", freq: 5000, q: 0.5 }); } catch (_) {}
          break;
        case "word": beep(990, 0.08, "sine", 0.18); beep(1320, 0.1, "sine", 0.15, 0.07); break;
        case "dupe": beep(300, 0.1, "triangle", 0.15); break;
        case "bid": beep(700, 0.08, "triangle", 0.18); break;
        case "pass": beep(250, 0.18, "sawtooth", 0.08); break;
        case "end": stopRoll(); beep(440, 0.2, "square", 0.12); beep(330, 0.4, "square", 0.12, 0.2); break;
        case "win": [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.18, "square", 0.12, i * 0.12)); break;
        case "lose": [400, 350, 300, 220].forEach((f, i) => beep(f, 0.25, "sawtooth", 0.08, i * 0.18)); break;
        case "join": beep(600, 0.08); beep(900, 0.1, "sine", 0.2, 0.08); break;
        case "joker": [660, 880, 1100, 1320].forEach((f, i) => beep(f, 0.12, "triangle", 0.14, i * 0.07)); break;
      }
    },
    toggle() { this.muted = !this.muted; localStorage.setItem("qalpg-muted", this.muted ? "1" : "0"); return this.muted; }
  };

  /* ---------------- Annonces à la voix ---------------- */
  const UNITS = { zero: 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10,
    onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16 };
  const TENS = { vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60 };
  // homophones fréquents quand on dit juste un nombre (« sept » écrit « cette »)
  const ALONE = { cette: 7, set: 7, sete: 7, cet: 7, dis: 10, dit: 10, sis: 6, sank: 5, huite: 8, nef: 9 };
  /**
   * Comprend une annonce dite au micro : { bid: n } | { pass: true } | { low: n } (trop bas) | null.
   * « 7 », « sept », « j'en cite douze », « vingt-trois », « quatre-vingt-dix », « plus un », « stop », « je passe ».
   */
  function parseBid(text, current) {
    const t = String(text || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/['’\-.,!?;:]+/g, " ").replace(/\s+/g, " ").trim();
    if (!t) return null;
    if (/\b(stop|stoppe|je passe|passe|je m arrete|j arrete|arrete|je me couche|couche|je lache|j abandonne|abandon|non merci|pas plus|c est tout)\b/.test(t)) return { pass: true };
    const toks = t.split(" ");
    if (toks.length === 1 && ALONE[toks[0]] != null) return check(ALONE[toks[0]], current);
    const m = t.match(/(?:^|\s)(?:plus|\+)\s*(\d+|un|une|deux|trois|quatre|cinq)\b/) || t.match(/^\+(\d+)$/);
    if (m) return check(current + (/\d/.test(m[1]) ? +m[1] : UNITS[m[1]]), current);
    // nombres écrits en chiffres ou en lettres : on garde le dernier dit
    let found = null, cur = null;
    const flush = () => { if (cur != null) found = cur; cur = null; };
    for (let i = 0; i < toks.length; i++) {
      const w = toks[i];
      if (/^\d+$/.test(w)) { flush(); found = +w; continue; }
      if (w === "et" && cur != null && i + 1 < toks.length && (UNITS[toks[i + 1]] === 1 || toks[i + 1] === "onze")) continue;
      if (w === "cent" || w === "cents") { cur = (cur || 1) * 100; continue; }
      if (TENS[w] != null) {
        if (w.startsWith("vingt") && cur != null && cur % 100 === 4) cur += 76;          // quatre-vingt
        else cur = (cur || 0) + TENS[w];
        continue;
      }
      if (UNITS[w] != null) {
        if ((w === "un" || w === "une") && cur == null && toks.length > 3) { flush(); continue; } // « un » article
        if (cur != null && cur % 10 === 0 && cur % 100 !== 0 || cur != null && cur % 100 === 0 && cur > 0) cur += UNITS[w];
        else { flush(); cur = UNITS[w]; }
        continue;
      }
      flush();
    }
    flush();
    return found == null ? null : check(found, current);
  }
  function check(n, current) {
    if (!isFinite(n) || n <= 0 || n > 999) return null;
    return n > current ? { bid: n } : { low: n };
  }

  /* ---------------- Micro ---------------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  /**
   * Écoute continue avec redémarrage automatique (Chrome coupe après quelques secondes de silence).
   * onFinal(texte, alternatives[]) ; onInterim(texte) ; onState(etat, detail)
   */
  class Listener {
    constructor({ lang = "fr-FR", onFinal, onInterim, onState } = {}) {
      this.lang = lang;
      this.onFinal = onFinal || (() => {});
      this.onInterim = onInterim || (() => {});
      this.onState = onState || (() => {});
      this.active = false;
      this.rec = null;
      this._pending = "";     // phrase en cours, pas encore validée par la reconnaissance
      this._finishCb = null;
      this._finishTimer = null;
    }
    static supported() { return !!SR; }
    start() {
      if (!SR) { this.onState("unsupported"); return false; }
      if (this.active) return true;
      this.active = true;
      this._ok = false;       // la reconnaissance a-t-elle déjà démarré au moins une fois depuis ce start() ?
      this._spawn();
      return true;
    }
    _spawn() {
      const rec = new SR();
      rec.lang = this.lang;
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 3;
      rec.onstart = () => { this._ok = true; this.onState("listening"); };
      rec.onresult = (ev) => {
        let interim = "";
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const r = ev.results[i];
          if (r.isFinal) {
            const alts = [];
            for (let k = 1; k < r.length; k++) alts.push(r[k].transcript);
            this.onFinal(r[0].transcript, alts);
          } else {
            interim += r[0].transcript + " ";
          }
        }
        this._pending = interim.trim();
        this.onInterim(this._pending);
      };
      rec.onerror = (e) => {
        if (this.rec !== rec) return;
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          this.active = false;
          // iPhone : Safari refuse de RELANCER la reconnaissance sans nouveau toucher de l'écran.
          // Si elle a déjà marché, ce n'est pas un vrai refus : il suffit de toucher « Relancer le micro ».
          this.onState(this._ok ? "paused" : "denied", e.error);
        } else if (e.error !== "no-speech" && e.error !== "aborted") {
          this.onState("error", e.error);
        }
      };
      rec.onend = () => {
        if (this.rec !== rec) return; // ancienne instance arrêtée volontairement
        this.rec = null;
        if (this.active) {
          setTimeout(() => { if (this.active && !this.rec) this._spawn(); }, 120);
        } else if (this._finishCb) {
          this._finishDone();
        } else {
          this.onState("stopped");
        }
      };
      this.rec = rec;
      try { rec.start(); } catch (e) { this.onState("error", e.message); }
    }
    /**
     * Fin du temps : on arrête d'écouter SANS jeter la phrase en cours.
     * La reconnaissance renvoie le résultat final de ce qui a déjà été dit, puis on appelle `cb`.
     * Si rien n'arrive avant `maxMs`, la dernière phrase entendue (provisoire) est validée telle quelle.
     */
    finish(cb, maxMs = 4000) {
      this.active = false;
      this._finishCb = cb || (() => {});
      clearTimeout(this._finishTimer);
      const r = this.rec;
      if (!r) { this._finishDone(); return; }
      this._finishTimer = setTimeout(() => this._finishDone(), maxMs);
      try { r.stop(); } catch (_) { this._finishDone(); }
    }
    _finishDone() {
      const cb = this._finishCb;
      if (!cb) return;
      this._finishCb = null;
      clearTimeout(this._finishTimer);
      this.rec = null;
      const p = this._pending;
      this._pending = "";
      if (p) this.onFinal(p, []);
      this.onInterim("");
      this.onState("stopped");
      cb();
    }
    stop() {
      this._finishCb = null;
      clearTimeout(this._finishTimer);
      this._pending = "";
      this.active = false;
      const r = this.rec;
      this.rec = null;
      if (r) { try { r.stop(); } catch (_) {} }
      this.onState("stopped");
    }
  }

  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  // jeu ouvert depuis une icône « Sur l'écran d'accueil » : iOS n'y autorise pas la reconnaissance vocale
  const isStandalone = !!(navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches));
  const iosVersion = (navigator.userAgent.match(/OS (\d+)[._](\d+)/) || []).slice(1).join(".");

  /** Explication lisible quand la reconnaissance vocale est refusée. */
  function micHelp(detail) {
    if (isIOS) {
      if (!/Safari/.test(navigator.userAgent) || /CriOS|FxiOS|EdgiOS/.test(navigator.userAgent))
        return "Sur iPhone, ouvre le jeu dans Safari (Chrome/Firefox sur iPhone ne gèrent pas la reconnaissance vocale). Sinon, touche « Parler dans le micro de l'écran principal ».";
      if (isStandalone)
        return "Le jeu est ouvert depuis une icône de l'écran d'accueil : iOS y bloque la reconnaissance vocale. Ouvre le lien directement dans Safari. Sinon, touche « Parler dans le micro de l'écran principal ».";
      if (detail === "service-not-allowed")
        return "Sur iPhone : Réglages › Général › Clavier › active « Dictée », Réglages › Siri › « Parler à Siri » ou « Appuyer sur le bouton latéral » activé, et Temps d'écran › Restrictions › Siri et Dictée autorisés. Redémarre l'iPhone puis réessaie. En attendant, touche « Parler dans le micro de l'écran principal ».";
      return "Sur iPhone : touche « aA » dans la barre d'adresse › Réglages du site web › Microphone › Autoriser. Vérifie aussi Réglages › Général › Clavier › Dictée activée.";
    }
    return "Autorise le micro : clique sur l'icône 🔒 / 🎤 dans la barre d'adresse, puis réessaie.";
  }

  /** Navigateur intégré à une appli (Snapchat, Instagram, Facebook, appli Google...) : pas de reconnaissance vocale. */
  function inAppBrowser() {
    return /FBAN|FBAV|Instagram|Snapchat|Line\/|GSA\/|TikTok|musical_ly|Twitter|LinkedInApp|wv\)/.test(navigator.userAgent);
  }

  /**
   * Diagnostic complet du micro, à appeler DIRECTEMENT dans un clic (obligatoire sur iPhone).
   * Écrit le résultat dans l'élément `out`.
   */
  function micDiagnostic(out, seconds = 7) {
    const ua = navigator.userAgent;
    const browser = /CriOS/.test(ua) ? "Chrome iOS" : /FxiOS/.test(ua) ? "Firefox iOS" : /EdgiOS|Edg\//.test(ua) ? "Edge"
      : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : /Firefox\//.test(ua) ? "Firefox" : "navigateur inconnu";
    const info = `[v${APP_VERSION} · ${browser}${isIOS ? " · iPhone/iPad" + (iosVersion ? " iOS " + iosVersion : "") : ""}${isStandalone ? " · icône écran d'accueil" : ""}${inAppBrowser() ? " · navigateur d'appli" : ""}]`;
    const show = (html) => { out.innerHTML = html + `<br><span class="muted small">${info}</span>`; };
    if (inAppBrowser()) {
      show("❌ Le jeu est ouvert dans le navigateur d'une appli (Snapchat, Instagram…). Ouvre le lien dans <b>Safari</b> (iPhone) ou <b>Chrome</b> (Android) : menu ⋯ › « Ouvrir dans le navigateur ».");
      return;
    }
    if (isIOS && isStandalone) {
      show("❌ Le jeu est ouvert depuis une <b>icône de l'écran d'accueil</b> : iOS y bloque la reconnaissance vocale. Ouvre le lien directement dans <b>Safari</b>.");
      return;
    }
    if (!SR) {
      show("❌ Ce navigateur ne gère pas la reconnaissance vocale. " + (isIOS ? "Sur iPhone, utilise <b>Safari</b>." : "Utilise <b>Chrome</b> ou <b>Edge</b>."));
      return;
    }
    show("🎤 Parle maintenant…");
    let heard = false;
    const l = new Listener({
      onFinal: (t) => { heard = true; show("✅ Ça marche ! Entendu : « " + esc(t) + " »"); },
      onInterim: (t) => { if (t) show("💬 " + esc(t)); },
      onState: async (st, d) => {
        if (st === "denied") {
          // la reconnaissance est refusée : le micro lui-même est-il accessible ?
          let micOk = false;
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach(t => t.stop()); micOk = true;
          } catch (_) {}
          if (micOk) show(`🚫 Le micro fonctionne, mais la <b>reconnaissance vocale</b> est refusée (code : ${esc(d)}).<br>` +
            (isIOS ? "➡️ Sur iPhone, vérifie dans l'ordre : 1) <b>Réglages › Général › Clavier › Dictée</b> activée ; 2) <b>Réglages › Siri</b> : « Parler à Siri » ou « Appuyer sur le bouton latéral » activé, langue en français ; 3) <b>Temps d'écran › Contenu et confidentialité › Apps autorisées › Siri et Dictée</b> autorisés ; 4) redémarre l'iPhone et recharge la page.<br>➡️ Si ça bloque toujours : pendant la partie, touche <b>« 🖥️ Parler dans le micro de l'écran principal »</b>."
                   : "➡️ Vérifie que la reconnaissance vocale n'est pas bloquée par le navigateur ou une extension."));
          else show(`🚫 Le <b>micro est bloqué</b> pour ce site (code : ${esc(d)}).<br>` +
            (isIOS ? "➡️ Safari : touche <b>aA</b> (barre d'adresse) › <b>Réglages du site web › Microphone › Autoriser</b>. Et <b>Réglages › Safari › Microphone</b> sur « Demander » ou « Autoriser ». Puis recharge la page."
                   : "➡️ Clique sur l'icône 🔒 / 🎤 de la barre d'adresse et autorise le micro, puis recharge la page."));
            } else if (st === "paused") {
          show("⏸️ Le micro a marché puis s'est mis en pause (iPhone). Touche à nouveau le bouton pour relancer.");
        } else if (st === "error") {
          show(`⚠️ Erreur de reconnaissance vocale (code : ${esc(d)}).` + (d === "network" ? " Vérifie la connexion internet." : d === "audio-capture" ? " Aucun micro détecté." : d === "language-not-supported" ? " Le français n'est pas disponible pour la dictée sur cet appareil." : ""));
        }
      },
    });
    l.start(); // démarrage synchrone dans le clic
    setTimeout(() => { l.stop(); if (!heard && /Parle maintenant/.test(out.textContent)) show("🤔 Rien entendu. Réessaie en parlant plus fort, plus près du micro."); }, seconds * 1000);
  }

  /** Demande l'autorisation micro (à appeler sur un clic). */
  async function askMicPermission() {
    try {
      if (!navigator.mediaDevices?.getUserMedia) return true;
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(t => t.stop());
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------------- Réseau (PeerJS) ---------------- */
  const Net = {
    available() { return typeof window.Peer === "function"; },
    peerId(code) { return PEER_PREFIX + code.toUpperCase(); },
  };

  /* ---------------- Garde l'écran allumé (téléphones) ---------------- */
  let wakeLock = null;
  async function keepAwake() {
    try {
      if ("wakeLock" in navigator && !wakeLock) {
        wakeLock = await navigator.wakeLock.request("screen");
        wakeLock.addEventListener("release", () => { wakeLock = null; });
      }
    } catch (_) {}
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && window.__qalpgWantAwake) keepAwake();
  });

  // petit badge de version en haut à droite, pour vérifier qu'on a bien la dernière version
  document.addEventListener("DOMContentLoaded", () => {
    const bar = document.querySelector(".topbar-right");
    if (bar) { const b = document.createElement("span"); b.className = "muted small"; b.textContent = "v" + APP_VERSION; bar.prepend(b); }
  });

  window.QALPG = { $, esc, uid, makeCode, renderInto, Sound, parseBid, Listener, askMicPermission, micHelp, micDiagnostic, isIOS, Net, keepAwake, PEER_PREFIX, APP_VERSION };
})();
