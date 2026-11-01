/**
 * Fonctions de dessin 2D, toutes déterministes : une même image donne
 * toujours le même rendu (aucun Math.random).
 */

export type Ctx = CanvasRenderingContext2D;

/** Générateur pseudo-aléatoire reproductible. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(n: number) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Bruit lissé 1D, périodique sur `period`. */
export function noise1(x: number, period = 1e9) {
  const i = Math.floor(x);
  const f = x - i;
  const a = hash(((i % period) + period) % period);
  const b = hash((((i + 1) % period) + period) % period);
  const u = f * f * (3 - 2 * f);
  return a + (b - a) * u;
}

export function gauss(r: () => number) {
  return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
}

/* ------------------------------------------------------------------ */
/* Grain, vignette, bruit vidéo                                        */
/* ------------------------------------------------------------------ */

const scratch = new Map<string, HTMLCanvasElement>();
function offscreen(key: string, w: number, h: number) {
  let c = scratch.get(key);
  if (!c || c.width !== w || c.height !== h) {
    c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    scratch.set(key, c);
  }
  return c;
}

export function drawNoise(ctx: Ctx, w: number, h: number, frame: number, opts: { scale: number; alpha: number; light?: number; contrast?: number }) {
  const sw = Math.max(1, Math.round(w / opts.scale));
  const sh = Math.max(1, Math.round(h / opts.scale));
  const c = offscreen(`noise-${opts.scale}`, sw, sh);
  const octx = c.getContext("2d")!;
  const img = octx.createImageData(sw, sh);
  const r = rng(frame * 7919 + opts.scale);
  const base = opts.light ?? 128;
  const k = opts.contrast ?? 127;
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.max(0, Math.min(255, base + (r() - 0.5) * 2 * k));
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  octx.putImageData(img, 0, 0);
  ctx.save();
  ctx.globalAlpha = opts.alpha;
  ctx.imageSmoothingEnabled = opts.scale <= 2;
  ctx.drawImage(c, 0, 0, w, h);
  ctx.restore();
}

export function drawVignette(ctx: Ctx, w: number, h: number, strength = 0.75) {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.hypot(w, h) * 0.58);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

/** Écran de neige analogique clair, avec déchirures horizontales. */
export function drawStatic(ctx: Ctx, w: number, h: number, frame: number) {
  ctx.fillStyle = "#cfcfcb";
  ctx.fillRect(0, 0, w, h);
  drawNoise(ctx, w, h, frame, { scale: 3, alpha: 1, light: 200, contrast: 70 });
  const r = rng(frame * 31 + 5);
  for (let i = 0; i < 14; i++) {
    const y = r() * h;
    const bh = 2 + r() * h * 0.02;
    ctx.fillStyle = `rgba(${r() < 0.5 ? 40 : 245},${r() < 0.5 ? 40 : 245},${r() < 0.5 ? 40 : 245},${0.15 + r() * 0.35})`;
    ctx.fillRect(0, y, w, bh);
  }
}

/* ------------------------------------------------------------------ */
/* Personnage en chute                                                 */
/* ------------------------------------------------------------------ */

export function drawFigure(ctx: Ctx, x: number, y: number, size: number, rot: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(size, size);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = 0.13;
  const seg = (pts: [number, number][]) => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
    ctx.stroke();
  };
  ctx.beginPath();
  ctx.arc(0.04, -0.47, 0.115, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 0.19;
  seg([[0.02, -0.3], [0, 0.08]]);
  ctx.lineWidth = 0.11;
  seg([[0, -0.24], [-0.32, -0.08], [-0.52, 0.06]]);
  seg([[0.02, -0.25], [0.3, -0.45], [0.5, -0.5]]);
  seg([[0, 0.08], [-0.2, 0.36], [-0.1, 0.62]]);
  seg([[0.02, 0.08], [0.22, 0.32], [0.46, 0.44]]);
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* Œil en macro                                                         */
/* ------------------------------------------------------------------ */

export type IrisMode = "bw" | "red" | "clock";

export function drawEye(ctx: Ctx, w: number, h: number, frame: number, opts: { open: number; mode: IrisMode; zoom?: number }) {
  const s = Math.min(w, h) * (opts.zoom ?? 1);
  const cx = w / 2;
  const cy = h / 2;
  const ew = s * 1.5;
  const eh = s * 0.62;

  // peau
  const skin = ctx.createRadialGradient(cx, cy, s * 0.1, cx, cy, Math.max(w, h) * 0.7);
  skin.addColorStop(0, "#8b8b88");
  skin.addColorStop(1, "#2b2b2a");
  ctx.fillStyle = skin;
  ctx.fillRect(0, 0, w, h);
  const pores = rng(11);
  ctx.fillStyle = "rgba(0,0,0,0.08)";
  for (let i = 0; i < 2600; i++) {
    ctx.fillRect(pores() * w, pores() * h, 1 + pores() * 2, 1 + pores() * 2);
  }
  // pli de la paupière
  ctx.strokeStyle = "rgba(20,20,20,0.35)";
  ctx.lineWidth = s * 0.012;
  ctx.beginPath();
  ctx.moveTo(cx - ew * 0.52, cy - eh * 0.1);
  ctx.bezierCurveTo(cx - ew * 0.25, cy - eh * 1.25, cx + ew * 0.25, cy - eh * 1.25, cx + ew * 0.52, cy - eh * 0.05);
  ctx.stroke();

  const open = Math.max(0, Math.min(1, opts.open));
  const upper = cy - eh * 1.05 * open;
  const lower = cy + eh * 0.62 * Math.max(open, 0.04);
  const lidPath = () => {
    ctx.beginPath();
    ctx.moveTo(cx - ew / 2, cy + eh * 0.05);
    ctx.bezierCurveTo(cx - ew * 0.2, upper, cx + ew * 0.22, upper, cx + ew / 2, cy - eh * 0.02);
    ctx.bezierCurveTo(cx + ew * 0.2, lower, cx - ew * 0.22, lower, cx - ew / 2, cy + eh * 0.05);
    ctx.closePath();
  };

  if (open > 0.02) {
    ctx.save();
    lidPath();
    ctx.clip();
    const sclera = ctx.createRadialGradient(cx, cy, eh * 0.2, cx, cy, ew * 0.55);
    sclera.addColorStop(0, "#e2e2e0");
    sclera.addColorStop(1, "#77777a");
    ctx.fillStyle = sclera;
    ctx.fillRect(0, 0, w, h);

    const ix = cx + s * 0.02;
    const iy = cy - eh * 0.04;
    const R = eh * 0.66;
    const pupil = R * (0.3 + 0.03 * Math.sin(frame / 9));

    if (opts.mode === "clock") {
      ctx.fillStyle = "#3a3a3c";
      ctx.beginPath();
      ctx.arc(ix, iy, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#e9e9e6";
      ctx.lineCap = "round";
      for (let i = 0; i < 60; i++) {
        const a = (i / 60) * Math.PI * 2;
        const long = i % 5 === 0;
        ctx.lineWidth = long ? R * 0.035 : R * 0.012;
        ctx.beginPath();
        ctx.moveTo(ix + Math.cos(a) * R * (long ? 0.76 : 0.84), iy + Math.sin(a) * R * (long ? 0.76 : 0.84));
        ctx.lineTo(ix + Math.cos(a) * R * 0.9, iy + Math.sin(a) * R * 0.9);
        ctx.stroke();
      }
      const t = frame * 0.35;
      const hand = (a: number, len: number, lw: number, color: string) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(ix, iy);
        ctx.lineTo(ix + Math.cos(a - Math.PI / 2) * len, iy + Math.sin(a - Math.PI / 2) * len);
        ctx.stroke();
      };
      hand(t * 0.08, R * 0.45, R * 0.06, "#e9e9e6");
      hand(t, R * 0.7, R * 0.035, "#e9e9e6");
      hand(t * 6, R * 0.78, R * 0.012, "#ff3b2f");
    } else {
      const base = ctx.createRadialGradient(ix, iy, pupil, ix, iy, R);
      base.addColorStop(0, "#7b7b7b");
      base.addColorStop(0.55, "#4d4d4d");
      base.addColorStop(1, "#262626");
      ctx.fillStyle = base;
      ctx.beginPath();
      ctx.arc(ix, iy, R, 0, Math.PI * 2);
      ctx.fill();
      const fr = rng(1234);
      for (let i = 0; i < 1300; i++) {
        const a = fr() * Math.PI * 2;
        const r0 = pupil * (1.02 + fr() * 0.25);
        const r1 = R * (0.82 + fr() * 0.17);
        const g = 60 + fr() * 170;
        ctx.strokeStyle = `rgba(${g},${g},${g},${0.18 + fr() * 0.4})`;
        ctx.lineWidth = 0.6 + fr() * 2.2;
        const bend = (fr() - 0.5) * 0.12;
        ctx.beginPath();
        ctx.moveTo(ix + Math.cos(a) * r0, iy + Math.sin(a) * r0);
        ctx.quadraticCurveTo(
          ix + Math.cos(a + bend) * (r0 + r1) * 0.5,
          iy + Math.sin(a + bend) * (r0 + r1) * 0.5,
          ix + Math.cos(a) * r1,
          iy + Math.sin(a) * r1,
        );
        ctx.stroke();
      }
      for (let i = 0; i < 26; i++) {
        const a = fr() * Math.PI * 2;
        const rr = pupil * 1.4 + fr() * (R - pupil * 1.6);
        ctx.fillStyle = `rgba(10,10,10,${0.25 + fr() * 0.35})`;
        ctx.beginPath();
        ctx.ellipse(ix + Math.cos(a) * rr, iy + Math.sin(a) * rr, R * (0.02 + fr() * 0.04), R * (0.01 + fr() * 0.02), a, 0, Math.PI * 2);
        ctx.fill();
      }
      const limb = ctx.createRadialGradient(ix, iy, R * 0.86, ix, iy, R * 1.02);
      limb.addColorStop(0, "rgba(0,0,0,0)");
      limb.addColorStop(1, "rgba(0,0,0,0.85)");
      ctx.fillStyle = limb;
      ctx.beginPath();
      ctx.arc(ix, iy, R * 1.02, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#050505";
      ctx.beginPath();
      ctx.arc(ix, iy, pupil, 0, Math.PI * 2);
      ctx.fill();

      if (opts.mode === "red") {
        ctx.save();
        ctx.globalCompositeOperation = "color";
        ctx.fillStyle = "#ff1a1a";
        ctx.beginPath();
        ctx.arc(ix, iy, R, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "rgba(230,20,20,0.82)";
        ctx.beginPath();
        ctx.arc(ix, iy, R * 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffd21a";
        ctx.lineWidth = R * 0.08;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(ix, iy, R * 0.72, -0.5, 0.45);
        ctx.stroke();
        ctx.restore();
      }
    }
    // reflet
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.shadowColor = "rgba(255,255,255,0.8)";
    ctx.shadowBlur = R * 0.08;
    ctx.beginPath();
    ctx.ellipse(ix + R * 0.36, iy - R * 0.18, R * 0.07, R * 0.2, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    // ombre de la paupière sur le globe
    const lidShade = ctx.createLinearGradient(0, upper, 0, upper + eh * 0.55);
    lidShade.addColorStop(0, "rgba(0,0,0,0.75)");
    lidShade.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = lidShade;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // bord des paupières et cils
  if (open > 0.02) {
    ctx.strokeStyle = "rgba(10,10,10,0.9)";
    ctx.lineWidth = s * 0.012;
    lidPath();
    ctx.stroke();
  }
  const lr = rng(77);
  ctx.lineCap = "round";
  if (open <= 0.02) {
    ctx.strokeStyle = "rgba(15,15,15,0.95)";
    ctx.lineWidth = s * 0.014;
    ctx.beginPath();
    ctx.moveTo(cx - ew / 2, cy);
    ctx.quadraticCurveTo(cx, cy + eh * 0.22, cx + ew / 2, cy);
    ctx.stroke();
    for (let i = 0; i < 130; i++) {
      const t = 0.06 + ((i + lr() * 0.8) / 130) * 0.88;
      const x0 = cx - ew / 2 + ew * t;
      const y0 = cy + eh * 0.22 * 2 * t * (1 - t) * 2 * 0.5;
      const fall = 1 - Math.abs(t - 0.5) * 1.3;
      const len = s * (0.035 + lr() * 0.05) * Math.max(0.3, fall);
      const ang = Math.PI / 2 + (t - 0.5) * 1.3 + (lr() - 0.5) * 0.25;
      ctx.strokeStyle = `rgba(6,6,6,${0.65 + lr() * 0.35})`;
      ctx.lineWidth = s * (0.0018 + lr() * 0.0028);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(
        x0 + Math.cos(ang) * len * 0.6,
        y0 + Math.sin(ang) * len * 0.6,
        x0 + Math.cos(ang + (t - 0.5) * 0.8) * len,
        y0 + Math.sin(ang) * len * 0.85,
      );
      ctx.stroke();
    }
    return;
  }
  // Cils de l'œil ouvert, posés sur la courbe réelle de la paupière supérieure.
  const p0 = [cx - ew / 2, cy + eh * 0.05];
  const p1 = [cx - ew * 0.2, upper];
  const p2 = [cx + ew * 0.22, upper];
  const p3 = [cx + ew / 2, cy - eh * 0.02];
  const bez = (u: number, k: 0 | 1) =>
    (1 - u) ** 3 * p0[k] + 3 * (1 - u) ** 2 * u * p1[k] + 3 * (1 - u) * u ** 2 * p2[k] + u ** 3 * p3[k];
  for (let i = 0; i < 150; i++) {
    const u = 0.08 + ((i + lr() * 0.9) / 150) * 0.84;
    const x0 = bez(u, 0);
    const y0 = bez(u, 1);
    const centre = 1 - Math.abs(u - 0.5) * 1.4;
    const len = s * (0.04 + lr() * 0.06) * Math.max(0.35, centre);
    const ang = -Math.PI / 2 + (u - 0.5) * 1.5 + (lr() - 0.5) * 0.35;
    const curl = (u - 0.5) * 0.9 + 0.25;
    ctx.strokeStyle = `rgba(6,6,6,${0.6 + lr() * 0.4})`;
    ctx.lineWidth = s * (0.0018 + lr() * 0.0032);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(
      x0 + Math.cos(ang) * len * 0.55,
      y0 + Math.sin(ang) * len * 0.55,
      x0 + Math.cos(ang + curl) * len,
      y0 + Math.sin(ang + curl) * len * 0.9,
    );
    ctx.stroke();
  }
}

/* ------------------------------------------------------------------ */
/* Sphère filaire orange                                               */
/* ------------------------------------------------------------------ */

export function drawWireSphere(ctx: Ctx, w: number, h: number, frame: number, opts: { radius: number; color: string; speckle?: boolean }) {
  ctx.fillStyle = "#020202";
  ctx.fillRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;
  if (opts.speckle !== false) {
    const r = rng(42);
    for (let i = 0; i < 4500; i++) {
      const a = r() * Math.PI * 2;
      const d = opts.radius * (1.05 + Math.pow(r(), 0.6) * 1.6);
      const n = noise1(a * 6 + d / 80);
      if (n < 0.45) continue;
      ctx.fillStyle = `rgba(235,235,235,${0.15 + r() * 0.55})`;
      const sz = 1 + r() * 4;
      ctx.fillRect(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 1.1, sz, sz);
    }
  }
  const rotY = frame * 0.045;
  const rotX = 0.45;
  const R = opts.radius;
  const project = (lat: number, lon: number) => {
    let x = Math.cos(lat) * Math.cos(lon + rotY);
    let y = Math.sin(lat);
    let z = Math.cos(lat) * Math.sin(lon + rotY);
    const y2 = y * Math.cos(rotX) - z * Math.sin(rotX);
    const z2 = y * Math.sin(rotX) + z * Math.cos(rotX);
    y = y2;
    z = z2;
    return { x: cx + x * R, y: cy + y * R, z };
  };
  ctx.lineWidth = Math.max(1.5, R * 0.006);
  ctx.shadowColor = opts.color;
  ctx.shadowBlur = R * 0.04;
  const line = (pts: { x: number; y: number; z: number }[]) => {
    for (let i = 1; i < pts.length; i++) {
      const front = (pts[i].z + pts[i - 1].z) / 2 > 0;
      ctx.globalAlpha = front ? 0.95 : 0.3;
      ctx.strokeStyle = opts.color;
      ctx.beginPath();
      ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
      ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();
    }
  };
  for (let i = 1; i < 18; i++) {
    const lat = -Math.PI / 2 + (i / 18) * Math.PI;
    const pts = [];
    for (let j = 0; j <= 64; j++) pts.push(project(lat, (j / 64) * Math.PI * 2));
    line(pts);
  }
  for (let i = 0; i < 28; i++) {
    const lon = (i / 28) * Math.PI * 2;
    const pts = [];
    for (let j = 0; j <= 40; j++) pts.push(project(-Math.PI / 2 + (j / 40) * Math.PI, lon));
    line(pts);
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

/* ------------------------------------------------------------------ */
/* Lignes bleues                                                        */
/* ------------------------------------------------------------------ */

export function drawBlueLines(ctx: Ctx, w: number, h: number, frame: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#0a2f6e");
  g.addColorStop(1, "#1b63d6");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const step = Math.max(5, h / 180);
  for (let y = 0, k = 0; y < h; y += step, k++) {
    const band = Math.floor(y / (h / 9));
    const shift = noise1(band * 3.1 + frame * 0.7) > 0.7 ? (noise1(band + frame) - 0.5) * w * 0.2 : 0;
    ctx.strokeStyle = `rgba(150,200,255,${0.35 + 0.35 * noise1(k * 0.3 + frame * 0.2)})`;
    ctx.lineWidth = step * 0.35;
    ctx.beginPath();
    for (let x = -20; x <= w + 20; x += 18) {
      const yy = y + Math.sin(x * 0.012 + k * 0.6 + frame * 0.25) * step * 0.6;
      if (x === -20) ctx.moveTo(x + shift, yy);
      else ctx.lineTo(x + shift, yy);
    }
    ctx.stroke();
  }
  const s = Math.min(w, h);
  for (let i = -1; i <= 1; i++) {
    drawFigure(ctx, w / 2 + Math.sin(frame * 0.9 + i) * s * 0.01, h / 2 + i * s * 0.16, s * 0.08, -1.2 + i * 0.05, "#ffffff");
  }
}

/* ------------------------------------------------------------------ */
/* Microscope                                                           */
/* ------------------------------------------------------------------ */

export function drawMicroscope(ctx: Ctx, w: number, h: number, frame: number) {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);
  const s = Math.min(w, h);
  const cx = w / 2;
  const cy = h / 2;
  const R = s * 0.44;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();
  const g = ctx.createRadialGradient(cx - R * 0.2, cy - R * 0.2, R * 0.1, cx, cy, R);
  g.addColorStop(0, "#e2cfa4");
  g.addColorStop(1, "#7a5c34");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const r = rng(9);
  for (let i = 0; i < 46; i++) {
    const x = cx + (r() - 0.5) * R * 2 + Math.sin(frame * 0.05 + i) * s * 0.01;
    const y = cy + (r() - 0.5) * R * 2 + Math.cos(frame * 0.04 + i) * s * 0.01;
    const len = s * (0.03 + r() * 0.06);
    const th = s * (0.008 + r() * 0.008);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(r() * Math.PI);
    ctx.fillStyle = `rgba(90,62,28,${0.28 + r() * 0.25})`;
    ctx.strokeStyle = "rgba(55,35,12,0.65)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-len / 2, -th, len, th * 2, th);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  for (let c = 0; c < 5; c++) {
    let x = cx + (r() - 0.5) * R * 1.4;
    let y = cy + (r() - 0.5) * R * 1.4;
    let a = r() * Math.PI * 2;
    const rad = s * 0.009;
    for (let k = 0; k < 14; k++) {
      ctx.fillStyle = "rgba(80,55,25,0.5)";
      ctx.strokeStyle = "rgba(50,30,10,0.7)";
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      a += (r() - 0.5) * 0.6;
      x += Math.cos(a) * rad * 2.1;
      y += Math.sin(a) * rad * 2.1;
    }
  }
  ctx.restore();
  const ring = ctx.createRadialGradient(cx, cy, R * 0.8, cx, cy, R);
  ring.addColorStop(0, "rgba(0,0,0,0)");
  ring.addColorStop(1, "rgba(0,0,0,0.85)");
  ctx.fillStyle = ring;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();
}

/* ------------------------------------------------------------------ */
/* Grille de l'espace (le « pixel » de Planck)                          */
/* ------------------------------------------------------------------ */

export function drawLattice(ctx: Ctx, w: number, h: number, frame: number, opts: { dim?: number } = {}) {
  ctx.fillStyle = "#010409";
  ctx.fillRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;
  const s = Math.min(w, h);
  const color = (a: number) => `rgba(57,208,255,${a * (opts.dim ?? 1)})`;
  ctx.lineWidth = Math.max(1, s * 0.0025);
  for (const side of [1, -1]) {
    for (let i = -16; i <= 16; i++) {
      ctx.strokeStyle = color(0.55);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + i * s * 0.16, cy + side * h * 0.6);
      ctx.stroke();
    }
    const speed = (frame * 0.06) % 1;
    for (let k = 0; k < 18; k++) {
      const z = k + 1 - speed;
      const yy = cy + side * (s * 0.9) / z;
      if (Math.abs(yy - cy) < 2) continue;
      ctx.strokeStyle = color(Math.min(0.9, 1.4 / z));
      ctx.beginPath();
      ctx.moveTo(0, yy);
      ctx.lineTo(w, yy);
      ctx.stroke();
    }
  }
  const r = rng(Math.floor(frame / 3) + 3);
  for (let i = 0; i < 10; i++) {
    const z = 1.5 + r() * 6;
    const xi = Math.floor((r() - 0.5) * 12);
    const side = r() < 0.5 ? 1 : -1;
    const y0 = cy + side * (s * 0.9) / z;
    const y1 = cy + side * (s * 0.9) / (z + 1);
    const x0 = cx + (xi * s * 0.16) * (Math.abs(y0 - cy) / (h * 0.6));
    const x1 = cx + ((xi + 1) * s * 0.16) * (Math.abs(y0 - cy) / (h * 0.6));
    ctx.fillStyle = color(0.25);
    ctx.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0));
  }
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, s * 0.25);
  glow.addColorStop(0, color(0.35));
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
}

/* ------------------------------------------------------------------ */
/* Galaxie spirale                                                      */
/* ------------------------------------------------------------------ */

export function drawStars(ctx: Ctx, w: number, h: number, frame: number, count = 900) {
  const r = rng(2024);
  for (let i = 0; i < count; i++) {
    const x = r() * w;
    const y = r() * h;
    const b = 0.35 + 0.65 * r() * (0.75 + 0.25 * Math.sin(frame * 0.2 + i));
    const sz = r() < 0.94 ? 1 + r() : 2 + r() * 2;
    ctx.fillStyle = `rgba(${210 + r() * 45},${215 + r() * 40},255,${b})`;
    ctx.fillRect(x, y, sz, sz);
  }
}

export function drawGalaxy(ctx: Ctx, cx: number, cy: number, radius: number, frame: number, opts: { count?: number } = {}) {
  const count = opts.count ?? 11000;
  const r = rng(99);
  const rot = frame * 0.006;
  ctx.save();
  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 0.45);
  core.addColorStop(0, "rgba(255,240,215,0.95)");
  core.addColorStop(0.35, "rgba(240,205,160,0.45)");
  core.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < count; i++) {
    const arm = i % 2;
    const t = Math.pow(r(), 0.7);
    const spread = gauss(r) * 0.24 * (1.15 - t);
    const th = arm * Math.PI + t * 4.2 + rot + spread;
    const rr = radius * (0.05 + t * 0.95) * (1 + gauss(r) * 0.06);
    const x = cx + Math.cos(th) * rr;
    const y = cy + Math.sin(th) * rr * 0.82;
    const warm = 1 - t;
    const red = 180 + warm * 75;
    const green = 190 + warm * 45;
    const blue = 255 - warm * 70;
    ctx.fillStyle = `rgba(${red | 0},${green | 0},${blue | 0},${0.22 + r() * 0.45})`;
    const sz = 1.2 + r() * 2.6;
    ctx.fillRect(x, y, sz, sz);
  }
  ctx.globalCompositeOperation = "source-over";
  const dust = rng(7);
  for (let i = 0; i < 900; i++) {
    const arm = i % 2;
    const t = 0.15 + dust() * 0.7;
    const th = arm * Math.PI + t * 4.2 + rot - 0.18 + gauss(dust) * 0.05;
    const rr = radius * (0.05 + t * 0.95);
    ctx.fillStyle = "rgba(40,25,15,0.25)";
    ctx.fillRect(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr * 0.82, 2.5, 2.5);
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ */
/* Coupe d'IRM                                                          */
/* ------------------------------------------------------------------ */

export function drawMri(ctx: Ctx, w: number, h: number, frame: number, opts: { zoom?: number; tint?: "gray" | "blue" } = {}) {
  ctx.fillStyle = "#04080f";
  ctx.fillRect(0, 0, w, h);
  const s = Math.min(w, h) * (opts.zoom ?? 1);
  const cx = w / 2;
  const cy = h / 2;
  const rx = s * 0.4;
  const ry = s * 0.48;
  const blue = opts.tint === "blue";
  const tone = (v: number, a = 1) => (blue ? `rgba(${v * 0.45},${v * 0.75},${Math.min(255, v * 1.25)},${a})` : `rgba(${v},${v},${v},${a})`);
  ctx.lineWidth = s * 0.022;
  ctx.strokeStyle = tone(235, 0.9);
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = tone(120);
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx * 0.93, ry * 0.94, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let k = 0; k < 16; k++) {
    const scale = 0.9 - k * 0.045;
    ctx.strokeStyle = tone(k % 2 ? 70 : 200, 0.55);
    ctx.lineWidth = s * 0.006;
    ctx.beginPath();
    for (let j = 0; j <= 220; j++) {
      const a = (j / 220) * Math.PI * 2;
      const fold =
        Math.sin(a * 5 + k * 1.7) * 0.018 +
        Math.sin(a * 9 + k * 2.9) * 0.014 +
        Math.sin(a * 14 + k * 0.6) * 0.012 +
        Math.sin(a * 23 + k * 4.1) * 0.008;
      const x = cx + Math.cos(a) * rx * (scale + fold);
      const y = cy + Math.sin(a) * ry * (scale + fold);
      if (j === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(5,8,14,0.9)";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + side * rx * 0.44, cy + ry * 0.04, rx * 0.06, ry * 0.2, side * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  const hollow = ctx.createRadialGradient(cx, cy, 0, cx, cy, s * 0.19);
  hollow.addColorStop(0, "rgba(3,5,10,0.97)");
  hollow.addColorStop(0.6, "rgba(3,5,10,0.85)");
  hollow.addColorStop(1, "rgba(3,5,10,0)");
  ctx.fillStyle = hollow;
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.19, 0, Math.PI * 2);
  ctx.fill();
  drawGalaxy(ctx, cx, cy, s * 0.14, frame, { count: 4000 });
  drawFigure(ctx, cx, cy, s * 0.06, -1.3 + frame * 0.01, "#050505");
}

/* ------------------------------------------------------------------ */
/* Balayage rouge                                                       */
/* ------------------------------------------------------------------ */

export function drawRedWipe(ctx: Ctx, w: number, h: number, progress: number) {
  const p = Math.max(0, Math.min(1, progress));
  ctx.fillStyle = "#ff1414";
  ctx.beginPath();
  ctx.moveTo(-w * 0.3, h);
  ctx.lineTo(-w * 0.3 + p * w * 1.8, -h * 0.1);
  ctx.lineTo(-w * 0.3, -h * 0.1);
  ctx.closePath();
  ctx.fill();
  const s = Math.min(w, h);
  ctx.save();
  ctx.lineCap = "round";
  for (let k = 0; k < 3; k++) {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "rgba(255,255,255,0.95)");
    g.addColorStop(0.5, "rgba(140,140,150,0.9)");
    g.addColorStop(1, "rgba(255,255,255,0.95)");
    ctx.strokeStyle = g;
    ctx.lineWidth = s * (0.05 - k * 0.012);
    ctx.beginPath();
    const ox = (p - 0.5) * w * 0.8;
    ctx.moveTo(w * 0.2 + ox, h * 0.85);
    ctx.bezierCurveTo(w * 1.1 + ox, h * (0.6 - k * 0.05), w * 0.3 + ox, h * 0.1, w * 0.85 + ox, h * (0.35 + k * 0.05));
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(40,220,255,0.9)";
  ctx.lineWidth = s * 0.018;
  ctx.beginPath();
  ctx.moveTo(w * 0.1, h * (0.7 - p * 0.2));
  ctx.quadraticCurveTo(w * 0.4, h * 0.95, w * 0.7, h * (0.6 + p * 0.1));
  ctx.stroke();
  ctx.restore();
}
