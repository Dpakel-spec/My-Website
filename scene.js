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
  ];

  scenes.forEach(s => s.init());
  let cur = Math.floor(Math.random() * scenes.length), mx = 0, tmx = 0;
  const show = () => { if (label) label.textContent = scenes[cur].name; };
  show();

  cv.addEventListener("click", () => {
    let n; do { n = Math.floor(Math.random() * scenes.length); } while (n === cur);
    cur = n; show(); if (still) scenes[cur].draw(0, 0);
  });
  cv.addEventListener("pointermove", e => { const b = cv.getBoundingClientRect(); tmx = ((e.clientX - b.left) / b.width - 0.5) * 2; });
  cv.addEventListener("pointerleave", () => { tmx = 0; });

  function frame(ms) {
    mx += (tmx - mx) * 0.08;
    scenes[cur].draw(ms / 1000, mx);
    if (!still) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
