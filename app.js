(function () {
  "use strict";

  const STORE_KEY = "prepzy-dashboard:v1";
  const THEME_KEY = "prepzy-dashboard:theme";
  const TOKEN_KEY = "prepzy-dashboard:stats-token";
  const DAY = 864e5;
  const STATUS = {
    todo: { label: "À faire", badge: "badge-outline" },
    doing: { label: "En cours", badge: "badge-secondary" },
    waiting: { label: "En attente", badge: "badge-waiting" },
    done: { label: "Fait", badge: "badge-done" }
  };
  const CYCLE = ["todo", "doing", "waiting"];
  const SECTION_ICONS = { admin: "briefcase", play: "smartphone", design: "palette", tech: "code", legal: "scale", marketing: "megaphone", launch: "rocket" };
  const config = window.PREPZY_CONFIG || {};

  const $ = (sel, root = document) => root.querySelector(sel);
  const view = $("#view");

  // ---------- Utilitaires ----------
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = (name, cls = "") => `<svg class="i ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const pct = (done, total) => (total ? Math.round((done / total) * 100) : 0);
  const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;
  const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : null);
  const secIcon = (id) => SECTION_ICONS[id] || "folder";
  const fmtDay = (d) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  const fmtDate = (iso) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };

  function relTime(iso) {
    if (!iso) return null;
    const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    if (min < 1) return "à l'instant";
    if (min < 60) return `il y a ${min} min`;
    const h = Math.round(min / 60);
    if (h < 24) return `il y a ${h} h`;
    const d = Math.round(h / 24);
    if (d === 1) return "hier";
    if (d < 30) return `il y a ${d} jours`;
    return fmtDate(iso);
  }

  // ---------- État ----------
  function fromSeed() {
    const seed = window.PREPZY_SEED || { sections: [] };
    const now = new Date().toISOString();
    return {
      version: 1, createdAt: now, updatedAt: now, lastExportAt: null,
      seedVersion: seed.version || 0, removedSeedIds: [],
      sections: seed.sections.map((s) => ({
        id: s.id, title: s.title, description: s.description || "",
        tasks: s.tasks.map((t) => normalizeTask(t, now))
      }))
    };
  }

  function normalizeTask(t, now) {
    const status = STATUS[t.status] ? t.status : t.done ? "done" : "todo";
    return {
      id: t.id || uid(),
      title: String(t.title || "Sans titre"),
      status,
      focus: !!t.focus,
      note: t.note ? String(t.note) : "",
      link: safeUrl(t.link) || "",
      deadline: t.deadline && /^\d{4}-\d{2}-\d{2}$/.test(t.deadline) ? t.deadline : "",
      createdAt: t.createdAt || now,
      doneAt: status === "done" ? t.doneAt || null : null
    };
  }

  function isValidState(s) {
    return s && Array.isArray(s.sections) && s.sections.every((sec) =>
      sec && typeof sec.id === "string" && typeof sec.title === "string" && Array.isArray(sec.tasks) &&
      sec.tasks.every((t) => t && typeof t.title === "string"));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) { const s = JSON.parse(raw); if (isValidState(s)) return s; }
    } catch (e) { /* illisible : liste de départ */ }
    return fromSeed();
  }

  // Synchronisation avec la liste de départ (data.js).
  // Quand sa « version » augmente, on applique ses changements à l'état du navigateur :
  // nouvelles rubriques et tâches, nouveaux statuts, drapeaux, notes.
  // On ne décoche jamais une tâche faite, on ne touche pas aux tâches ajoutées à la main,
  // et une tâche de la liste supprimée dans le navigateur n'est pas remise.
  const normTitle = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
  const seedIds = () => new Set((window.PREPZY_SEED?.sections || []).flatMap((sec) => sec.tasks.map((t) => t.id).filter(Boolean)));
  function syncSeed(s) {
    const seed = window.PREPZY_SEED;
    if (!seed || !seed.version || (s.seedVersion || 0) >= seed.version) return 0;
    const now = new Date().toISOString();
    const removed = new Set(s.removedSeedIds || []);
    const everything = () => s.sections.flatMap((sec) => sec.tasks.map((t) => ({ sec, t })));
    let changes = 0;
    seed.sections.forEach((ss, si) => {
      let sec = s.sections.find((x) => x.id === ss.id);
      if (!sec) {
        sec = { id: ss.id, title: ss.title, description: ss.description || "", tasks: [] };
        s.sections.splice(Math.min(si, s.sections.length), 0, sec);
        changes++;
      } else {
        sec.title = ss.title;
        if (ss.description) sec.description = ss.description;
      }
      ss.tasks.forEach((st) => {
        if (!st.id) return;
        const keys = [st.title, ...(st.was || [])].map(normTitle);
        const hit = everything().find((x) => x.t.id === st.id) || everything().find((x) => keys.includes(normTitle(x.t.title)));
        if (!hit) {
          if (removed.has(st.id)) return;
          sec.tasks.push(normalizeTask(st, now));
          changes++;
          return;
        }
        const t = hit.t;
        t.id = st.id;
        if (t.title !== st.title) { t.title = st.title; changes++; }
        const target = STATUS[st.status] ? st.status : "todo";
        if (t.status !== target && t.status !== "done") {
          t.status = target;
          if (target === "done") { t.doneAt = st.doneAt || now; t.focus = false; }
          changes++;
        }
        if (t.status !== "done" && t.focus !== !!st.focus) { t.focus = !!st.focus; changes++; }
        if (st.note !== undefined && (st.note || "") !== t.note) { t.note = st.note || ""; changes++; }
        if (st.link && !t.link) t.link = safeUrl(st.link) || "";
        if (st.deadline && !t.deadline) t.deadline = st.deadline;
      });
    });
    s.seedVersion = seed.version;
    return changes;
  }

  let state = load();
  const seedBefore = state.seedVersion;
  const seedChanges = syncSeed(state);
  let storageOk = true;

  function save() {
    state.updatedAt = new Date().toISOString();
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); storageOk = true; }
    catch (e) { storageOk = false; }
    render();
  }

  function findTask(id) {
    for (const sec of state.sections) {
      const i = sec.tasks.findIndex((t) => t.id === id);
      if (i >= 0) return { sec, task: sec.tasks[i], index: i };
    }
    return null;
  }
  function stats(tasks) {
    const total = tasks.length;
    const done = tasks.filter((t) => t.status === "done").length;
    return { total, done, pct: pct(done, total) };
  }
  const allTasks = () => state.sections.flatMap((s) => s.tasks.map((t) => ({ ...t, sectionId: s.id, sectionTitle: s.title })));

  function nextActions() {
    const open = allTasks().filter((t) => t.status !== "done");
    const rank = { doing: 0, todo: 1, waiting: 2 };
    const now = open.filter((t) => t.focus && t.status !== "waiting").sort((a, b) => rank[a.status] - rank[b.status]);
    const waiting = open.filter((t) => t.status === "waiting");
    const later = [];
    for (const sec of state.sections) {
      const t = sec.tasks.find((x) => x.status !== "done" && x.status !== "waiting" && !x.focus);
      if (t) later.push({ ...t, sectionId: sec.id, sectionTitle: sec.title });
    }
    return { now, waiting, later };
  }

  // Historique reconstruit à partir des dates de création et de fin des tâches.
  function history(days) {
    const createdBase = new Date(state.createdAt).getTime() + 60000;
    const tasks = allTasks();
    const today = startOfDay(new Date());
    const rows = [];
    for (let i = days - 1; i >= 0; i--) {
      const day = new Date(today.getTime() - i * DAY);
      const end = day.getTime() + DAY - 1;
      let done = 0, total = 0;
      for (const t of tasks) {
        const created = new Date(t.createdAt).getTime();
        if (created > end && created > createdBase) continue;
        total++;
        if (t.status === "done" && (!t.doneAt || new Date(t.doneAt).getTime() <= end)) done++;
      }
      rows.push({ date: day, done, open: total - done, total });
    }
    return rows;
  }
  const doneBetween = (from, to) => allTasks().filter((t) => t.doneAt && new Date(t.doneAt).getTime() > from && new Date(t.doneAt).getTime() <= to).length;
  const growth = (a, b) => (a ? ((b - a) / a) * 100 : b ? 100 : 0);

  // ---------- Actions ----------
  function toggleDone(id) {
    const f = findTask(id); if (!f) return;
    if (f.task.status === "done") { f.task.status = "todo"; f.task.doneAt = null; }
    else { f.task.status = "done"; f.task.doneAt = new Date().toISOString(); f.task.focus = false; }
    save();
  }
  function cycleStatus(id) {
    const f = findTask(id); if (!f || f.task.status === "done") return;
    f.task.status = CYCLE[(CYCLE.indexOf(f.task.status) + 1) % CYCLE.length];
    save();
  }
  function toggleFocus(id) {
    const f = findTask(id); if (!f) return;
    f.task.focus = !f.task.focus;
    save();
  }
  function removeTask(id) {
    const f = findTask(id); if (!f) return;
    const { sec, task, index } = f;
    sec.tasks.splice(index, 1);
    const fromSeedList = seedIds().has(task.id);
    if (fromSeedList) state.removedSeedIds = [...new Set([...(state.removedSeedIds || []), task.id])];
    save();
    toast("Tâche supprimée", "Annuler", () => {
      const s = state.sections.find((x) => x.id === sec.id);
      if (fromSeedList) state.removedSeedIds = (state.removedSeedIds || []).filter((x) => x !== task.id);
      if (s) { s.tasks.splice(Math.min(index, s.tasks.length), 0, task); save(); }
    });
  }
  function addTask(sectionId, title) {
    const sec = state.sections.find((s) => s.id === sectionId);
    title = title.trim();
    if (!sec || !title) return false;
    sec.tasks.push(normalizeTask({ title, status: "todo" }, new Date().toISOString()));
    save();
    return true;
  }
  function renameTask(id, title) {
    const f = findTask(id); title = (title || "").trim();
    if (!f || !title || title === f.task.title) { render(); return; }
    f.task.title = title;
    save();
  }
  function setDeadline(id, date) {
    const f = findTask(id); if (!f) return;
    f.task.deadline = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "";
    save();
  }

  function promptDeadline(btn) {
    const id = btn.dataset.id;
    const val = btn.dataset.val || "";
    const inp = document.createElement("input");
    inp.type = "date";
    inp.className = "deadline-input";
    inp.value = val;
    btn.replaceWith(inp);
    inp.focus();
    inp.showPicker && inp.showPicker();
    let done = false;
    const finish = () => { if (done) return; done = true; setDeadline(id, inp.value); };
    inp.addEventListener("change", finish);
    inp.addEventListener("blur", finish);
    inp.addEventListener("keydown", (e) => { if (e.key === "Escape") { done = true; render(); } });
  }

  function exportJson() {
    state.lastExportAt = new Date().toISOString();
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    const d = new Date();
    a.href = URL.createObjectURL(blob);
    a.download = `prepzy-dashboard-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    save();
    toast("Sauvegarde exportée");
  }

  function importJson(file) {
    const reader = new FileReader();
    reader.onload = () => {
      let data;
      try { data = JSON.parse(reader.result); } catch (e) { toast("Ce fichier n'est pas un JSON valide."); return; }
      if (!isValidState(data)) { toast("Ce fichier ne ressemble pas à une sauvegarde du tableau de bord."); return; }
      const n = data.sections.reduce((acc, s) => acc + s.tasks.length, 0);
      if (!confirm(`Remplacer l'état actuel par cette sauvegarde (${plural(data.sections.length, "rubrique", "rubriques")}, ${plural(n, "tâche", "tâches")}) ?`)) return;
      const now = new Date().toISOString();
      const previous = state;
      state = {
        version: 1, createdAt: data.createdAt || now, updatedAt: now, lastExportAt: data.lastExportAt || null,
        seedVersion: data.seedVersion || 0, removedSeedIds: Array.isArray(data.removedSeedIds) ? data.removedSeedIds : [],
        sections: data.sections.map((s) => ({
          id: String(s.id), title: String(s.title), description: String(s.description || ""),
          tasks: s.tasks.map((t) => normalizeTask(t, now))
        }))
      };
      syncSeed(state);
      save();
      toast("Sauvegarde importée", "Annuler", () => { state = previous; save(); });
    };
    reader.readAsText(file);
  }

  function resetToSeed() {
    if (!confirm("Rétablir la liste de départ ? Tes cases cochées et tes tâches ajoutées seront remplacées. Pense à exporter avant si besoin.")) return;
    const previous = state;
    state = fromSeed();
    save();
    toast("Liste de départ rétablie", "Annuler", () => { state = previous; save(); });
  }

  function toggleTheme() {
    const dark = !document.documentElement.classList.contains("dark");
    // Comme next-themes (disableTransitionOnChange) : pas de transition pendant le changement.
    const css = document.createElement("style");
    css.textContent = "*,*::before,*::after{transition:none!important}";
    document.head.appendChild(css);
    document.documentElement.classList.toggle("dark", dark);
    void getComputedStyle(document.body).opacity;
    setTimeout(() => css.remove(), 1);
    try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (e) {}
    updateThemeLabel();
  }
  function updateThemeLabel() {
    $("#theme-label").textContent = document.documentElement.classList.contains("dark") ? "Thème clair" : "Thème sombre";
  }

  // ---------- Toasts ----------
  function toast(message, actionLabel, action) {
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `<span>${esc(message)}</span>${actionLabel ? `<button type="button">${esc(actionLabel)}</button>` : ""}`;
    $("#toasts").appendChild(el);
    const close = () => el.remove();
    if (actionLabel) el.querySelector("button").addEventListener("click", () => { action(); close(); });
    setTimeout(close, actionLabel ? 6000 : 3000);
  }

  // ---------- Fragments ----------
  function delta(value, { badge = false, suffix = "%", trend = false } = {}) {
    const dir = value > 0 ? "up" : value < 0 ? "down" : "";
    const ic = !value ? "minus" : trend ? (value > 0 ? "trend-up" : "trend-down") : value > 0 ? "chev-up" : "chev-down";
    const txt = `${Math.abs(value).toLocaleString("fr-FR", { minimumFractionDigits: suffix === "%" ? 1 : 0, maximumFractionDigits: suffix === "%" ? 1 : 0 })}${suffix === "%" ? " %" : suffix}`;
    return `<span class="${badge ? "delta-badge" : "delta"} ${dir}">${icon(ic)}<span>${txt}</span></span>`;
  }
  const statusBadge = (t, clickable = true) => {
    const s = STATUS[t.status];
    if (!clickable || t.status === "done") return `<span class="badge ${s.badge}">${s.label}</span>`;
    return `<button type="button" class="badge ${s.badge}" data-act="cycle" data-id="${t.id}" title="Changer le statut : à faire, en cours, en attente">${s.label}</button>`;
  };
  const progress = (v) => `<div class="progress"><span style="width:${v}%"></span></div>`;

  function statCell(label, valueHtml, deltaHtml, pending = false) {
    return `<div class="cell stat">
      <div class="cell-head"><span class="stat-label">${label}</span>${deltaHtml || ""}</div>
      <p class="stat-value ${pending ? "pending" : ""}">${valueHtml}</p>
    </div>`;
  }

  function deadlineBadge(deadline) {
    if (!deadline) return "";
    const d = new Date(deadline + "T00:00:00");
    const today = startOfDay(new Date());
    const diff = Math.round((d - today) / DAY);
    const label = d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
    if (diff < 0) return `<span class="badge badge-destructive" title="En retard de ${Math.abs(diff)} jour(s)">${icon("flag")}${label}</span>`;
    if (diff === 0) return `<span class="badge badge-waiting" title="Échéance aujourd'hui">${icon("flag")}Aujourd'hui</span>`;
    if (diff <= 3) return `<span class="badge badge-waiting" title="Dans ${diff} jour(s)">${icon("flag")}${label}</span>`;
    return `<span class="badge badge-outline" title="Échéance le ${label}">${icon("flag")}${label}</span>`;
  }

  function taskRow(t, opts = {}) {
    const link = safeUrl(t.link);
    const sub = [];
    if (t.note) sub.push(`<span>${esc(t.note)}</span>`);
    if (link) sub.push(`<a href="${esc(link)}" target="_blank" rel="noopener noreferrer">${icon("external")}${esc(new URL(link).hostname.replace(/^www\./, ""))}</a>`);
    if (t.deadline && t.status !== "done") sub.push(deadlineBadge(t.deadline));
    if (t.status === "done" && t.doneAt) sub.push(`<span>Fait ${esc(relTime(t.doneAt))}</span>`);
    return `<tr class="row ${t.status === "done" ? "is-done" : ""}" data-id="${t.id}">
      <td class="pl-6 w-check"><button type="button" class="check" data-act="done" data-id="${t.id}" role="checkbox" aria-checked="${t.status === "done"}" aria-label="${t.status === "done" ? "Décocher" : "Cocher"} « ${esc(t.title)} »">${icon("check")}</button></td>
      <td>
        <div class="task-title" data-act="edit" data-id="${t.id}" title="Cliquer pour renommer">${esc(t.title)}</div>
        ${sub.length ? `<div class="task-sub">${sub.join("")}</div>` : ""}
      </td>
      ${opts.showSection ? `<td class="nowrap muted hide-sm"><a href="#/rubrique/${esc(t.sectionId)}">${esc(t.sectionTitle)}</a></td>` : ""}
      <td class="text-right nowrap">${statusBadge(t)}</td>
      <td class="pr-6 text-right nowrap w-check">
        <span class="row-actions">
          ${t.status !== "done" ? `<button type="button" class="icon-btn ${t.deadline ? "on" : "reveal"}" data-act="deadline" data-id="${t.id}" data-val="${t.deadline || ""}" title="${t.deadline ? "Modifier l'échéance" : "Ajouter une échéance"}">${icon("calendar")}</button>` : ""}
          ${t.status !== "done" ? `<button type="button" class="icon-btn ${t.focus ? "on" : "reveal"}" data-act="focus" data-id="${t.id}" title="${t.focus ? "Retirer des prochaines actions" : "Ajouter aux prochaines actions"}" aria-pressed="${t.focus}">${icon("flag")}</button>` : ""}
          ${opts.noDelete ? "" : `<button type="button" class="icon-btn danger reveal" data-act="delete" data-id="${t.id}" title="Supprimer">${icon("trash")}</button>`}
        </span>
      </td>
    </tr>`;
  }

  function taskTable(tasks, opts = {}) {
    if (!tasks.length) return `<div class="empty"><strong>${opts.emptyTitle || "Aucune tâche."}</strong>${opts.emptyText || ""}</div>`;
    return `<div class="table-wrap"><table>
      <caption class="sr-only">${esc(opts.caption || "Tâches")}</caption>
      <thead><tr>
        <th class="pl-6 w-check"><span class="sr-only">Fait</span></th>
        <th>Tâche</th>
        ${opts.showSection ? `<th class="hide-sm">Rubrique</th>` : ""}
        <th class="text-right">Statut</th>
        <th class="pr-6 text-right"><span class="sr-only">Actions</span></th>
      </tr></thead>
      <tbody>${tasks.map((t) => taskRow(t, opts)).join("")}</tbody>
    </table></div>`;
  }

  // ---------- Graphique en aires empilées (sales-chart) ----------
  const charts = {};
  function chartCell({ key, title, desc, badgeHtml, period, series }) {
    return `<div class="cell span-3">
      <div class="cell-head-row">
        <div style="min-width:0;display:grid;gap:8px">
          <div class="cell-title-row"><h2 class="cell-title">${title}</h2>${badgeHtml || ""}</div>
          <p class="cell-desc">${desc}</p>
        </div>
        <select class="select" data-period="${key}" aria-label="Période du graphique">
          <option value="7" ${period === 7 ? "selected" : ""}>7 derniers jours</option>
          <option value="30" ${period === 30 ? "selected" : ""}>30 derniers jours</option>
        </select>
      </div>
      <div class="chart-wrap" data-chart="${key}">
        <svg class="chart" role="img" aria-label="${esc(title)}"></svg>
        <div class="chart-tooltip" hidden></div>
      </div>
      <div class="chart-legend">${series.map((s) => `<span><i style="background:${s.color}"></i>${s.label}</span>`).join("")}</div>
    </div>`;
  }

  function drawChart(key) {
    const c = charts[key]; if (!c) return;
    const wrap = view.querySelector(`[data-chart="${key}"]`); if (!wrap) return;
    const svg = wrap.querySelector("svg");
    const tip = wrap.querySelector(".chart-tooltip");
    const W = svg.clientWidth, H = svg.clientHeight;
    if (!W || !H) return;
    const rows = c.rows, series = c.series;
    const m = { l: 16, r: 16, t: 8, b: 30 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const totals = rows.map((r) => series.reduce((a, s) => a + r[s.key], 0));
    const rawMax = Math.max(1, ...totals);
    const step = niceStep(rawMax / 4);
    const yMax = Math.ceil(rawMax / step) * step;
    const x = (i) => m.l + (rows.length === 1 ? iw / 2 : (i / (rows.length - 1)) * iw);
    const y = (v) => m.t + ih - (v / yMax) * ih;
    const uidp = `c-${key}`;

    // Empilement : la première série est en bas.
    let base = rows.map(() => 0);
    const layers = series.map((s) => {
      const top = rows.map((r, i) => base[i] + r[s.key]);
      const line = top.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(2)},${y(v).toFixed(2)}`).join("");
      const area = line + base.slice().reverse().map((v, j) => `L${x(rows.length - 1 - j).toFixed(2)},${y(v).toFixed(2)}`).join("") + "Z";
      base = top;
      return { s, line, area, top };
    });

    let grid = "";
    for (let v = 0; v <= yMax + 1e-9; v += step) grid += `<line class="grid-line" x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}"/>`;

    // Graduations : toutes sur 7 jours, espacées sur 30 (preserveStartEnd).
    const minGap = rows.length > 8 ? 56 : iw / Math.max(1, rows.length - 1) < 48 ? 48 : 0;
    let ticks = "", lastX = -Infinity;
    rows.forEach((r, i) => {
      const px = x(i);
      const isLast = i === rows.length - 1;
      if (i === 0 || isLast || px - lastX >= minGap) {
        if (isLast && px - lastX < minGap && i !== 0) return;
        ticks += `<text class="tick" x="${px}" y="${H - m.b + 20}" text-anchor="${i === 0 && minGap ? "start" : isLast && minGap ? "end" : "middle"}">${esc(fmtDay(r.date))}</text>`;
        lastX = px;
      }
    });

    const defs = `<defs>
      <linearGradient id="${uidp}-mask-grad" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0%" stop-color="black"/><stop offset="28%" stop-color="white" stop-opacity=".55"/>
        <stop offset="50%" stop-color="white"/><stop offset="72%" stop-color="white" stop-opacity=".55"/><stop offset="100%" stop-color="black"/>
      </linearGradient>
      <mask id="${uidp}-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
        <rect class="glow" x="-9999" y="0" width="520" height="${H}" fill="url(#${uidp}-mask-grad)"/>
      </mask>
      ${series.map((s, i) => `<linearGradient id="${uidp}-g${i}" x1="0" x2="0" y1="0" y2="1"><stop offset="5%" stop-color="${s.color}" stop-opacity=".4"/><stop offset="95%" stop-color="${s.color}" stop-opacity="0"/></linearGradient>`).join("")}
    </defs>`;

    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = `${defs}<g>${grid}</g>${ticks}
      <line class="cursor" x1="0" x2="0" y1="${m.t}" y2="${m.t + ih}" visibility="hidden"/>
      <g class="areas">${layers.map((L, i) => `<path d="${L.area}" fill="url(#${uidp}-g${i})" fill-opacity=".4"/><path d="${L.line}" fill="none" stroke="${L.s.color}" stroke-width="1"/>`).join("")}</g>
      <g class="dots" visibility="hidden">${layers.map((L) => `<circle r="4" fill="${L.s.color}" stroke="var(--background)" stroke-width="2"/>`).join("")}</g>
      <rect x="${m.l}" y="${m.t}" width="${iw}" height="${ih}" fill="transparent" class="hit"/>`;

    const areas = svg.querySelector(".areas"), cursor = svg.querySelector(".cursor"), dots = svg.querySelector(".dots"), glow = svg.querySelector(".glow");
    const hit = svg.querySelector(".hit");
    const leave = () => {
      areas.removeAttribute("mask"); cursor.setAttribute("visibility", "hidden"); dots.setAttribute("visibility", "hidden"); tip.hidden = true;
    };
    hit.addEventListener("mouseleave", leave);
    hit.addEventListener("mousemove", (e) => {
      const rect = svg.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const i = Math.max(0, Math.min(rows.length - 1, Math.round(((mx - m.l) / (iw || 1)) * (rows.length - 1))));
      const px = x(i);
      glow.setAttribute("x", mx - 260);
      areas.setAttribute("mask", `url(#${uidp}-mask)`);
      cursor.setAttribute("x1", px); cursor.setAttribute("x2", px); cursor.setAttribute("visibility", "visible");
      dots.setAttribute("visibility", "visible");
      [...dots.children].forEach((d, j) => { d.setAttribute("cx", px); d.setAttribute("cy", y(layers[j].top[i])); });
      tip.innerHTML = `<div class="t-label">${esc(rows[i].date.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "long" }))}</div>` +
        series.slice().reverse().map((s) => `<div class="t-row"><span class="t-dot" style="background:${s.color}"></span><span class="t-name">${s.label}</span><span class="t-val">${esc(s.format ? s.format(rows[i][s.key]) : rows[i][s.key])}</span></div>`).join("");
      tip.hidden = false;
      const tw = tip.offsetWidth, th = tip.offsetHeight;
      let tx = px + 12 + 12; if (tx + tw > W + 12) tx = px - tw;
      tip.style.transform = `translate(${tx}px, ${Math.max(0, m.t + ih / 2 - th / 2)}px)`;
    });
  }
  function niceStep(raw) {
    const p = Math.pow(10, Math.floor(Math.log10(raw || 1)));
    const n = raw / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
  }

  // ---------- Vues ----------
  const periods = { progress: 7, sales: 7 };

  function viewOverview() {
    const all = allTasks();
    const tot = stats(all);
    const now = Date.now();
    const rows7 = history(8);
    const weekAgo = rows7[0];
    const pctWeekAgo = pct(weekAgo.done, weekAgo.total);
    const thisWeek = doneBetween(now - 7 * DAY, now);
    const lastWeek = doneBetween(now - 14 * DAY, now - 7 * DAY);
    const na = nextActions();
    const list = [...na.now, ...na.waiting, ...na.later].slice(0, 8);

    const rows = history(periods.progress);
    charts.progress = {
      rows,
      series: [
        { key: "done", label: "Faites", color: "var(--chart-3)" },
        { key: "open", label: "Restantes", color: "var(--chart-2)" }
      ]
    };
    const g = growth(rows[0].done, rows[rows.length - 1].done);

    const projectAge = Math.max(1, Math.round((Date.now() - new Date(state.createdAt).getTime()) / DAY));
    const velocity = tot.done > 0 ? (projectAge / tot.done).toFixed(1) : "—";

    return `
      <div class="page-title">
        <h1>Content de te revoir, Robin !</h1>
        <p>jour ${projectAge} du projet Prepzy — on avance.</p>
      </div>
      <div class="board"><div class="board-grid">
        ${statCell("Avancement total", `${tot.pct} %`, delta(tot.pct - pctWeekAgo, { suffix: " pts" }))}
        ${statCell("Tâches faites", `${tot.done}<small>/ ${tot.total}</small>`, delta(growth(weekAgo.done, tot.done)))}
        ${statCell("Cochées cette semaine", `${thisWeek}`, delta(growth(lastWeek, thisWeek)))}

        ${chartCell({
          key: "progress", title: "Avancement", period: periods.progress, series: charts.progress.series,
          badgeHtml: delta(g, { badge: true, trend: true }),
          desc: `Tâches faites et restantes, ${periods.progress} derniers jours.`
        })}

        <div class="cell cell-pb0 span-3">
          <div class="cell-head-row">
            <div style="display:grid;gap:4px"><h2 class="cell-title">À faire maintenant</h2><p class="cell-desc">Les tâches marquées d'un drapeau, ce qui attend un tiers, puis la suite de chaque rubrique.</p></div>
            <a class="btn btn-outline btn-sm" href="#/actions">Tout voir ${icon("arrow")}</a>
          </div>
          <div class="cell-body-flush">${taskTable(list, { showSection: true, noDelete: true, caption: "Prochaines actions", emptyTitle: "Tout est coché.", emptyText: "Prepzy est prête à partir." })}</div>
        </div>

        ${(() => {
          const deadlines = allTasks().filter((t) => t.deadline && t.status !== "done")
            .sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 5);
          if (!deadlines.length) return "";
          return `<div class="cell cell-pb0 span-3">
            <div class="cell-head"><h2 class="cell-title">${icon("calendar")} Prochaines échéances</h2><p class="cell-desc">Tâches avec une date limite.</p></div>
            <div class="cell-body-flush">${taskTable(deadlines, { showSection: true, noDelete: true, caption: "Échéances" })}</div>
          </div>`;
        })()}

        <div class="cell cell-pb0 span-3">
          <div class="cell-head"><h2 class="cell-title">Rubriques</h2><p class="cell-desc">Avancement de chaque grand chantier.</p></div>
          <div class="table-wrap"><table>
            <caption class="sr-only">Avancement par rubrique</caption>
            <thead><tr><th class="pl-6">Rubrique</th><th class="hide-sm">Progression</th><th class="text-right">Faites</th><th class="pr-6 text-right">%</th></tr></thead>
            <tbody>${state.sections.map((s) => { const st = stats(s.tasks); return `
              <tr class="row" data-href="#/rubrique/${esc(s.id)}" style="cursor:pointer">
                <td class="pl-6"><a href="#/rubrique/${esc(s.id)}" style="display:inline-flex;align-items:center;gap:8px;font-weight:500">${icon(secIcon(s.id), "muted")}${esc(s.title)}</a></td>
                <td class="hide-sm" style="width:34%">${progress(st.pct)}</td>
                <td class="text-right muted tabular">${st.done} / ${st.total}</td>
                <td class="pr-6 text-right tabular">${st.pct === 100 ? `<span class="badge badge-done">${st.pct} %</span>` : `${st.pct} %`}</td>
              </tr>`; }).join("")}</tbody>
          </table></div>
        </div>
      </div></div>`;
  }

  function viewActions() {
    const na = nextActions();
    return `
      <div class="page-title"><h1>Prochaines actions</h1><p>ce qui compte maintenant.</p></div>
      <div class="board"><div class="board-grid">
        ${statCell("À faire maintenant", `${na.now.length}`, "")}
        ${statCell("En attente d'un tiers", `${na.waiting.length}`, "")}
        ${statCell("Ensuite", `${na.later.length}`, "")}
        <div class="cell cell-pb0 span-3">
          <div class="cell-head"><h2 class="cell-title">À faire maintenant</h2><p class="cell-desc">Les tâches marquées d'un drapeau. Le drapeau d'une tâche l'ajoute ou la retire d'ici.</p></div>
          ${taskTable(na.now, { showSection: true, noDelete: true, caption: "À faire maintenant", emptyTitle: "Aucune tâche marquée.", emptyText: "Clique sur le drapeau d'une tâche pour la mettre ici." })}
        </div>
        ${na.waiting.length ? `<div class="cell cell-pb0 span-3">
          <div class="cell-head"><h2 class="cell-title">En attente d'un tiers</h2><p class="cell-desc">Bloquées par quelqu'un d'autre : à relancer si ça traîne.</p></div>
          ${taskTable(na.waiting, { showSection: true, noDelete: true, caption: "En attente" })}
        </div>` : ""}
        <div class="cell cell-pb0 span-3">
          <div class="cell-head"><h2 class="cell-title">Ensuite</h2><p class="cell-desc">La première tâche ouverte de chaque rubrique.</p></div>
          ${taskTable(na.later, { showSection: true, noDelete: true, caption: "Ensuite", emptyTitle: "Rien d'autre pour l'instant." })}
        </div>
      </div></div>`;
  }

  let sectionFilter = "all";
  function viewSection(id) {
    const sec = state.sections.find((s) => s.id === id);
    if (!sec) return `<div class="empty"><strong>Rubrique introuvable.</strong><a href="#/">Revenir à la vue d'ensemble</a></div>`;
    const st = stats(sec.tasks);
    const open = sec.tasks.filter((t) => t.status !== "done");
    const active = sec.tasks.filter((t) => t.status === "doing" || t.status === "waiting").length;
    const list = sec.tasks.filter((t) => sectionFilter === "all" || (sectionFilter === "open" ? t.status !== "done" : t.status === "done"));
    return `
      <div class="page-title"><h1>${esc(sec.title)}</h1><p>${esc(sec.description)}</p></div>
      <div class="board"><div class="board-grid">
        ${statCell("Avancement", `${st.pct} %`, "")}
        ${statCell("Tâches faites", `${st.done}<small>/ ${st.total}</small>`, "")}
        ${statCell("En cours ou en attente", `${active}<small>/ ${open.length} ouvertes</small>`, "")}
        <div class="cell cell-pb0 span-3">
          <div class="cell-head-row">
            <div style="display:grid;gap:4px"><h2 class="cell-title">Tâches</h2><p class="cell-desc">Clique sur un titre pour le renommer, sur un statut pour le changer.</p></div>
            <select class="select" data-filter aria-label="Filtrer les tâches">
              <option value="all" ${sectionFilter === "all" ? "selected" : ""}>Toutes (${sec.tasks.length})</option>
              <option value="open" ${sectionFilter === "open" ? "selected" : ""}>À faire (${open.length})</option>
              <option value="done" ${sectionFilter === "done" ? "selected" : ""}>Faites (${st.done})</option>
            </select>
          </div>
          ${taskTable(list.map((t) => ({ ...t, sectionId: sec.id, sectionTitle: sec.title })), {
            caption: `Tâches de la rubrique ${sec.title}`,
            emptyTitle: sectionFilter === "done" ? "Rien de coché pour l'instant." : sectionFilter === "open" ? "Tout est fait ici." : "Aucune tâche."
          })}
          <form class="add-row" data-add="${esc(sec.id)}">
            <input class="input" name="title" placeholder="Ajouter une tâche dans « ${esc(sec.title)} »" autocomplete="off" maxlength="200">
            <button class="btn" type="submit">${icon("plus")}Ajouter</button>
          </form>
        </div>
      </div></div>`;
  }

  // RevenueCat : rien n'est branché tant que config.revenueCatStatsUrl est vide.
  const revenue = { data: null, error: null, loading: false, fetched: false };
  async function fetchRevenue() {
    if (!config.revenueCatStatsUrl || revenue.loading) return;
    revenue.loading = true; revenue.error = null;
    try {
      const headers = {};
      const token = localStorage.getItem(TOKEN_KEY);
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(config.revenueCatStatsUrl, { headers });
      if (!res.ok) throw new Error(res.status === 401 || res.status === 403 ? "Accès refusé" : `Erreur ${res.status}`);
      revenue.data = await res.json();
    } catch (e) {
      revenue.error = e.message && e.message.length < 40 ? e.message : "Indisponible";
    } finally {
      revenue.loading = false; revenue.fetched = true; render();
    }
  }
  function money(v) {
    const cur = (revenue.data && revenue.data.currency) || "EUR";
    return new Intl.NumberFormat("fr-FR", { style: "currency", currency: cur }).format(Number(v) || 0);
  }

  // Données d'exemple du graphique des ventes (reprises du design), clairement signalées.
  function demoSales(days) {
    const base = [[96, 198], [82, 176], [88, 184], [80, 170], [90, 188], [85, 180], [92, 192], [78, 172], [74, 166], [79, 174], [72, 158], [76, 168], [70, 152], [74, 160], [68, 146], [71, 154], [65, 142], [63, 140], [59, 132], [56, 124], [58, 128], [52, 116], [40, 84], [38, 82], [46, 96], [69, 92], [62, 96], [75, 112], [77, 101], [78, 112]];
    const today = startOfDay(new Date());
    return base.slice(-days).map(([annual, monthly], i, arr) => ({
      date: new Date(today.getTime() - (arr.length - 1 - i) * DAY),
      annual: Math.round(annual / 10), monthly: Math.round(monthly / 10)
    }));
  }

  function viewRevenue() {
    const connected = !!config.revenueCatStatsUrl;
    const d = revenue.data;
    const pendingBadge = revenue.error ? `<span class="badge badge-waiting">${esc(revenue.error)}</span>` : `<span class="badge badge-outline">${icon("plug")}À connecter</span>`;
    const val = (k, f) => (d && d[k] != null ? f(d[k]) : null);
    const rows = demoSales(periods.sales);
    charts.sales = {
      rows,
      series: [
        { key: "annual", label: "Annuels (exemple)", color: "var(--chart-2)" },
        { key: "monthly", label: "Mensuels (exemple)", color: "var(--chart-3)" }
      ]
    };
    const cards = [
      ["Abonnés actifs", val("activeSubscribers", (v) => String(v))],
      ["Revenu mensuel", val("mrr", money)],
      ["Revenus 28 jours", val("revenue28d", money)]
    ];
    return `
      <div class="page-title"><h1>Revenus</h1><p>ventes, abonnés et revenus de Prepzy, depuis RevenueCat.</p></div>
      <div class="board"><div class="board-grid">
        ${cards.map(([label, v]) => statCell(label, v ?? "—", v ? `<span class="delta">${esc(relTime(d.updatedAt) || "")}</span>` : pendingBadge, !v)).join("")}

        ${chartCell({
          key: "sales", title: "Ventes", period: periods.sales, series: charts.sales.series,
          badgeHtml: `<span class="badge badge-outline">Données d'exemple</span>`,
          desc: `Nouveaux abonnements par jour, ${periods.sales} derniers jours. Courbe d'exemple tant que RevenueCat n'est pas branché.`
        })}

        <div class="cell span-3">
          <div class="cell-head-row">
            <div style="display:grid;gap:4px"><h2 class="cell-title">Brancher RevenueCat sans risque</h2><p class="cell-desc">La clé secrète ne doit jamais se trouver dans ce site public.</p></div>
            <span class="badge ${connected ? (d ? "badge-done" : "badge-waiting") : "badge-outline"}">${icon("plug")}${connected ? (d ? "Connecté" : "Adresse configurée") : "À connecter"}</span>
          </div>
          <div class="cell-body" style="display:grid;gap:16px">
            <ol class="steps">
              <li><strong>Clé secrète côté serveur uniquement</strong>La clé RevenueCat va dans Secret Manager, lue par une Cloud Function du projet Firebase.</li>
              <li><strong>La fonction renvoie des chiffres déjà calculés</strong>Abonnés, revenu mensuel, revenus récents : rien d'autre.</li>
              <li><strong>Accès protégé</strong>La fonction vérifie un jeton personnel et n'accepte que l'adresse de ce tableau de bord.</li>
              <li><strong>Adresse dans <code>config.js</code>, jeton saisi ici</strong>Le jeton reste dans ce navigateur, jamais dans le code.</li>
            </ol>
            <div class="callout">${icon("lock")}<div>Le détail est dans le <strong>README</strong> du dépôt, section « Brancher RevenueCat ».</div></div>
            ${connected ? `<form id="token-form" style="display:flex;gap:8px">
              <input class="input" type="password" name="token" placeholder="Jeton d'accès personnel" autocomplete="off" value="${localStorage.getItem(TOKEN_KEY) ? "••••••••" : ""}">
              <button class="btn" type="submit">Enregistrer</button>
            </form>` : ""}
          </div>
        </div>
      </div></div>`;
  }

  function viewData() {
    const all = allTasks();
    const exp = state.lastExportAt;
    const stale = !exp || Date.now() - new Date(exp).getTime() > 7 * DAY;
    return `
      <div class="page-title"><h1>Sauvegarde</h1><p>l'état vit dans ce navigateur : exporte-le pour ne rien perdre.</p></div>
      <div class="board"><div class="board-grid">
        ${statCell("Dernier export", exp ? esc(relTime(exp)) : "jamais", stale ? `<span class="badge badge-waiting">À faire</span>` : `<span class="badge badge-done">À jour</span>`, !exp)}
        ${statCell("Tâches enregistrées", `${all.length}`, "")}
        ${statCell("Dernière modification", esc(relTime(state.updatedAt)), "")}
        <div class="cell span-2">
          <div class="cell-head"><h2 class="cell-title">Exporter ou importer</h2><p class="cell-desc">Un fichier JSON contient toutes tes rubriques, tâches et cases cochées.</p></div>
          <div class="cell-body" style="display:grid;gap:16px">
            ${stale ? `<div class="callout">${icon("download")}<div><strong>${exp ? "Dernier export il y a plus d'une semaine." : "Aucun export pour l'instant."}</strong> Si tu vides les données du navigateur ou changes d'appareil, seule une sauvegarde JSON permet de tout retrouver.</div></div>` : ""}
            <dl class="kv">
              <dt>Rubriques</dt><dd>${state.sections.length}</dd>
              <dt>Tâches</dt><dd>${all.length} (${all.filter((t) => t.status === "done").length} faites)</dd>
              <dt>Dernier export</dt><dd>${exp ? esc(fmtDate(exp)) : "jamais"}</dd>
              <dt>Stockage</dt><dd>${storageOk ? "localStorage de ce navigateur" : `<span class="badge badge-destructive">Indisponible : exporte tout de suite</span>`}</dd>
            </dl>
            <div class="actions-row">
              <button class="btn" type="button" data-act="export">${icon("download")}Exporter en JSON</button>
              <button class="btn btn-outline" type="button" data-act="import">${icon("upload")}Importer un JSON</button>
            </div>
          </div>
        </div>
        <div class="cell">
          <div class="cell-head"><h2 class="cell-title">Repartir de zéro</h2><p class="cell-desc">Remet la liste de départ du fichier <code>data.js</code>. Tu pourras annuler juste après.</p></div>
          <div class="cell-body"><button class="btn btn-destructive" type="button" data-act="reset">${icon("rotate")}Rétablir la liste de départ</button></div>
        </div>
      </div></div>`;
  }

  // ---------- Barre latérale ----------
  function renderSidebar(r) {
    const na = nextActions();
    const item = (href, ic, label, active, extra = "") =>
      `<li><a class="menu-btn ${active ? "active" : ""}" href="${href}" ${active ? 'aria-current="page"' : ""}>${icon(ic)}<span class="label">${label}</span>${extra}</a></li>`;
    $("#sidebar-nav").innerHTML = `
      <div class="group">
        <div class="group-label">Pilotage</div>
        <ul class="menu">
          ${item("#/", "grid", "Vue d'ensemble", r.name === "overview")}
          ${item("#/actions", "list-checks", "Prochaines actions", r.name === "actions", na.now.length ? `<span class="count">${na.now.length}</span>` : "")}
          ${item("#/playstore", "store", "Sortie Play Store", r.name === "playstore")}
          ${item("#/revenus", "chart", "Revenus", r.name === "revenue")}
        </ul>
      </div>
      <div class="group">
        <div class="group-label">Rubriques</div>
        <ul class="menu">
          ${state.sections.map((s) => item(`#/rubrique/${esc(s.id)}`, secIcon(s.id), esc(s.title), r.name === "section" && r.id === s.id, `<span class="pct">${stats(s.tasks).pct}%</span>`)).join("")}
        </ul>
      </div>`;
    document.querySelectorAll('.sidebar-footer [data-route]').forEach((a) => a.classList.toggle("active", a.dataset.route === r.name));
    $("#bell-dot").hidden = !na.now.length;
  }

  // ---------- Rendu ----------
  function route() {
    const h = location.hash.replace(/^#/, "") || "/";
    const m = h.match(/^\/rubrique\/(.+)$/);
    if (m) return { name: "section", id: decodeURIComponent(m[1]) };
    if (h === "/actions") return { name: "actions" };
    if (h === "/revenus") return { name: "revenue" };
    if (h === "/playstore") return { name: "playstore" };
    if (h === "/donnees") return { name: "data" };
    return { name: "overview" };
  }

  let lastRouteKey = null;
  function render() {
    const r = route();
    const routeKey = r.name + (r.id || "");
    const ae = document.activeElement;
    const keepAdd = ae && ae.closest && ae.closest("form[data-add]") ? ae.closest("form[data-add]").dataset.add : null;
    const scroll = view.scrollTop;

    let html, crumb, ic;
    switch (r.name) {
      case "actions": html = viewActions(); crumb = "Prochaines actions"; ic = "list-checks"; break;
      case "revenue": html = viewRevenue(); crumb = "Revenus"; ic = "chart"; break;
      case "playstore": html = window.PREPZY_PLAYSTORE ? window.PREPZY_PLAYSTORE.render() : ""; crumb = "Sortie Play Store"; ic = "store"; break;
      case "data": html = viewData(); crumb = "Sauvegarde"; ic = "database"; break;
      case "section": {
        const sec = state.sections.find((s) => s.id === r.id);
        html = viewSection(r.id); crumb = sec ? sec.title : "Rubrique"; ic = secIcon(r.id); break;
      }
      default: html = viewOverview(); crumb = "Vue d'ensemble"; ic = "grid";
    }
    view.innerHTML = html;
    $("#crumb").innerHTML = `${icon(ic)}${esc(crumb)}`;
    document.title = `${crumb} · Prepzy`;
    renderSidebar(r);
    $("#save-state").textContent = storageOk ? `Enregistré ${relTime(state.updatedAt)}` : "Non enregistré";
    Object.keys(charts).forEach((k) => { if (view.querySelector(`[data-chart="${k}"]`)) drawChart(k); else delete charts[k]; });

    if (keepAdd && r.name === "section") {
      const inp = view.querySelector(`form[data-add="${CSS.escape(keepAdd)}"] input`);
      if (inp) inp.focus();
    }
    if (routeKey !== lastRouteKey) {
      if (lastRouteKey !== null) { view.scrollTop = 0; view.focus({ preventScroll: true }); }
      lastRouteKey = routeKey;
      closeSidebar();
    } else {
      view.scrollTop = scroll;
    }
    if ((r.name === "revenue") && config.revenueCatStatsUrl && !revenue.fetched && !revenue.loading) fetchRevenue();
  }

  // ---------- Recherche ----------
  let searchSel = 0, searchHits = [];
  function openSearch() {
    $("#search-backdrop").hidden = false;
    const inp = $("#search-input"); inp.value = ""; renderSearch(); inp.focus();
  }
  function closeSearch() { $("#search-backdrop").hidden = true; }
  function renderSearch() {
    const q = $("#search-input").value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    searchHits = allTasks().filter((t) => !q || norm(t.title).includes(q) || norm(t.note).includes(q)).slice(0, 12);
    searchSel = Math.min(searchSel, Math.max(0, searchHits.length - 1));
    $("#search-results").innerHTML = searchHits.length ? searchHits.map((t, i) => `
      <button type="button" class="search-item ${i === searchSel ? "sel" : ""} ${t.status === "done" ? "done" : ""}" data-i="${i}">
        ${icon(t.status === "done" ? "check" : secIcon(t.sectionId))}<span class="t">${esc(t.title)}</span><span class="sec">${esc(t.sectionTitle)}</span>
      </button>`).join("") : `<div class="search-empty">Aucune tâche trouvée.</div>`;
  }
  function pickSearch(i) {
    const t = searchHits[i]; if (!t) return;
    closeSearch();
    sectionFilter = "all";
    location.hash = `#/rubrique/${t.sectionId}`;
    setTimeout(() => {
      const row = view.querySelector(`tr[data-id="${CSS.escape(t.id)}"]`);
      if (row) { row.scrollIntoView({ block: "center" }); row.style.background = "var(--muted)"; setTimeout(() => (row.style.background = ""), 1200); }
    }, 30);
  }
  $("#search-input").addEventListener("input", () => { searchSel = 0; renderSearch(); });
  $("#search-input").addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); searchSel = Math.min(searchSel + 1, searchHits.length - 1); renderSearch(); }
    if (e.key === "ArrowUp") { e.preventDefault(); searchSel = Math.max(searchSel - 1, 0); renderSearch(); }
    if (e.key === "Enter") { e.preventDefault(); pickSearch(searchSel); }
  });
  $("#search-results").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) pickSearch(Number(b.dataset.i)); });
  $("#search-backdrop").addEventListener("click", (e) => { if (e.target.id === "search-backdrop") closeSearch(); });

  // ---------- Menu utilisateur et barre latérale mobile ----------
  function closeUserMenu() { $("#user-menu").hidden = true; $("#user-btn").setAttribute("aria-expanded", "false"); }
  $("#user-btn").addEventListener("click", (e) => {
    e.stopPropagation();
    const m = $("#user-menu"); m.hidden = !m.hidden;
    $("#user-btn").setAttribute("aria-expanded", String(!m.hidden));
  });
  function openSidebar() { document.body.classList.add("menu-open"); $("#overlay").hidden = false; }
  function closeSidebar() { document.body.classList.remove("menu-open"); $("#overlay").hidden = true; }
  $("#sidebar-open").addEventListener("click", openSidebar);
  $("#sidebar-close").addEventListener("click", closeSidebar);
  $("#overlay").addEventListener("click", closeSidebar);

  // ---------- Événements ----------
  function startEdit(el, id) {
    if (el.querySelector("input")) return;
    const f = findTask(id); if (!f) return;
    const input = document.createElement("input");
    input.className = "input title-input";
    input.value = f.task.title;
    input.maxLength = 200;
    el.textContent = "";
    el.appendChild(input);
    input.focus(); input.select();
    let finished = false;
    const finish = (commit) => { if (finished) return; finished = true; commit ? renameTask(id, input.value) : render(); };
    input.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") { ev.preventDefault(); finish(true); }
      if (ev.key === "Escape") { ev.preventDefault(); finish(false); }
    });
    input.addEventListener("blur", () => finish(true));
  }

  document.addEventListener("click", (e) => {
    if (!e.target.closest("#user-menu") && !e.target.closest("#user-btn")) closeUserMenu();
    const el = e.target.closest("[data-act]");
    if (el) {
      const id = el.dataset.id;
      switch (el.dataset.act) {
        case "done": toggleDone(id); break;
        case "cycle": cycleStatus(id); break;
        case "focus": toggleFocus(id); break;
        case "delete": removeTask(id); break;
        case "deadline": promptDeadline(el); break;
        case "export": closeUserMenu(); exportJson(); break;
        case "import": closeUserMenu(); $("#import-file").click(); break;
        case "reset": closeUserMenu(); resetToSeed(); break;
        case "theme": toggleTheme(); break;
        case "search": closeUserMenu(); openSearch(); break;
        case "edit": startEdit(el, id); break;
      }
      return;
    }
    const row = e.target.closest("tr[data-href]");
    if (row && !e.target.closest("a")) location.hash = row.dataset.href;
  });

  if (window.PREPZY_PLAYSTORE) window.PREPZY_PLAYSTORE.bind(view, render);
  view.addEventListener("change", (e) => {
    if (e.target.matches("[data-filter]")) { sectionFilter = e.target.value; render(); }
    if (e.target.matches("[data-period]")) { periods[e.target.dataset.period] = Number(e.target.value); render(); }
  });

  view.addEventListener("submit", (e) => {
    const form = e.target;
    e.preventDefault();
    if (form.dataset.add) {
      if (addTask(form.dataset.add, form.elements.title.value)) {
        const again = view.querySelector(`form[data-add="${CSS.escape(form.dataset.add)}"] input`);
        if (again) { again.value = ""; again.focus(); }
      }
    } else if (form.id === "token-form") {
      const v = form.elements.token.value.trim();
      if (v && v !== "••••••••") { localStorage.setItem(TOKEN_KEY, v); revenue.fetched = false; toast("Jeton enregistré dans ce navigateur"); fetchRevenue(); }
      else if (!v) { localStorage.removeItem(TOKEN_KEY); toast("Jeton effacé"); }
    }
  });

  // Raccourcis : D = thème, / ou Ctrl+K = recherche, Échap = fermer.
  const isTyping = (t) => t instanceof HTMLElement && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeSearch(); closeUserMenu(); closeSidebar(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); return; }
    if (e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
    if (e.key.toLowerCase() === "d") toggleTheme();
    if (e.key === "/") { e.preventDefault(); openSearch(); }
  });

  $("#import-file").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) importJson(file);
    e.target.value = "";
  });
  window.addEventListener("hashchange", render);
  window.addEventListener("storage", (e) => { if (e.key === STORE_KEY) { state = load(); render(); } });
  let resizeTimer;
  window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => Object.keys(charts).forEach(drawChart), 80); });
  setInterval(() => { $("#save-state").textContent = storageOk ? `Enregistré ${relTime(state.updatedAt)}` : "Non enregistré"; }, 30000);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => Object.keys(charts).forEach(drawChart));

  if (!localStorage.getItem(STORE_KEY) || seedChanges || state.seedVersion !== seedBefore) { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { storageOk = false; } }
  updateThemeLabel();
  render();
  if (seedChanges) toast(`Liste mise à jour : ${plural(seedChanges, "changement", "changements")}`);
})();
