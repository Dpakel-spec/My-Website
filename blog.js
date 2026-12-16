// Draws the daily log from posts.js. You shouldn't need to edit this file.
{
  const list = document.getElementById("log-list");
  const grid = document.getElementById("log-grid");
  const stats = document.getElementById("log-stats");
  const filters = document.getElementById("log-filters");

  // Dates are written as "YYYY-MM-DD"; read them as local calendar days.
  const day = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const key = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

  const posts = (typeof POSTS === "undefined" ? [] : POSTS)
    .filter(p => p && p.date && p.title)
    .sort((a, b) => day(a.date) - day(b.date));
  posts.forEach((p, i) => { p.num = i + 1; p.tags = p.tags || []; });

  // ---- stats: total posts + current streak --------------------------
  const days = new Set(posts.map(p => p.date));
  const today = new Date(); today.setHours(0, 0, 0, 0);
  let streak = 0, d = new Date(today);
  if (!days.has(key(d))) d.setDate(d.getDate() - 1);   // today not posted yet: count from yesterday
  while (days.has(key(d))) { streak++; d.setDate(d.getDate() - 1); }
  stats.innerHTML = "";
  [["Posts", posts.length], ["Streak", streak + (streak === 1 ? " day" : " days")]].forEach(([label, val]) => {
    const s = document.createElement("div"); s.className = "log-stat";
    const v = document.createElement("strong"); v.textContent = val;
    const l = document.createElement("span"); l.textContent = label;
    s.append(v, l); stats.appendChild(s);
  });

  // ---- pixel calendar: last 15 weeks, one square per day --------------
  const WEEKS = 15;
  const start = new Date(today); start.setDate(today.getDate() - today.getDay() - (WEEKS - 1) * 7);
  grid.innerHTML = "";
  for (let i = 0; i < WEEKS * 7; i++) {
    const c = new Date(start); c.setDate(start.getDate() + i);
    const cell = document.createElement("i");
    if (c > today) cell.className = "future";
    else if (days.has(key(c))) { cell.className = "on"; cell.title = key(c); }
    if (key(c) === key(today)) cell.classList.add("today");
    grid.appendChild(cell);
  }

  // ---- tag filters ---------------------------------------------------
  const tags = [...new Set(posts.flatMap(p => p.tags))].sort();
  let active = "all";
  function drawFilters() {
    filters.innerHTML = "";
    ["all", ...tags].forEach(t => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = t;
      if (t === active) b.setAttribute("aria-pressed", "true");
      b.addEventListener("click", () => { active = t; drawFilters(); drawPosts(); });
      filters.appendChild(b);
    });
  }

  // ---- posts, newest first -------------------------------------------
  function drawPosts() {
    list.innerHTML = "";
    const shown = posts.slice().reverse().filter(p => active === "all" || p.tags.includes(active));
    if (!shown.length) {
      const e = document.createElement("p"); e.className = "log-empty";
      e.textContent = posts.length ? "No posts with that tag yet." : "No posts yet. Day one starts soon.";
      list.appendChild(e); return;
    }
    shown.forEach(p => {
      const a = document.createElement("article"); a.className = "log-post"; a.id = "day-" + p.num;
      const meta = document.createElement("div"); meta.className = "log-meta";
      const dd = day(p.date);
      const n = document.createElement("span"); n.className = "log-day"; n.textContent = "DAY " + String(p.num).padStart(3, "0");
      const dt = document.createElement("time"); dt.dateTime = p.date; dt.textContent = MON[dd.getMonth()] + " " + dd.getDate() + ", " + dd.getFullYear();
      meta.append(n, dt);
      const h = document.createElement("h2"); h.textContent = p.title;
      const body = document.createElement("div"); body.className = "log-body";
      String(p.body || "").trim().split(/\n\s*\n/).forEach(par => {
        const para = document.createElement("p"); para.textContent = par.trim(); body.appendChild(para);
      });
      const tg = document.createElement("div"); tg.className = "log-tags";
      p.tags.forEach(t => { const s = document.createElement("span"); s.textContent = "#" + t; tg.appendChild(s); });
      a.append(meta, h, body, tg);
      list.appendChild(a);
    });
  }

  drawFilters();
  drawPosts();
}
