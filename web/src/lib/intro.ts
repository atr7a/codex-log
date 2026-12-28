// The welcome screen: a small galaxy with model marks, planets and meteors.
// Loaded only when shown. Every gradient is painted once, so a frame is just drawImage calls.
import { base, loadManifest, loadModel } from "./archive";
import { h, icon, models, store } from "./ui";


export const INTRO_SEEN = "oa-intro-seen";
const MODE = "oa-intro-mode";
const IDS = ["chatgpt", "claude", "gemini", "deepseek", "grok", "qwen", "llama", "mistral", "perplexity", "kimi"];
const TINT: Record<string, string> = { chatgpt: "#19c59f", grok: "#dfe3ea", qwen: "#7c5cff", kimi: "#ffffff" };
const TAU = Math.PI * 2;
const R = (a: number, b: number) => a + Math.random() * (b - a);

interface Body { x: number; y: number; vx: number; vy: number; r: number }
interface Mark extends Body { id: string; name: string; color: string; src: string; spin: number; flash: number; sprite?: HTMLCanvasElement }
interface Rock extends Body { a: number; w: number; sprite: HTMLCanvasElement }

function sheet(w: number, height = w) { const c = document.createElement("canvas"); c.width = w; c.height = height; return [c, c.getContext("2d")!] as const; }
function halo(g: CanvasRenderingContext2D, x: number, y: number, r: number, inner: string, outer = "rgba(0,0,0,0)") {
  const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, inner); k.addColorStop(1, outer);
  g.fillStyle = k; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
}
const disc = (r: number, inner: string, outer?: string) => { const [c, g] = sheet(r * 2); halo(g, r, r, r, inner, outer); return c; };

function galaxy(size: number) {
  const [c, g] = sheet(size), m = size / 2;
  halo(g, m, m, m * .55, "rgba(150,110,255,.42)");
  g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 7000; i++) {
    const d = Math.pow(Math.random(), .75), a = (i % 4) * TAU / 4 + d * 5.2 + R(-.45, .45) * (1.1 - d), r = d * m * .96;
    const hue = d < .25 ? 38 : Math.random() < .5 ? 215 : 275, x = m + Math.cos(a) * r, y = m + Math.sin(a) * r;
    g.fillStyle = `hsla(${hue},90%,${R(62, 88)}%,${R(.3, 1) * (1.1 - d)})`;
    const s = Math.random() < .015 ? R(1.6, 2.6) : R(.4, 1.3);
    g.fillRect(x, y, s, s);
    if (i % 90 === 0) halo(g, x, y, R(20, 60), `hsla(${hue},90%,60%,.12)`);
  }
  return c;
}
function sunRays() {
  const [c, g] = sheet(700), m = 350;
  const k = g.createRadialGradient(m, m, 0, m, m, m);
  k.addColorStop(0, "rgba(255,214,140,.22)"); k.addColorStop(1, "rgba(255,214,140,0)");
  g.fillStyle = k;
  for (let i = 0; i < 14; i++) { const a = i * TAU / 14, len = m * (i % 2 ? .75 : 1); g.beginPath(); g.moveTo(m, m); g.arc(m, m, len, a - .045, a + .045); g.fill(); }
  return c;
}
/** A shadow cone pointing to +x; rotated away from the sun when drawn. */
function shadowCone() {
  const [c, g] = sheet(200, 120);
  const k = g.createLinearGradient(0, 0, 200, 0); k.addColorStop(0, "rgba(0,0,8,.55)"); k.addColorStop(1, "rgba(0,0,8,0)");
  g.fillStyle = k; g.beginPath(); g.moveTo(0, 30); g.lineTo(200, 0); g.lineTo(200, 120); g.lineTo(0, 90); g.fill();
  return c;
}
/** A sphere lit from +x. */
function globe(r: number, lit: string, dim: string, ring: boolean) {
  const [c, g] = sheet(r * 8), m = r * 4;
  const k = g.createRadialGradient(m + r * 1.2, m, 1, m, m, r * 2.5);
  k.addColorStop(0, "#fff"); k.addColorStop(.2, lit); k.addColorStop(.7, dim); k.addColorStop(1, "#080913");
  g.fillStyle = k; g.beginPath(); g.arc(m, m, r * 2, 0, TAU); g.fill();
  if (ring) { g.strokeStyle = lit + "aa"; g.lineWidth = 3; g.beginPath(); g.ellipse(m, m, r * 3.7, r, 1.2, -.35, Math.PI + .35); g.stroke(); }
  return c;
}
function earthGlobe(r: number) {
  const [c, g] = sheet(r * 8), m = r * 4;
  g.save();
  g.beginPath(); g.arc(m, m, r * 2, 0, TAU); g.clip();
  const ocean = g.createRadialGradient(m - r * .7, m - r * .8, 1, m, m, r * 2.4);
  ocean.addColorStop(0, "#9cecff"); ocean.addColorStop(.35, "#168bd0"); ocean.addColorStop(.78, "#07518e"); ocean.addColorStop(1, "#06142d");
  g.fillStyle = ocean; g.fillRect(0, 0, r * 8, r * 8);
  g.fillStyle = "#62c66b"; g.strokeStyle = "#b3ef9a"; g.lineWidth = Math.max(1, r * .12);
  g.beginPath();
  g.moveTo(m-r*1.55,m-r*.85); g.lineTo(m-r*.95,m-r*1.45); g.lineTo(m-r*.25,m-r*1.25); g.lineTo(m-r*.05,m-r*.75); g.lineTo(m-r*.55,m-r*.35); g.lineTo(m-r*.35,m+.05*r); g.lineTo(m-r*.85,m-r*.05); g.closePath(); g.fill(); g.stroke();
  g.beginPath();
  g.moveTo(m+r*.2,m-r*.35); g.lineTo(m+r*.85,m-r*.55); g.lineTo(m+r*1.45,m-r*.2); g.lineTo(m+r*1.15,m+r*.45); g.lineTo(m+r*.65,m+r*.35); g.lineTo(m+r*.4,m+r*1.2); g.lineTo(m-r*.05,m+r*.75); g.lineTo(m+r*.05,m+r*.2); g.closePath(); g.fill(); g.stroke();
  g.restore();
  const shade = g.createRadialGradient(m-r*.65,m-r*.8,1,m,m,r*2.3);
  shade.addColorStop(0,"rgba(255,255,255,.25)"); shade.addColorStop(.55,"rgba(0,0,0,0)"); shade.addColorStop(1,"rgba(0,0,12,.72)");
  g.fillStyle=shade; g.beginPath(); g.arc(m,m,r*2,0,TAU); g.fill();
  return c;
}
function rockSprite() {
  const [c, g] = sheet(48);
  const k = g.createLinearGradient(44, 24, 4, 24); k.addColorStop(0, "#d8c4ad"); k.addColorStop(1, "#2a2230");
  g.fillStyle = k; g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r = 20 * R(.65, 1.15); g.lineTo(24 + Math.cos(a) * r, 24 + Math.sin(a) * r); }
  g.fill();
  return c;
}
/** The mark itself, with depth and glow, painted once. */
function markSprite(img: HTMLImageElement, color: string) {
  const [c, g] = sheet(192), [dark, d] = sheet(100);
  d.drawImage(img, 0, 0, 100, 100); d.globalCompositeOperation = "source-in"; d.fillStyle = "#0a0b1a"; d.fillRect(0, 0, 100, 100);
  halo(g, 96, 96, 92, color + "55", color + "00");
  for (let k = 8; k > 0; k--) g.drawImage(dark, 46 + k * .8, 46 + k);
  g.drawImage(img, 46, 46, 100, 100);
  return c;
}
function iconURL(svg: string, color: string) {
  const sized = svg.replace(/currentColor/g, color).replace(/<svg([^>]*)>/, (_m, attrs: string) => `<svg${attrs.replace(/\s(width|height)="[^"]*"/g, "")} width="200" height="200">`);
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(sized);
}

export function openIntro() {
  if (document.querySelector(".intro")) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cv = h("canvas", { "aria-label": "A galaxy of real conversations with AI" });
  const x = cv.getContext("2d")!;
  const chat = h("div", { class: "intro-chat", hidden: true });
  let mode = store.get<string>(MODE, "float") === "float" ? "float" : "gravity-orbit";

  const close = () => {
    store.set(INTRO_SEEN, 1);
    cancelAnimationFrame(frame);
    removeEventListener("resize", size);
    removeEventListener("keydown", key);
    document.documentElement.classList.remove("intro-open");
    root.remove();
  };
  const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
  const physics = h("button", { type: "button", class: "intro-physics", "aria-pressed": String(mode !== "float"), onclick: () => { mode = mode === "float" ? "gravity-orbit" : "float"; store.set(MODE, mode); sync(); } }, "Gravity + Orbit · OFF");
  const sync = () => { physics.setAttribute("aria-pressed", String(mode !== "float")); physics.textContent = mode === "float" ? "Gravity + Orbit · OFF" : "Gravity + Orbit · ON"; };
  sync();
  const enter = h("button", { type: "button", class: "intro-enter", onclick: close }, "Enter the archive");
  const root = h("div", { class: "intro", lang: "en", dir: "ltr", role: "dialog", "aria-modal": "true", "aria-label": "Codex log" }, cv,
    h("header", {}, h("h2", { dir: "ltr" }, "Codex ", h("span", {}, "log")), h("p", {}, "Hello, we are humans.")),
    chat,
    h("footer", {},
      h("div", { class: "intro-row" }, physics),
      enter,
      h("small", {}, "Drag a model · tap anywhere to launch a meteor")));
  document.body.append(root);
  document.documentElement.classList.add("intro-open");
  document.documentElement.classList.remove("intro-pending");

  /* ---------- Scene ---------- */
  let W = 0, H = 0, sharp = Math.min(devicePixelRatio || 1, 1.75), rich = true, frame = 0;
  let sun = { x: 0, y: 0, r: 20 }, back: HTMLCanvasElement;
  const rays = sunRays(), cone = shadowCone();
  const corona = disc(200, "rgba(255,190,90,.34)"), core = disc(64, "#fffbe8", "#ffae45"), rim = disc(64, "rgba(255,200,110,.9)", "rgba(255,120,40,0)");
  const glint = disc(32, "rgba(255,224,170,.55)"), head = disc(16, "rgba(255,245,220,1)", "rgba(255,130,50,0)");
  function size() {
    const oldW = W, oldH = H;
    W = root.clientWidth; H = root.clientHeight;
    cv.width = Math.round(W * sharp); cv.height = Math.round(H * sharp); x.setTransform(sharp, 0, 0, sharp, 0, 0);
    sun = { x: W * .5, y: H * .43, r: Math.min(W, H) * .055 };
    // A phone's collapsing address bar only changes the height; the sky does not need repainting for that.
    if (!back || Math.abs(W - oldW) > 1 || Math.abs(H - oldH) > 160) back = galaxy(Math.min(1400, Math.ceil(Math.max(W, H) * 1.35)));
  }
  size(); addEventListener("resize", size); addEventListener("keydown", key);

  const radius = Math.max(17, Math.min(26, Math.min(W, H) * .056));
  const marks: Mark[] = IDS.map((id, i) => {
    const m = models[id], a = i / IDS.length * TAU, color = TINT[id] ?? m.color;
    const mark: Mark = { id, name: m.name, color, src: iconURL(m.logo, TINT[id] ?? "#ffffff"), r: radius, x: sun.x + Math.cos(a) * W * .34, y: sun.y + Math.sin(a) * H * .2, vx: -Math.sin(a) * .7, vy: Math.cos(a) * .7, spin: 0, flash: 0 };
    const img = new Image(); img.onload = () => { mark.sprite = markSprite(img, color.length === 7 ? color : "#8b7cff"); if (calm) draw(); }; img.src = mark.src;
    return mark;
  });
  const KINDS = [["#ffb27a", "#8a3d22"], ["#7fd8ff", "#1d4f8c"], ["#c9a6ff", "#4b2a8a"], ["#9ff0c4", "#1f6b55"], ["#ffd98a", "#8a6320"]];
  const PLANET_NAMES = ["Mercury", "Venus", "Earth", "Mars", "Saturn"];
  const planets = KINDS.map(([lit, dim], i) => {
    const r = Math.round(R(7, 13));
    return {
      name: PLANET_NAMES[i], lit, dim, r,
      sprite: i === 2 ? earthGlobe(r) : globe(r, lit, dim, i === 4),
      orbit: sun.r * 2.1 + i * Math.min(W, H) * .085,
      a: R(0, TAU),
      w: (Math.random() < .5 ? -1 : 1) * R(.0032, .006),
      x: 0, y: 0, dead: 0
    };
  });
  const newRock = (): Rock => ({ x: R(0, W), y: R(H * .16, H * .66), vx: R(-.5, .5), vy: R(-.5, .5), r: R(5, 9), a: R(0, TAU), w: R(-.02, .02), sprite: rockSprite() });
  const rocks = Array.from({ length: 8 }, newRock);
  const meteors: (Body & { tail: [number, number][]; life: number })[] = [];
  const bits: { x: number; y: number; vx: number; vy: number; life: number; color: string; s: number }[] = [];
  const waves: { x: number; y: number; r: number; life: number; color: string }[] = [];
  let held: Mark | undefined, last = { x: 0, y: 0 }, moved = 0, shake = 0, clock = 0, nextMeteor = 15;

  function meteor(tx = R(0, W), ty = R(H * .2, H * .7)) {
    if (!root.isConnected || meteors.length > 24) return;
    const fx = Math.random() < .5 ? -30 : W + 30, fy = R(-20, H * .35), d = Math.hypot(tx - fx, ty - fy) || 1, v = R(9, 13);
    meteors.push({ x: fx, y: fy, r: 4, vx: (tx - fx) / d * v, vy: (ty - fy) / d * v, tail: [], life: 220 });
  }
  function burst(px: number, py: number, color: string, n = 26, power = 5) {
    for (let i = 0; i < n && bits.length < 220; i++) { const a = R(0, TAU), v = R(.6, power); bits.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color, s: R(1.2, 3.6) }); }
    waves.push({ x: px, y: py, r: 4, life: 1, color });
  }

  /* ---------- A real question from the archive ---------- */
  let asked = 0;
  async function talk(mark: Mark) {
    const mine = ++asked;
    const bubble = h("div", { class: "intro-me", lang: "en", dir: "ltr" }, h("span", { class: "intro-dots" }, h("i"), h("i"), h("i")));
    const link = h("a", { class: "intro-go", href: `${base}m/${mark.id}/` }, "Read the conversation");
    link.onclick = () => store.set(INTRO_SEEN, 1);
    chat.replaceChildren(h("div", { class: "intro-who" }, h("img", { src: mark.src, alt: "" }), h("b", {}, mark.name),
      h("button", { type: "button", "aria-label": "Close", onclick: () => { chat.hidden = true; } }, icon("x"))), bubble, link);
    chat.hidden = false;
    try {
      await loadManifest();
      const rows = (await loadModel(mark.id)).filter(d => d.language === "en");
      if (mine !== asked) return;
      const pick = rows[Math.floor(Math.random() * Math.min(rows.length, 250))];
      if (!pick) { bubble.textContent = "Hello, we are humans."; return; }
      bubble.replaceChildren(pick.title);
      link.href = pick.page ? `${base}c/${pick.id.replace(/[^\w-]/g, "-")}/` : `${base}m/${mark.id}/?id=${encodeURIComponent(pick.id)}`;
    } catch { if (mine === asked) bubble.replaceChildren("Could not load"); }
  }

  /* ---------- Touch ---------- */
  const at = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  cv.onpointerdown = e => { last = at(e); moved = 0; held = marks.find(o => Math.hypot(o.x - last.x, o.y - last.y) < o.r + 12); cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => {
    if (!held) return;
    const p = at(e); held.vx = p.x - last.x; held.vy = p.y - last.y; held.x = p.x; held.y = p.y;
    moved += Math.abs(held.vx) + Math.abs(held.vy); last = p;
  };
  cv.onpointerup = () => {
    if (held && moved < 9) { held.flash = 1; waves.push({ x: held.x, y: held.y, r: held.r, life: 1, color: held.color }); void talk(held); }
    else if (!held) chat.hidden = true;
    if (moved < 9) meteor(last.x, last.y);
    held = undefined;
    if (calm) wake(2500);
  };
  cv.onpointercancel = () => { held = undefined; };

  /* ---------- Physics: k is the frame length in 60ths of a second ---------- */
  function bounce(a: Body, b: Body, ma: number, mb: number) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, over = a.r + b.r - d;
    if (over <= 0) return 0;
    const ux = dx / d, uy = dy / d, sa = mb / (ma + mb), sb = ma / (ma + mb), v = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy;
    a.x -= ux * over * sa; a.y -= uy * over * sa; b.x += ux * over * sb; b.y += uy * over * sb;
    if (v >= 0) return 0;
    a.vx += ux * 1.85 * v * sa; a.vy += uy * 1.85 * v * sa; b.vx -= ux * 1.85 * v * sb; b.vy -= uy * 1.85 * v * sb;
    if (v < -3) burst((a.x + b.x) / 2, (a.y + b.y) / 2, "#ffffff", 8, 3);
    return -v;
  }
  function step(k: number) {
    clock += k;
    if (clock >= nextMeteor) {
      nextMeteor += 15; // 0.25 seconds at the 60 Hz simulation step.
      const count = Math.random() < .5 ? 1 : 2;
      for (let i = 0; i < count; i++) meteor();
    }
    const top = H * .16, floor = H - 185;
    for (const p of planets) {
      if (p.dead > 0) { p.dead -= k; if (p.dead <= 0) burst(p.x, p.y, p.lit, 14, 2); }
      p.a += p.w * k; p.x = sun.x + Math.cos(p.a) * p.orbit; p.y = sun.y + Math.sin(p.a) * p.orbit * .55;
    }
    for (const o of [...marks, ...rocks] as Body[]) {
      if (o === held) continue;
      const dx = sun.x - o.x, dy = sun.y - o.y, d = Math.hypot(dx, dy) || 1;
      if (mode === "orbit" || mode === "gravity-orbit") { o.vx += (dx / d * .11 - dy / d * .05) * k; o.vy += (dy / d * .11 + dx / d * .05) * k; }
      if (mode === "gravity" || mode === "gravity-orbit") o.vy += .34 * k;
      const drag = Math.pow(mode === "orbit" || mode === "gravity-orbit" ? .985 : .995, k); o.vx *= drag; o.vy *= drag;
      if (mode === "float" && Math.hypot(o.vx, o.vy) < .45) { o.vx += R(-.06, .06); o.vy += R(-.06, .06); }
      if (d < sun.r + o.r) { const push = (sun.r + o.r - d) * .12; o.vx -= dx / d * push; o.vy -= dy / d * push; }
      o.x += o.vx * k; o.y += o.vy * k;
      if (o.x < o.r) { o.x = o.r; o.vx = Math.abs(o.vx) * .82; }
      if (o.x > W - o.r) { o.x = W - o.r; o.vx = -Math.abs(o.vx) * .82; }
      if (o.y < top) { o.y = top; o.vy = Math.abs(o.vy) * .82; }
      if (o.y > floor) { o.y = floor; o.vy = -Math.abs(o.vy) * (mode === "gravity" || mode === "gravity-orbit" ? .68 : .82); o.vx *= .985; }
    }
    for (let i = 0; i < marks.length; i++) for (let j = i + 1; j < marks.length; j++) bounce(marks[i], marks[j], 1, 1);
    for (const rock of rocks) { rock.a += rock.w * k; for (const o of marks) bounce(o, rock, 4, 1); }
    for (const p of planets) if (p.dead <= 0) for (const o of marks) {
      const dx = o.x - p.x, dy = o.y - p.y, d = Math.hypot(dx, dy) || 1, over = o.r + p.r - d;
      if (over > 0 && o !== held) { o.x += dx / d * over; o.y += dy / d * over; o.vx += dx / d * .8; o.vy += dy / d * .8; }
    }
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.tail.push([m.x, m.y]); if (m.tail.length > 14) m.tail.shift();
      m.x += m.vx * k; m.y += m.vy * k; m.life -= k;
      let hit = "";
      for (const p of planets) if (p.dead <= 0 && Math.hypot(p.x - m.x, p.y - m.y) < p.r + 7) { p.dead = 420; hit = p.lit; burst(p.x, p.y, p.dim, 30, 6); }
      rocks.forEach((rock, j) => { if (Math.hypot(rock.x - m.x, rock.y - m.y) < rock.r + 8) { hit = "#c9b7a6"; rocks[j] = { ...newRock(), x: Math.random() < .5 ? 8 : W - 8 }; } });
      for (const o of marks) if (Math.hypot(o.x - m.x, o.y - m.y) < o.r + 6) { hit = o.color; o.vx += m.vx * .55; o.vy += m.vy * .55; o.flash = 1; }
      if (Math.hypot(sun.x - m.x, sun.y - m.y) < sun.r) hit = "#ffcf6b";
      if (hit) { burst(m.x, m.y, hit, 30, 6); if (!calm) shake = 7; }
      if (hit || m.life < 0) meteors.splice(i, 1);
    }
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.x += b.vx * k; b.y += b.vy * k; b.vx *= Math.pow(.97, k); b.vy *= Math.pow(.97, k); b.life -= .018 * k; if (b.life <= 0) bits.splice(i, 1); }
    for (let i = waves.length - 1; i >= 0; i--) { const w = waves[i]; w.r += 3.4 * k; w.life -= .035 * k; if (w.life <= 0) waves.splice(i, 1); }
    for (const o of marks) { o.spin += (o.vx * .06 - o.spin) * Math.min(1, .08 * k); o.flash *= Math.pow(.93, k); }
    shake *= Math.pow(.86, k);
  }

  /* ---------- Drawing ---------- */
  const turned = (img: HTMLCanvasElement, px: number, py: number, angle: number, w: number, hgt = w, dx = -w / 2) => {
    x.save(); x.translate(px, py); x.rotate(angle); x.drawImage(img, dx, -hgt / 2, w, hgt); x.restore();
  };
  const toSun = (o: { x: number; y: number }) => Math.atan2(sun.y - o.y, sun.x - o.x);
  function draw() {
    x.fillStyle = "#04050b"; x.fillRect(0, 0, W, H);
    x.save();
    if (shake > .4) x.translate(R(-shake, shake) * .5, R(-shake, shake) * .5);
    x.save(); x.translate(sun.x, sun.y); x.scale(1, .72); x.rotate(clock * .0006); x.drawImage(back, -back.width / 2, -back.height / 2); x.restore();
    x.globalCompositeOperation = "lighter";
    x.drawImage(corona, sun.x - sun.r * 7, sun.y - sun.r * 7, sun.r * 14, sun.r * 14);
    if (rich) turned(rays, sun.x, sun.y, clock * .0022, Math.max(W, H) * .8);
    x.globalCompositeOperation = "source-over";
    x.strokeStyle = "rgba(180,190,255,.10)"; x.lineWidth = 1;
    for (const p of planets) { x.beginPath(); x.ellipse(sun.x, sun.y, p.orbit, p.orbit * .55, 0, 0, TAU); x.stroke(); }
    if (rich) for (const o of [...planets.filter(p => p.dead <= 0), ...marks]) turned(cone, o.x, o.y, toSun(o) + Math.PI, o.r * 5, o.r * 3, 0);
    x.drawImage(rim, sun.x - sun.r * 1.7, sun.y - sun.r * 1.7, sun.r * 3.4, sun.r * 3.4);
    x.drawImage(core, sun.x - sun.r, sun.y - sun.r, sun.r * 2, sun.r * 2);
    for (const p of planets) if (p.dead <= 0) {
      turned(p.sprite, p.x, p.y, toSun(p), p.r * 4);
      x.font = "600 9px Inter,system-ui,sans-serif"; x.textAlign = "center"; x.textBaseline = "top"; x.fillStyle = "#dfe7ff";
      x.fillText(p.name, p.x, p.y + p.r * 2 + 3);
    }
    for (const rock of rocks) turned(rock.sprite, rock.x, rock.y, rock.a, rock.r * 2.4);
    for (const o of marks) {
      if (o.sprite) turned(o.sprite, o.x, o.y, o.spin, o.r * 3.84 * (1 + o.flash * .2));
      const a = toSun(o);
      x.globalCompositeOperation = "lighter";
      x.drawImage(glint, o.x + Math.cos(a) * o.r * .7 - o.r * .75, o.y + Math.sin(a) * o.r * .7 - o.r * .75, o.r * 1.5, o.r * 1.5);
      x.globalCompositeOperation = "source-over";
    }
    x.textAlign = "center"; x.textBaseline = "middle"; x.font = "600 10.5px Inter,system-ui,sans-serif"; x.fillStyle = "#e6e8fb";
    for (const o of marks) { const half = x.measureText(o.name).width / 2 + 3; x.fillText(o.name, Math.max(half, Math.min(W - half, o.x)), o.y + o.r + 9); }
    x.globalCompositeOperation = "lighter"; x.lineCap = "round";
    for (const m of meteors) {
      for (let i = 1; i < m.tail.length; i++) {
        x.strokeStyle = `rgba(255,${120 + i * 8},${60 + i * 10},${i / m.tail.length})`; x.lineWidth = i / m.tail.length * 4.5;
        x.beginPath(); x.moveTo(...m.tail[i - 1]); x.lineTo(...m.tail[i]); x.stroke();
      }
      x.drawImage(head, m.x - 11, m.y - 11, 22, 22);
    }
    for (const b of bits) { x.globalAlpha = b.life; x.fillStyle = b.color; x.fillRect(b.x - b.s / 2, b.y - b.s / 2, b.s, b.s); }
    for (const w of waves) { x.globalAlpha = Math.max(0, w.life) * .7; x.strokeStyle = w.color; x.lineWidth = 2; x.beginPath(); x.arc(w.x, w.y, w.r, 0, TAU); x.stroke(); }
    x.globalAlpha = 1; x.globalCompositeOperation = "source-over";
    x.restore();
  }

  /* ---------- Loop: motion follows real time, and effects are dropped on slow phones ---------- */
  let before = 0, slow = 0, count = 0, until = 0;
  function loop(now: number) {
    const ms = before ? Math.min(50, now - before) : 16.7;
    before = now;
    step(ms / 16.67); draw();
    if (rich && count++ > 30) {
      slow += ((ms > 24 ? 1 : 0) - slow) * .03;
      if (slow > .35) { rich = false; sharp = 1; size(); }
    }
    frame = !calm || held || now < until ? requestAnimationFrame(loop) : 0;
  }
  // With reduced motion the scene stays still until the visitor touches it.
  function wake(ms: number) { until = performance.now() + ms; if (!frame) { before = 0; frame = requestAnimationFrame(loop); } }
  if (calm) { step(1); draw(); cv.addEventListener("pointerdown", () => wake(2500)); }
  else frame = requestAnimationFrame(loop);
  enter.focus({ preventScroll: true });
}
