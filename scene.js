// Pixel scenes: drawn on a tiny canvas, then scaled up so every pixel shows.
// Click the scene to shuffle to a random different one. Move the mouse for parallax.
{
  const W = 192, H = 108;
  const cv = document.getElementById("scene");
  const label = document.getElementById("scene-name");
  const ctx = cv.getContext("2d");
  cv.width = W; cv.height = H;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // small helpers
  const px = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, 1, 1); };
  const rect = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, w | 0, h | 0); };
  const disc = (cx, cy, r, c) => {
    ctx.fillStyle = c;
    for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); ctx.fillRect((cx - w) | 0, (cy + y) | 0, w * 2 + 1, 1); }
  };
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const bands = (cols) => { const h = Math.ceil(H / cols.length); cols.forEach((c, i) => rect(0, i * h, W, h, c)); };
  const wrap = (v, m) => ((v % m) + m) % m;
  // jagged ridge line, used for hills, dunes and mountains
  const ridge = (seed, base, amp, rough) => { const r = seeded(seed), pts = []; let y = base; for (let x = 0; x < W * 2; x++) { y += (r() - 0.5) * rough; y += (base - y) * 0.08; pts.push(Math.max(base - amp, Math.min(base + amp, y))); } return pts; };
  // sharp mountain peaks: straight slopes between random summits
  const peaks = (seed, base, amp, gap) => { const r = seeded(seed), pts = []; let x0 = 0, y0 = base; while (pts.length < W * 2) { const w = gap * (0.6 + r()), y1 = base - amp * (0.3 + r() * 0.7), mid = (w / 2) | 0; for (let i = 0; i < mid; i++) pts.push(y0 + (y1 - y0) * (i / mid) + (r() < 0.3 ? 1 : 0)); for (let i = 0; i < w - mid; i++) pts.push(y1 + (base - y1) * (i / (w - mid)) + (r() < 0.3 ? 1 : 0)); y0 = base; } return pts.slice(0, W * 2); };
  const fillRidge = (pts, off, c) => { ctx.fillStyle = c; for (let x = 0; x < W; x++) { const y = pts[wrap(x + Math.round(off), pts.length)]; ctx.fillRect(x, y | 0, 1, H); } };

  const scenes = [
    { name: "Night city", init() {
        const r = seeded(7); this.stars = Array.from({ length: 60 }, () => [r() * W, r() * 50, r()]);
        this.blds = [0, 1, 2].map(l => { const b = []; let x = -20; while (x < W * 1.6) { const w = 10 + r() * 16 | 0, h = 18 + r() * (30 + l * 14) | 0; b.push({ x, w, h, win: Array.from({ length: 80 }, () => r() < 0.35) }); x += w + (r() * 4 | 0); } return b; });
      },
      draw(t, mx) {
        bands(["#0b0a1f", "#110f2b", "#181538", "#211b45", "#2b2050", "#3a2558"]);
        this.stars.forEach(([x, y, p]) => { if (Math.sin(t * 2 + p * 40) > -0.6) px(x, y, p > 0.8 ? "#fff" : "#9aa0d8"); });
        disc(150 - mx * 2, 22, 8, "#f3efd6"); disc(153 - mx * 2, 20, 7, "#110f2b");
        const cols = ["#1c1834", "#141127", "#0b0a17"], wc = ["#3d3560", "#e8b84a", "#ffd76a"];
        this.blds.forEach((row, l) => row.forEach(b => {
          const x = b.x - mx * (l + 1) * 4, y = H - b.h;
          rect(x, y, b.w, b.h, cols[l]);
          let k = 0;
          for (let wy = y + 3; wy < H - 4; wy += 4) for (let wx = x + 2; wx < x + b.w - 2; wx += 3) {
            const on = b.win[k++ % 80] && Math.sin(t * 0.3 + k * 7.1) > -0.9;
            if (on) px(wx, wy, wc[l]);
          }
        }));
        const cx = wrap(t * 30, W + 40) - 20; rect(cx, H - 2, 3, 1, "#ff5a4a"); rect(W - cx, H - 1, 3, 1, "#fff6c8");
      } },

    { name: "Sunset sea", init() {
        const r = seeded(3); this.birds = Array.from({ length: 5 }, () => [r() * W, 10 + r() * 30, 0.5 + r()]);
      },
      draw(t, mx) {
        bands(["#2d1b4e", "#55275e", "#8c3461", "#c8505a", "#f07a4f", "#ffab55", "#ffd27a"]);
        disc(96 - mx * 3, 66, 16, "#ffe9a8");
        rect(0, 66, W, H - 66, "#2a2a5a");
        for (let y = 67; y < H; y += 2) for (let x = 0; x < W; x++) {
          const s = Math.sin(x * 0.3 + t * 2 + y) + Math.sin(x * 0.07 - t + y * 3);
          if (s > 1.2) px(x, y, Math.abs(x - 96 + mx * 3) < 22 - (y - 66) * 0.2 ? "#ffd27a" : "#4b4b8a");
        }
        const bx = wrap(t * 6, W + 30) - 15, by = 72 + Math.sin(t * 2) * 1;
        rect(bx, by + 4, 12, 2, "#1a1030"); rect(bx + 2, by + 6, 8, 1, "#1a1030");
        for (let i = 0; i < 6; i++) rect(bx + 5 - i * 0.6, by - 6 + i * 2, i + 1, 1, "#1a1030"); rect(bx + 5, by - 7, 1, 11, "#1a1030");
        this.birds.forEach(([x, y, s], i) => { const X = wrap(x + t * 8 * s, W), f = Math.sin(t * 8 + i) > 0 ? -1 : 0; px(X - 1, y + f, "#2d1b4e"); px(X, y, "#2d1b4e"); px(X + 1, y + f, "#2d1b4e"); });
      } },

    { name: "Snowy peaks", init() {
        const r = seeded(11); this.flakes = Array.from({ length: 140 }, () => [r() * W, r() * H, 0.4 + r()]);
        this.m1 = peaks(5, 78, 50, 70); this.m2 = peaks(9, 92, 34, 50); this.m3 = ridge(13, 96, 4, 2);
      },
      draw(t, mx) {
        bands(["#0d1b3a", "#13264d", "#1b3361", "#244276", "#30548a"]);
        disc(40 - mx * 2, 20, 6, "#dfe8ff");
        fillRidge(this.m1, mx * 3, "#e6eeff"); fillRidge(this.m1.map(y => y + 9), mx * 3, "#56699a");
        fillRidge(this.m2, mx * 6, "#c3d1ee"); fillRidge(this.m2.map(y => y + 7), mx * 6, "#2f4170");
        fillRidge(this.m3, mx * 10, "#f2f6ff");
        this.flakes.forEach(([x, y, s]) => { const Y = wrap(y + t * 10 * s, H), X = wrap(x + Math.sin(t + y) * 3 - mx * 8 * s, W); px(X, Y, s > 1 ? "#ffffff" : "#b9c8e6"); });
      } },

    { name: "Firefly forest", init() {
        const r = seeded(21); this.flies = Array.from({ length: 30 }, () => [r() * W, 40 + r() * 60, r() * 10]);
        this.trees = [0, 1, 2].map(l => Array.from({ length: 14 }, (_, i) => [i * 18 + r() * 10, 30 + r() * 20 + l * 12, 6 + r() * 6]));
      },
      draw(t, mx) {
        bands(["#071512", "#0b1f1a", "#102a22", "#16362b", "#1d4233"]);
        disc(150 - mx * 2, 18, 9, "#e9f3c7");
        const tc = ["#16362b", "#0e2620", "#071512"];
        this.trees.forEach((row, l) => row.forEach(([x, top, w]) => {
          const X = wrap(x - mx * (l + 1) * 5, W + 20) - 10;
          for (let y = top; y < H; y++) { const half = Math.min(w, (y - top) * 0.45) | 0; rect(X - half, y, half * 2 + 1, 1, tc[l]); }
        }));
        rect(0, H - 6, W, 6, "#050f0c");
        this.flies.forEach(([x, y, p]) => {
          const X = x + Math.sin(t * 0.7 + p) * 8, Y = y + Math.cos(t * 0.9 + p * 2) * 5, b = Math.sin(t * 2 + p * 3);
          if (b > 0.2) { px(X, Y, "#f4ff8a"); if (b > 0.75) { px(X + 1, Y, "#9bbf3a"); px(X - 1, Y, "#9bbf3a"); px(X, Y + 1, "#9bbf3a"); px(X, Y - 1, "#9bbf3a"); } }
        });
      } },

    { name: "Deep space", init() {
        const r = seeded(31); this.stars = [0, 1, 2].map(l => Array.from({ length: 50 }, () => [r() * W, r() * H]));
      },
      draw(t, mx) {
        rect(0, 0, W, H, "#05030c");
        const sc = ["#3c3a5e", "#8a88b8", "#ffffff"];
        this.stars.forEach((row, l) => row.forEach(([x, y]) => px(wrap(x - t * (l + 1) * 3 - mx * (l + 1) * 4, W), y, sc[l])));
        const pxx = 120 - mx * 6, py = 54;
        const ring = front => { for (let a = 0; a < 6.283; a += 0.02) { const x = Math.cos(a) * 30, y = Math.sin(a) * 7, isFront = Math.sin(a) > 0; if (isFront === front) { const X = pxx + x * 0.97 + y * 0.9, Y = py + y + x * 0.18; px(X, Y, "#e0c070"); px(X, Y + 1, "#9a7a40"); } } };
        ring(false);
        disc(pxx, py, 18, "#6a3fb0"); disc(pxx - 4, py - 4, 13, "#7d4fc8"); disc(pxx - 8, py - 8, 6, "#b48af0");
        ring(true);
        const s = wrap(t * 0.35, 5); if (s < 1) { const sx = 20 + s * 90, sy = 10 + s * 30; for (let i = 0; i < 8; i++) px(sx - i * 2.5, sy - i * 0.8, i < 2 ? "#fff" : "#7d7ab0"); }
      } },

    { name: "Desert dusk", init() {
        const r = seeded(41); this.d1 = ridge(17, 70, 8, 2); this.d2 = ridge(19, 86, 6, 2);
        this.clouds = Array.from({ length: 4 }, () => [r() * W, 8 + r() * 25, 10 + r() * 14]);
        this.cacti = [[30, 0], [110, 1], [165, 2]];
      },
      draw(t, mx) {
        bands(["#3a2a6b", "#6a3a7a", "#a54a6e", "#e0705a", "#f6a15a", "#fcd07a"]);
        disc(140 - mx * 2, 58, 12, "#fff0b8");
        this.clouds.forEach(([x, y, w]) => { const X = wrap(x + t * 3 - mx * 3, W + 40) - 20; rect(X, y, w, 2, "#f7b28a"); rect(X + 3, y - 2, w - 7, 2, "#fcc9a0"); });
        fillRidge(this.d1, mx * 4, "#c4673f"); fillRidge(this.d2, mx * 9, "#8f3f2e");
        this.cacti.forEach(([x, k]) => { const X = wrap(x - mx * 9, W), y = 74 + k * 3;
          rect(X, y, 3, 18, "#2e3a1f"); rect(X - 4, y + 5, 2, 6, "#2e3a1f"); rect(X - 4, y + 10, 5, 2, "#2e3a1f"); rect(X + 5, y + 3, 2, 6, "#2e3a1f"); rect(X + 2, y + 8, 4, 2, "#2e3a1f"); });
        for (let x = 0; x < W; x += 7) if (Math.sin(t * 3 + x) > 0.9) px(x, 96 + (x % 9), "#ffd9a0");
      } },

     { name: "Northern lights", init() {
        const r = seeded(51); this.stars = Array.from({ length: 70 }, () => [r() * W, r() * 60, r()]);
        this.hills = ridge(53, 70, 6, 3); this.pines = Array.from({ length: 22 }, () => [r() * W, 66 + r() * 10, 3 + r() * 4]);
      },
      draw(t, mx) {
        bands(["#030712", "#06101f", "#0a172b", "#0e1f38"]);
        this.stars.forEach(([x, y, p]) => { if (Math.sin(t * 1.5 + p * 50) > -0.5) px(x, y, "#c9d4ff"); });
        const ac = ["#1fe0a0", "#22c4b0", "#3a8fd0", "#8a5ce0"];
        for (let x = 0; x < W; x++) for (let k = 0; k < 3; k++) {
          const base = 18 + k * 9 + Math.sin(x * 0.04 + t * 0.6 + k * 2) * 8 + Math.sin(x * 0.11 - t * 0.9) * 3;
          const len = 6 + Math.sin(x * 0.07 + t + k) * 4;
          for (let i = 0; i < len; i++) if ((x + i + k) % 2 === 0 || i < 2) px(x, base + i, ac[(k + (i > len * 0.6 ? 1 : 0)) % 4]);
        }
        fillRidge(this.hills, 0, "#05080f");
        this.pines.forEach(([x, y, h]) => { for (let i = 0; i < h * 3; i++) rect(x - (i / 3 | 0), y - h * 3 + i, (i / 3 | 0) * 2 + 1, 1, "#05080f"); });
        rect(0, 80, W, H - 80, "#071224");
        for (let y = 82; y < H; y += 2) for (let x = 0; x < W; x++) {
          const k = (x >> 5) % 3, base = 82 + (60 - (18 + k * 9 + Math.sin(x * 0.04 + t * 0.6 + k * 2) * 8)) * 0.35;
          if (Math.abs(y - base) < 4 && Math.sin(x * 0.5 + t * 3 + y) > 0.2) px(x, y, ac[k]);
          else if (Math.sin(x * 0.3 + t * 1.5 + y * 2) > 0.92) px(x, y, "#1a2c4a");
        }
      } },

    { name: "Cherry blossoms", init() {
        const r = seeded(61); this.petals = Array.from({ length: 70 }, () => [r() * W, r() * H, 0.5 + r(), r() * 6]);
        this.blooms = Array.from({ length: 160 }, () => { const a = r() * 6.28, d = Math.sqrt(r()); return [60 + Math.cos(a) * d * 40, 34 + Math.sin(a) * d * 22, r()]; });
      },
      draw(t, mx) {
        bands(["#fde4ec", "#fbd3e0", "#f8c3d6", "#f3b4cc"]);
        disc(150, 26, 10, "#fff6f0");
        fillRidge(ridge(63, 82, 5, 2), 0, "#d7a3c2");
        rect(0, 92, W, H - 92, "#8fb88a"); rect(0, 92, W, 2, "#a7cc9c");
        rect(57, 40, 6, 54, "#5a3b3b"); rect(48, 52, 10, 3, "#5a3b3b"); rect(62, 46, 12, 3, "#5a3b3b"); rect(54, 88, 12, 4, "#5a3b3b");
        this.blooms.forEach(([x, y, p]) => { const sway = Math.sin(t + y * 0.1) * 0.8; rect(x + sway, y, 3, 2, p > 0.7 ? "#ffd6e6" : p > 0.3 ? "#f49ac1" : "#e2779f"); });
        this.petals.forEach(([x, y, s, p]) => { const Y = wrap(y + t * 6 * s, H), X = wrap(x + t * 10 * s + Math.sin(t * 2 + p) * 4, W); px(X, Y, "#f07aa8"); if (Math.sin(t * 3 + p) > 0) px(X + 1, Y, "#ffc2d9"); });
      } },

    { name: "Coral reef", init() {
        const r = seeded(71); this.bubbles = Array.from({ length: 25 }, () => [r() * W, r() * H, 0.5 + r()]);
        this.fish = Array.from({ length: 7 }, (_, i) => [r() * W, 20 + r() * 55, 0.6 + r(), ["#ff8a3c", "#ffd23c", "#3cd6ff", "#ff5f8a"][i % 4], r() < 0.5 ? 1 : -1]);
        this.kelp = Array.from({ length: 10 }, () => [r() * W, 20 + r() * 30]);
        this.coral = Array.from({ length: 12 }, (_, i) => [i * 17 + r() * 8, ["#ff6f91", "#ff9671", "#c06cff", "#ffc75f"][i % 4], 4 + r() * 6]);
      },
      draw(t, mx) {
        bands(["#0a5c8a", "#0a4f7a", "#09426a", "#08365a", "#072b4a", "#06223c"]);
        for (let i = 0; i < 6; i++) { const x = wrap(i * 40 + t * 4, W + 20) - 10; for (let y = 0; y < 60; y++) if ((y + i) % 3) px(x + y * 0.4, y, "#1a7aa8"); }
        this.kelp.forEach(([x, h]) => { for (let y = 0; y < h; y++) rect(x + Math.sin(t * 1.5 + y * 0.2 + x) * (y * 0.08), H - 8 - y, 2, 1, y % 4 ? "#2f8f4e" : "#3fae5e"); });
        rect(0, H - 9, W, 9, "#c9a86a"); for (let x = 0; x < W; x += 5) px(x, H - 8 + (x % 3), "#e3c78a");
        this.coral.forEach(([x, c, h]) => { rect(x, H - 9 - h, 2, h, c); rect(x - 2, H - 9 - h * 0.7, 2, 2, c); rect(x + 2, H - 9 - h * 0.8, 2, 2, c); disc(x + 1, H - 9 - h, 2, c); });
        this.fish.forEach(([x, y, s, c, d]) => {
          const X = wrap(x + t * 12 * s * d, W + 20) - 10, Y = y + Math.sin(t * 2 + x) * 2;
          rect(X, Y, 6, 3, c); rect(X + 1, Y - 1, 4, 1, c); rect(X + 1, Y + 3, 4, 1, c);
          const tail = d > 0 ? X - 2 : X + 6; rect(tail, Y - 1, 2, 5, c); px(d > 0 ? X + 4 : X + 1, Y + 1, "#06223c");
        });
        this.bubbles.forEach(([x, y, s]) => { const Y = wrap(y - t * 8 * s, H), X = x + Math.sin(t * 2 + y) * 2; px(X, Y, "#bfefff"); });
      } },

    { name: "Lighthouse", init() {
        const r = seeded(81); this.stars = Array.from({ length: 50 }, () => [r() * W, r() * 50, r()]);
      },
      draw(t, mx) {
        bands(["#0c1030", "#141a44", "#1d2558", "#26306b"]);
        this.stars.forEach(([x, y, p]) => { if (Math.sin(t * 2 + p * 30) > -0.4) px(x, y, "#e8ecff"); });
        const lx = 140, ly = 36, a = t * 0.9;
        const dir = Math.cos(a), spread = Math.sin(a);
        if (Math.abs(spread) < 0.98) for (let i = 4; i < 160; i++) { const w = i * 0.18; for (let j = -w; j <= w; j++) { const X = lx + dir * i, Y = ly + j + spread * i * 0.1; if (((X | 0) + (Y | 0)) % 2 === 0) px(X, Y, "#fff3b0"); } }
        rect(0, 70, W, H - 70, "#0d1a3a");
        for (let y = 72; y < H; y += 2) for (let x = 0; x < W; x++) if (Math.sin(x * 0.25 + t * 2 + y * 2) + Math.sin(x * 0.05 - t) > 1.4) px(x, y, "#2b3f7a");
        for (let y = 68; y < 84; y++) { const w = 10 + (y - 68) * 1.6; rect(lx - w + Math.sin(y) * 2, y, w * 2, 1, "#0a0f22"); }
        for (let y = 40; y < 72; y++) { const w = 5 + (y - 40) * 0.12; rect(lx - w, y, w * 2, 1, ((y / 5) | 0) % 2 ? "#e9e6f0" : "#d0434b"); }
        rect(lx - 6, 32, 12, 8, "#2a2f4a"); rect(lx - 4, 33, 8, 6, "#fff3b0"); rect(lx - 7, 29, 14, 3, "#d0434b"); rect(lx - 3, 26, 6, 3, "#d0434b");
      } },

    { name: "Rainy street", init() {
        const r = seeded(91); this.drops = Array.from({ length: 160 }, () => [r() * W, r() * H, 0.7 + r() * 0.6]);
        this.blds = []; let x = 0; while (x < W) { const w = 18 + r() * 20 | 0; this.blds.push([x, w, 30 + r() * 40 | 0, Array.from({ length: 60 }, () => r() < 0.4)]); x += w + 1; }
      },
      draw(t, mx) {
        bands(["#141826", "#1a1f30", "#20263a", "#262d44"]);
        this.blds.forEach(([x, w, h, win]) => { const y = 82 - h; rect(x, y, w, h, "#10131f"); let k = 0; for (let wy = y + 4; wy < 78; wy += 5) for (let wx = x + 3; wx < x + w - 3; wx += 4) if (win[k++ % 60]) rect(wx, wy, 2, 2, "#e8a64a"); });
        rect(0, 82, W, H - 82, "#1b1f2c");
        [[40, "#ff4fa3"], [150, "#4fd8ff"]].forEach(([x, c], i) => {
          rect(x, 50, 2, 32, "#3a3f55"); rect(x - 3, 48, 8, 3, "#3a3f55");
          const on = Math.sin(t * 6 + i * 9) > -0.95; if (on) { rect(x - 2, 51, 6, 1, c); for (let y = 84; y < H; y += 2) if (Math.sin(y + t * 3 + x) > -0.2) rect(x - 3 + Math.sin(t * 4 + y) * 1.5, y, 7, 1, c); }
        });
        rect(84, 60, 26, 7, "#2a1d3a"); if (Math.sin(t * 2) > -0.7) { rect(86, 62, 22, 3, "#ffcf4f"); }
        const cx = wrap(t * 22, W + 40) - 20; rect(cx, 90, 16, 4, "#c0392b"); rect(cx + 3, 87, 9, 3, "#c0392b"); rect(cx + 5, 88, 5, 2, "#7fb3d5"); px(cx + 15, 91, "#fff6c8"); px(cx, 91, "#ff3030");
        for (let y = 95; y < H; y += 2) if (Math.sin(y * 3 + t * 4) > 0) rect(cx, y, 16, 1, "#5a2a2a");
        this.drops.forEach(([x, y, s]) => { const Y = wrap(y + t * 90 * s, H), X = wrap(x - Y * 0.15, W); px(X, Y, "#7d8bb5"); px(X - 0.15, Y - 1, "#4c5677"); });
      } },   

     { name: "Synthwave drive", init() {
        const r = seeded(101); this.stars = Array.from({ length: 40 }, () => [r() * W, r() * 40]);
      },
      draw(t, mx) {
        bands(["#12002a", "#2a0040", "#4a0a5a", "#7a1468", "#b0206c"]);
        this.stars.forEach(([x, y], i) => { if (Math.sin(t * 3 + i) > -0.3) px(x, y, "#ffd6ff"); });
        for (let y = -20; y <= 20; y++) { const w = Math.round(Math.sqrt(400 - y * y)); if (y < 0 || (y % 4) > 1) rect(96 - w, 52 + y, w * 2 + 1, 1, y < -8 ? "#ffe45c" : y < 4 ? "#ff9e45" : "#ff4f8b"); }
        rect(0, 58, W, H - 58, "#14001f");
        for (let i = 0; i < 12; i++) { const z = wrap(i + t * 1.5, 12), y = 58 + z * z * 0.36; rect(0, y, W, 1, "#ff2bd6"); }
        for (let i = -12; i <= 12; i++) { for (let y = 58; y < H; y++) { const x = 96 + i * (y - 56) * 0.9; px(x, y, "#ff2bd6"); } }
        const cx = 96 + Math.sin(t * 0.8) * 10; rect(cx - 9, 96, 18, 4, "#2b2b3a"); rect(cx - 6, 93, 12, 3, "#3b3b52"); rect(cx - 9, 97, 3, 1, "#ff3355"); rect(cx + 6, 97, 3, 1, "#ff3355");
      } },

    { name: "Sky islands", init() {
        const r = seeded(111); this.clouds = Array.from({ length: 8 }, () => [r() * W, 10 + r() * 90, 14 + r() * 20, 0.3 + r() * 0.6]);
        this.isl = [[50, 44, 22], [140, 60, 16], [110, 26, 10]];
      },
      draw(t, mx) {
        bands(["#5ec4ff", "#79d0ff", "#95dbff", "#b3e6ff", "#d2f1ff"]);
        this.clouds.forEach(([x, y, w, s]) => { const X = wrap(x + t * 4 * s, W + 40) - 20; rect(X, y, w, 3, "#ffffff"); rect(X + 3, y - 2, w - 8, 2, "#ffffff"); rect(X + 2, y + 3, w - 4, 1, "#e3f4ff"); });
        this.isl.forEach(([x, y, w], i) => {
          const Y = y + Math.sin(t * 0.8 + i * 2) * 2;
          for (let k = 0; k < w * 0.8; k++) rect(x - w + k * 1.2, Y + 3 + k * 0.5, (w - k * 1.2) * 2, 1, k % 3 ? "#8a5a3c" : "#6e4530");
          rect(x - w, Y, w * 2, 3, "#5fbf4a"); rect(x - w, Y, w * 2, 1, "#86e06a");
          rect(x - w * 0.5, Y - 6, 2, 6, "#6e4530"); disc(x - w * 0.5, Y - 8, 3, "#3e9a3a");
          if (i === 0) { rect(x + w * 0.4, Y - 4, 4, 4, "#e8e0d0"); rect(x + w * 0.4 - 1, Y - 6, 6, 2, "#c0473b"); }
          for (let f = Y + 3; f < H; f++) if (i < 2 && Math.sin(f * 0.8 - t * 10) > -0.6) px(x + w * 0.7 + Math.sin(f * 0.3) * 0.6, f, f % 2 ? "#e6f7ff" : "#9fdcff");
        });
      } },

    { name: "Balloon festival", init() {
        const r = seeded(121); this.b = Array.from({ length: 7 }, (_, i) => [r() * W, r() * H, 5 + r() * 5, ["#ff5d5d", "#ffb34d", "#5dd0ff", "#b07dff", "#5de08a", "#ff7ac2", "#ffe066"][i], 0.4 + r() * 0.5]);
        this.h1 = ridge(123, 88, 5, 2); this.h2 = ridge(125, 98, 4, 2);
      },
      draw(t, mx) {
        bands(["#ffd9a8", "#ffcaa0", "#ffb8a0", "#f6a5a8", "#d895b5"]);
        disc(40, 80, 14, "#fff1c4");
        fillRidge(this.h1, 0, "#8fae6e"); fillRidge(this.h2, 0, "#6c8f52");
        this.b.forEach(([x, y, r, c, s]) => {
          const Y = wrap(y - t * 5 * s, H + 30) - 10, X = x + Math.sin(t * 0.5 + y) * 4;
          disc(X, Y, r, c); for (let k = -r; k <= r; k += 3) rect(X + k, Y - r * 0.6, 1, r * 1.4, "#ffffff55");
          rect(X - 1, Y + r + 1, 1, 3, "#5a3b3b"); rect(X + 1, Y + r + 1, 1, 3, "#5a3b3b"); rect(X - 1, Y + r + 4, 3, 2, "#8a5a3c");
        });
      } },

    { name: "Night train", init() {
        const r = seeded(131); this.stars = Array.from({ length: 60 }, () => [r() * W, r() * 55, r()]);
        this.m = ridge(133, 62, 12, 4);
      },
      draw(t, mx) {
        bands(["#060a1e", "#0b1230", "#111a40", "#18224e"]);
        this.stars.forEach(([x, y, p]) => { if (Math.sin(t * 2 + p * 40) > -0.5) px(x, y, "#dfe6ff"); });
        disc(40, 20, 9, "#f5f0d8");
        fillRidge(this.m, t * 2, "#0d1430");
        rect(0, 80, W, H - 80, "#070b1c");
        for (let x = 0; x < W; x += 12) { rect(x + 1, 74, 2, 34, "#1a2040"); for (let k = 0; k < 6; k++) px(x + 2 + k, 80 + k, "#1a2040"); for (let k = 0; k < 6; k++) px(x + 9 - k, 80 + k, "#1a2040"); }
        rect(0, 72, W, 2, "#2a3058");
        const tx = wrap(t * 26, W + 160) - 120;
        for (let c = 0; c < 5; c++) { const x = tx + c * 24; rect(x, 60, 22, 12, c === 4 ? "#2b3a6b" : "#23305a"); for (let w = 0; w < 4; w++) rect(x + 2 + w * 5, 63, 3, 4, Math.sin(c * 7 + w * 3) > -0.6 ? "#ffd36a" : "#3a4778"); }
        rect(tx + 120, 58, 14, 14, "#2b3a6b"); rect(tx + 132, 64, 4, 8, "#2b3a6b"); px(tx + 135, 66, "#fff3b0");
        for (let i = 0; i < 6; i++) disc(tx + 126 - i * 6 - t % 1 * 6, 52 - i * 2, 2 + i * 0.5, "#3a4570");
      } },

    { name: "Volcano", init() {
        const r = seeded(141); this.embers = Array.from({ length: 60 }, () => [r() * 2 - 1, r(), 0.6 + r()]);
      },
      draw(t, mx) {
        bands(["#1a0608", "#2a0a0c", "#3e1010", "#561a12", "#6e2614"]);
        for (let y = 30; y < H; y++) { const w = 6 + (y - 30) * 1.15; rect(96 - w, y, w * 2, 1, y < 34 ? "#3a1410" : "#241012"); }
        for (let y = 30; y < 70; y++) { const x = 96 + Math.sin(y * 0.3 + t * 2) * (2 + (y - 30) * 0.15); rect(x - 1, y, 3, 1, Math.sin(y + t * 6) > 0 ? "#ff7a1a" : "#ffb02e"); }
        for (let y = 70; y < H; y++) { const x = 96 + Math.sin(y * 0.2) * 6 + (y - 70) * 0.8; rect(x - 2, y, 4, 1, Math.sin(y * 0.5 + t * 4) > 0 ? "#ff5a10" : "#ff9a2a"); }
        disc(96, 28, 6, "#ffcf4a"); disc(96, 26, 3, "#fff2a0");
        this.embers.forEach(([dx, p, s], i) => { const k = wrap(t * 0.4 * s + p, 1), X = 96 + dx * 50 * k, Y = 28 - Math.sin(k * 3.14) * 26 + k * 30; px(X, Y, k < 0.5 ? "#ffe066" : "#ff6a2a"); });
        for (let i = 0; i < 5; i++) { const k = wrap(t * 0.15 + i / 5, 1); disc(96 + Math.sin(i * 3 + t) * 10 * k, 22 - k * 30, 3 + k * 6, "#2a1414"); }
      } },

    { name: "Koi pond", init() {
        const r = seeded(151); this.pads = Array.from({ length: 9 }, () => [r() * W, r() * H, 5 + r() * 5, r() * 6]);
        this.koi = Array.from({ length: 5 }, (_, i) => [r() * 6.28, 20 + r() * 25, 0.3 + r() * 0.4, i % 2 ? "#ff7a2a" : "#f6f2ea", i % 2 ? "#f6f2ea" : "#e0412a", r() < 0.5 ? 1 : -1]);
      },
      draw(t, mx) {
        rect(0, 0, W, H, "#0f4a4a");
        for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 2) if (Math.sin(x * 0.12 + y * 0.2 + t) + Math.sin(y * 0.15 - t * 0.7 + x * 0.05) > 1.5) px(x, y, "#1d6a64");
        this.koi.forEach(([a, rad, s, c1, c2, d]) => {
          const ang = a + t * s * d, X = 96 + Math.cos(ang) * rad * 1.8, Y = 54 + Math.sin(ang) * rad;
          const hx = -Math.sin(ang) * d * 1.8, hy = Math.cos(ang) * d, n = Math.hypot(hx, hy), ux = hx / n, uy = hy / n;
          for (let k = 0; k < 13; k++) { const wig = Math.sin(t * 6 - k * 0.6) * (k * 0.12); const bx = X - ux * k * 1.2 - uy * wig, by = Y - uy * k * 1.2 + ux * wig; const sz = k < 3 ? 3 : k < 9 ? 4 - (k > 6) : 2; rect(bx - sz / 2, by - sz / 2, sz, sz, (k === 3 || k === 4 || k === 8) ? c2 : c1); }
          rect(X - ux * 16 - 1.5, Y - uy * 16 - 1.5, 3, 3, c2);
        });
        this.pads.forEach(([x, y, r, p]) => { const X = x + Math.sin(t * 0.3 + p) * 1.5; disc(X, y, r, "#3f9a4a"); disc(X - 1, y - 1, r - 2, "#55b85a"); rect(X, y - r, 1, r, "#0f4a4a"); if (p > 4) { disc(X + 2, y - 2, 2, "#ffb7d5"); px(X + 2, y - 2, "#fff1a0"); } });
        for (let i = 0; i < 3; i++) { const k = wrap(t * 0.5 + i / 3, 1), rr = k * 14, cx = [40, 150, 100][i], cy = [30, 80, 20][i]; for (let a = 0; a < 6.28; a += 0.15) if (k < 0.85) px(cx + Math.cos(a) * rr * 1.4, cy + Math.sin(a) * rr * 0.7, "#7fc8bf"); }
      } },   

    { name: "Campfire", init() {
        const r = seeded(161); this.stars = Array.from({ length: 70 }, () => [r() * W, r() * 60, r()]);
        this.sparks = Array.from({ length: 30 }, () => [r() * 10 - 5, r(), 0.5 + r()]);
        this.trees = Array.from({ length: 16 }, (_, i) => [i * 13 + r() * 6, 50 + r() * 14, 5 + r() * 4]);
      },
      draw(t, mx) {
        bands(["#05060f", "#080a18", "#0c0f22", "#10142c"]);
        this.stars.forEach(([x, y, p]) => { if (Math.sin(t * 2 + p * 30) > -0.4) px(x, y, p > 0.85 ? "#ffffff" : "#8f98c8"); });
        this.trees.forEach(([x, top, w]) => { for (let y = top; y < 86; y++) { const h = Math.min(w, (y - top) * 0.5) | 0; rect(x - h, y, h * 2 + 1, 1, "#05070d"); } });
        rect(0, 84, W, H - 84, "#0d0a0c");
        const fx = 96, fy = 94, fl = Math.sin(t * 9) * 0.5 + Math.sin(t * 13) * 0.5;
        disc(fx, fy - 2, 26 + fl * 2, "#1a0f0c"); disc(fx, fy - 2, 18 + fl * 2, "#24130e");
        rect(fx - 9, fy + 2, 18, 3, "#4a2c1c"); rect(fx - 7, fy, 14, 2, "#5e3a24");
        for (let y = 0; y < 16; y++) { const w = (16 - y) * 0.45 + Math.sin(t * 12 + y) * 1.2; rect(fx - w + Math.sin(t * 7 + y * 0.6) * (y * 0.15), fy - y, w * 2, 1, y < 4 ? "#ff6a1a" : y < 9 ? "#ffa52e" : "#ffe27a"); }
        this.sparks.forEach(([dx, p, s]) => { const k = wrap(t * 0.5 * s + p, 1); if (k < 0.8) px(fx + dx + Math.sin(t * 3 + p * 9) * k * 8, fy - 14 - k * 50, k < 0.4 ? "#ffd36a" : "#ff7a2a"); });
        for (let y = 0; y < 14; y++) rect(54 - y, 74 + y, y * 2 + 1, 1, y > 10 ? "#5a3e2a" : "#7a5a3a");
        rect(140, 82, 10, 6, "#2a1f1a"); rect(138, 80, 14, 2, "#3a2a20");
      } },

    { name: "Thunderstorm", init() {
        const r = seeded(171); this.drops = Array.from({ length: 180 }, () => [r() * W, r() * H, 0.8 + r() * 0.5]);
        this.clouds = Array.from({ length: 10 }, () => [r() * W, r() * 20, 18 + r() * 20]);
        this.hills = ridge(173, 84, 6, 2); this.bolt = [];
      },
      draw(t, mx) {
        const cyc = wrap(t, 4), flash = cyc < 0.12 || (cyc > 0.2 && cyc < 0.26);
        if (cyc < 0.05 && !this.bolt.length) { const r = seeded((t * 1000) | 0); let x = 40 + r() * 110, y = 18; this.bolt = []; while (y < 84) { this.bolt.push([x, y]); x += (r() - 0.5) * 8; y += 2 + r() * 3; } }
        if (cyc > 0.3) this.bolt = [];
        bands(flash ? ["#6a7090", "#7a80a0", "#8a90b0", "#9aa0c0"] : ["#14161f", "#1a1d29", "#212535", "#282c40"]);
        this.clouds.forEach(([x, y, w]) => { const X = wrap(x + t * 2, W + 40) - 20; disc(X, y, w * 0.4, flash ? "#4a4e66" : "#0c0e16"); });
        if (cyc < 0.3) this.bolt.forEach(([x, y], i) => { const n = this.bolt[i + 1]; if (n) for (let k = 0; k < 4; k++) { const X = x + (n[0] - x) * k / 4, Y = y + (n[1] - y) * k / 4; px(X, Y, "#ffffff"); px(X + 1, Y, "#c9d4ff"); } });
        fillRidge(this.hills, 0, flash ? "#3a4a3a" : "#0d130f");
        rect(150, 66, 2, 20, flash ? "#2a2018" : "#08060a"); disc(151, 64, 7, flash ? "#2d4a2d" : "#0a100c");
        rect(30, 74, 12, 10, flash ? "#5a4a40" : "#110d0d"); for (let i = 0; i < 7; i++) rect(29 + i, 73 - i, 14 - i * 2, 1, flash ? "#6a3a3a" : "#150b0b");
        if (!flash) rect(34, 77, 3, 3, "#ffcf6a");
        this.drops.forEach(([x, y, s]) => { const Y = wrap(y + t * 110 * s, H), X = wrap(x - Y * 0.25, W); px(X, Y, flash ? "#e0e6ff" : "#5a6688"); px(X + 0.25, Y - 1, flash ? "#b0b8d8" : "#3a4460"); });
      } },

    { name: "Lantern festival", init() {
        const r = seeded(181); this.lan = Array.from({ length: 22 }, () => [r() * W, r() * (H + 40), 0.3 + r() * 0.5, 2 + (r() * 2 | 0), r() * 6]);
        this.hills = ridge(183, 74, 5, 2);
      },
      draw(t, mx) {
        bands(["#0a0820", "#130d30", "#1e1240", "#2a1848", "#3a1e4e"]);
        for (let i = 0; i < 40; i++) px((i * 53) % W, (i * 29) % 50, "#a99adf");
        fillRidge(this.hills, 0, "#120c20");
        rect(0, 78, W, H - 78, "#0c0a1c");
        this.lan.forEach(([x, y, s, sz, p]) => {
          const Y = wrap(y - t * 4 * s, H + 40) - 20, X = x + Math.sin(t * 0.6 + p) * 3, glow = Math.sin(t * 4 + p) > -0.6;
          if (Y < 76) { rect(X - sz, Y - sz, sz * 2 + 1, sz * 2 + 2, glow ? "#ffb347" : "#f09a3a"); rect(X - sz + 1, Y - sz + 1, sz * 2 - 1, sz * 2, glow ? "#ffd27a" : "#ffbe5c"); px(X, Y + sz + 1, "#ff7a2a"); }
          const ry = 156 - Y; if (Y < 76 && ry > 79 && ry < H) { if (Math.sin(t * 3 + ry + x) > -0.2) rect(X - sz + Math.sin(t * 2 + ry) * 1.5, ry, sz * 2, 1, "#c97a3a"); }
        });
        rect(70, 84, 22, 2, "#2a1a30"); rect(74, 82, 14, 2, "#3a2440"); px(81, 80, "#ffd27a"); rect(80, 81, 3, 1, "#ffb347");
      } },    
    
  ];

  scenes.forEach(s => s.init());
  let cur = Math.floor(Math.random() * scenes.length), mx = 0, tmx = 0;
  const show = () => { if (label) label.textContent = scenes[cur].name; };
  show();

  cv.addEventListener("click", () => {
    let n; do { n = Math.floor(Math.random() * scenes.length); } while (n === cur);
    cur = n; show(); if (still) scenes[cur].draw(0, 0);
  });

  function frame(ms) {
    mx += (tmx - mx) * 0.08;
    scenes[cur].draw(ms / 1000, mx);
    if (!still) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
