// Rendu des scènes : node render.js [stills|all] [scene-id...]
// Pilote Edge headless (CDP) image par image, puis assemble avec ffmpeg.
const { spawn, spawnSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const PORT = 9339;
const FPS = 30;
const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(__dirname, "scenes.html").replace(/\\/g, "/");
const FRAMES = path.join(process.env.FRAMES_DIR || os.tmpdir(), "qalpg-frames");
const mode = process.argv[2] || "all";
const only = process.argv.slice(3);
const variants = (process.env.VARIANTS || "normal").split(",");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const mk = (d) => fs.mkdirSync(d, { recursive: true });

async function main() {
  const ud = path.join(os.tmpdir(), "qalpg-edge-profile");
  const edge = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${ud}`,
    "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=1920,1080", "--no-first-run", "about:blank"], { stdio: "ignore" });
  let list;
  for (let i = 0; i < 50; i++) {
    try { list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); if (list.find((x) => x.type === "page")) break; } catch (e) {}
    await sleep(200);
  }
  const page = list.find((x) => x.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  let id = 0; const pend = new Map(); const waiters = [];
  ws.addEventListener("message", (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
    else if (d.method) waiters.filter((w) => w.m === d.method).forEach((w) => { w.r(d); waiters.splice(waiters.indexOf(w), 1); });
  });
  const send = (method, params = {}) => new Promise((r, j) => { const i = ++id; pend.set(i, (d) => d.error ? j(new Error(method + ": " + d.error.message)) : r(d.result)); ws.send(JSON.stringify({ id: i, method, params })); });
  const once = (m) => new Promise((r) => waiters.push({ m, r }));
  const evalJS = async (expr) => (await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true })).result.value;

  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
  await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });

  const load = async (scene, variant) => {
    const q = variant === "fond-vert" ? "&green=1&nocap=1" : variant === "sans-texte" ? "&nocap=1" : "";
    const l = once("Page.loadEventFired");
    await send("Page.navigate", { url: `file:///${SRC}?scene=${scene}${q}` });
    await l;
    return JSON.parse(await evalJS(`document.fonts.ready.then(()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>0)))).then(()=>JSON.stringify(META))`));
  };
  const shot = async (file) => { const r = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(file, Buffer.from(r.data, "base64")); };

  const meta = await load("00-intro", "normal");
  const scenes = meta.scenes.filter((s) => !only.length || only.includes(s.id));
  for (const variant of variants) {
    const suf = variant === "normal" ? "" : "_" + variant;
    const outPng = path.join(ROOT, "images" + (variant === "normal" ? "" : "-" + variant));
    const outMp4 = path.join(ROOT, "videos" + (variant === "normal" ? "" : "-" + variant));
    const outGif = path.join(ROOT, "gifs");
    [outPng, outMp4, outGif].forEach(mk);
    for (const s of scenes) {
      await load(s.id, variant);
      await evalJS(`render(${s.still})`);
      await shot(path.join(outPng, s.id + suf + ".png"));
      console.log("still", s.id, variant);
      if (mode !== "all") continue;
      const dir = path.join(FRAMES, s.id + suf); fs.rmSync(dir, { recursive: true, force: true }); mk(dir);
      const n = Math.round(s.dur * FPS);
      for (let f = 0; f < n; f++) {
        await evalJS(`render(${f / FPS})`);
        await shot(path.join(dir, "f" + String(f).padStart(5, "0") + ".png"));
      }
      const inp = ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(dir, "f%05d.png")];
      spawnSync("ffmpeg", [...inp, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", "-preset", "slow", path.join(outMp4, s.id + suf + ".mp4")], { stdio: "inherit" });
      if (variant === "normal") {
        spawnSync("ffmpeg", [...inp, "-vf", "fps=15,scale=960:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=200[p];[b][p]paletteuse=dither=sierra2_4a", "-loop", "0", path.join(outGif, s.id + ".gif")], { stdio: "inherit" });
      }
      console.log("video", s.id, variant, n + " images");
    }
    if (mode === "all" && !only.length) {
      const lst = path.join(FRAMES, "concat" + suf + ".txt");
      fs.writeFileSync(lst, scenes.map((s) => `file '${path.join(outMp4, s.id + suf + ".mp4").replace(/\\/g, "/")}'`).join("\n"));
      spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", path.join(outMp4, "00-TOUT-ENCHAINE" + suf + ".mp4")], { stdio: "inherit" });
    }
  }
  ws.close(); edge.kill();
  await sleep(300);
  process.exit(0);
}
main().catch((e) => { console.error(e); process.exit(1); });
