(function () {
  "use strict";

  const STORE_KEY = "prepzy-dashboard:v1";
  const THEME_KEY = "prepzy-dashboard:theme";
  const TOKEN_KEY = "prepzy-dashboard:stats-token";
  const STATUS = {
    todo: { label: "À faire" },
    doing: { label: "En cours" },
    waiting: { label: "En attente" },
    done: { label: "Fait" }
  };
  const CYCLE = ["todo", "doing", "waiting"];
  const config = window.PREPZY_CONFIG || {};

  const $ = (sel, root = document) => root.querySelector(sel);
  const view = $("#view");

  // ---------- Utilitaires ----------
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = (name, cls = "") => `<svg class="i ${cls}"><use href="#i-${name}"/></svg>`;
  const pct = (done, total) => (total ? Math.round((done / total) * 100) : 0);
  const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;
  const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : null);

  function relTime(iso) {
    if (!iso) return null;
    const diff = Date.now() - new Date(iso).getTime();
    const min = Math.round(diff / 60000);
    if (min < 1) return "à l'instant";
    if (min < 60) return `il y a ${min} min`;
    const h = Math.round(min / 60);
    if (h < 24) return `il y a ${h} h`;
    const d = Math.round(h / 24);
    if (d === 1) return "hier";
    if (d < 30) return `il y a ${d} jours`;
    return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  }
  const fmtDate = (iso) => new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

  // ---------- État ----------
  function fromSeed() {
    const seed = window.PREPZY_SEED || { sections: [] };
    const now = new Date().toISOString();
    return {
      version: 1,
      createdAt: now,
      updatedAt: now,
      lastExportAt: null,
      sections: seed.sections.map((s) => ({
        id: s.id,
        title: s.title,
        description: s.description || "",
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
      if (raw) {
        const s = JSON.parse(raw);
        if (isValidState(s)) return s;
      }
    } catch (e) { /* état illisible : on repart de la liste de départ */ }
    return fromSeed();
  }

  let state = load();
  let storageOk = true;

  function save() {
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
      storageOk = true;
    } catch (e) {
      storageOk = false;
    }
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

  // Prochaines actions : tâches marquées « maintenant », puis complétées par les premières tâches ouvertes.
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
    save();
    toast(`Tâche supprimée`, "Annuler", () => {
      const s = state.sections.find((x) => x.id === sec.id);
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

  function exportJson() {
    state.lastExportAt = new Date().toISOString();
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    const d = new Date();
    const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    a.href = URL.createObjectURL(blob);
    a.download = `prepzy-dashboard-${stamp}.json`;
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
        version: 1,
        createdAt: data.createdAt || now,
        updatedAt: now,
        lastExportAt: data.lastExportAt || null,
        sections: data.sections.map((s) => ({
          id: String(s.id), title: String(s.title), description: String(s.description || ""),
          tasks: s.tasks.map((t) => normalizeTask(t, now))
        }))
      };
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

  // ---------- Toasts ----------
  function toast(message, actionLabel, action) {
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `<span>${esc(message)}</span>${actionLabel ? `<button type="button">${esc(actionLabel)}</button>` : ""}`;
    $("#toasts").appendChild(el);
    const close = () => el.remove();
    if (actionLabel) el.querySelector("button").addEventListener("click", () => { action(); close(); });
    setTimeout(close, actionLabel ? 6000 : 2800);
  }

  // ---------- Fragments ----------
  function ringSvg(value, size = 112, stroke = 9) {
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    return `<svg viewBox="0 0 ${size} ${size}"><circle class="track" cx="${size / 2}" cy="${size / 2}" r="${r}"/>` +
      `<circle class="val" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - value / 100)}"/></svg>`;
  }
  function miniRing(value) {
    const r = 6.5, c = 2 * Math.PI * r;
    return `<svg class="nav-ring ${value === 100 ? "full" : ""}" viewBox="0 0 16 16"><circle class="track" cx="8" cy="8" r="${r}"/>` +
      `<circle class="val" cx="8" cy="8" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - value / 100)}"/></svg>`;
  }
  const bar = (value, cls = "") => `<div class="bar ${cls}"><span style="width:${value}%"></span></div>`;
  const statusBadge = (t, clickable = true) => {
    const s = STATUS[t.status];
    if (!clickable || t.status === "done") return `<span class="badge ${t.status}"><span class="dot"></span>${s.label}</span>`;
    return `<button type="button" class="badge ${t.status}" data-act="cycle" data-id="${t.id}" title="Changer le statut (à faire → en cours → en attente)"><span class="dot"></span>${s.label}</button>`;
  };

  function taskItem(t, opts = {}) {
    const link = safeUrl(t.link);
    const meta = [];
    if (opts.showSection) meta.push(`<a class="sec" href="#/rubrique/${esc(t.sectionId)}">${esc(t.sectionTitle)}</a>`);
    if (t.status !== "done" && t.status !== "todo") meta.push(statusBadge(t));
    else if (t.status === "todo" && !opts.compact) meta.push(statusBadge(t));
    if (t.note) meta.push(`<span>${esc(t.note)}</span>`);
    if (link) meta.push(`<a href="${esc(link)}" target="_blank" rel="noopener noreferrer">${icon("link")}${esc(new URL(link).hostname.replace(/^www\./, ""))}</a>`);
    if (t.status === "done" && t.doneAt) meta.push(`<span>Fait ${esc(relTime(t.doneAt))}</span>`);
    return `<li class="task ${t.status === "done" ? "is-done" : ""}" data-id="${t.id}">
      <button type="button" class="task-check" data-act="done" data-id="${t.id}" role="checkbox" aria-checked="${t.status === "done"}" aria-label="Marquer « ${esc(t.title)} » comme ${t.status === "done" ? "à faire" : "faite"}">${icon("check")}</button>
      <div class="task-body">
        <div class="task-title" data-act="edit" data-id="${t.id}" title="Cliquer pour renommer">${esc(t.title)}</div>
        ${meta.length ? `<div class="task-meta">${meta.join("")}</div>` : ""}
      </div>
      <div class="task-actions">
        ${t.status !== "done" ? `<button type="button" class="icon-btn ${t.focus ? "is-on" : "hover-only"}" data-act="focus" data-id="${t.id}" title="${t.focus ? "Retirer des prochaines actions" : "Ajouter aux prochaines actions"}" aria-pressed="${t.focus}">${icon("flag")}</button>` : ""}
        ${opts.noDelete ? "" : `<button type="button" class="icon-btn danger hover-only" data-act="delete" data-id="${t.id}" title="Supprimer">${icon("trash")}</button>`}
      </div>
    </li>`;
  }

  function revenueCards() {
    const items = [
      { key: "activeSubscribers", label: "Abonnés actifs", icon: "users", fmt: (v) => v },
      { key: "activeTrials", label: "Essais en cours", icon: "clock", fmt: (v) => v },
      { key: "mrr", label: "Revenu mensuel récurrent", icon: "euro", fmt: money },
      { key: "revenue28d", label: "Revenus sur 28 jours", icon: "wallet", fmt: money }
    ];
    return `<div class="grid stats">${items.map((it) => {
      const v = revenue.data ? revenue.data[it.key] : null;
      const has = v !== null && v !== undefined;
      return `<div class="card stat ${has ? "" : "is-pending"}">
        <div class="stat-top"><span>${it.label}</span>${icon(it.icon)}</div>
        <div class="stat-value">${has ? esc(it.fmt(v)) : "—"}</div>
        <div class="stat-foot">${has ? `Mis à jour ${esc(relTime(revenue.data.updatedAt) || "")}` : revenue.error ? `<span class="badge waiting">${esc(revenue.error)}</span>` : `<span class="badge">${icon("plug")}À connecter</span>`}</div>
      </div>`;
    }).join("")}</div>`;
  }
  function money(v) {
    const cur = (revenue.data && revenue.data.currency) || "EUR";
    return new Intl.NumberFormat("fr-FR", { style: "currency", currency: cur }).format(Number(v) || 0);
  }

  // ---------- Vues ----------
  function viewOverview() {
    const all = allTasks();
    const tot = stats(all);
    const doing = all.filter((t) => t.status === "doing").length;
    const waiting = all.filter((t) => t.status === "waiting").length;
    const secDone = state.sections.filter((s) => s.tasks.length && s.tasks.every((t) => t.status === "done")).length;
    const na = nextActions();
    const top = [...na.now, ...na.later].slice(0, 5);
    const doneThisWeek = all.filter((t) => t.doneAt && Date.now() - new Date(t.doneAt).getTime() < 7 * 864e5).length;

    let headline = "Le lancement avance.";
    if (tot.pct === 100) headline = "Tout est coché. Prepzy est prête à partir.";
    else if (tot.pct >= 75) headline = "Dernière ligne droite.";
    else if (tot.pct < 25) headline = "Les fondations se posent.";

    return `
      <div class="page-head">
        <div><h1>Vue d'ensemble</h1><p>Où en est le lancement de Prepzy, et quoi faire ensuite.</p></div>
        <a class="btn btn-outline btn-sm" href="#/actions">${icon("target")}Voir les prochaines actions</a>
      </div>

      <div class="card hero-progress">
        <div class="ring">${ringSvg(tot.pct)}<div class="ring-label"><div><strong>${tot.pct} %</strong><span>terminé</span></div></div></div>
        <div class="hero-text">
          <h2>${headline}</h2>
          <p>${plural(tot.done, "tâche terminée", "tâches terminées")} sur ${tot.total}. ${na.now.length ? `${plural(na.now.length, "action marquée", "actions marquées")} à faire maintenant.` : "Aucune action marquée pour l'instant : utilise le drapeau sur une tâche."}</p>
          <div class="hero-chips">
            ${state.sections.map((s) => { const st = stats(s.tasks); return `<a class="badge ${st.pct === 100 ? "done" : ""}" href="#/rubrique/${esc(s.id)}">${esc(s.title)} · ${st.pct} %</a>`; }).join("")}
          </div>
        </div>
      </div>

      <div class="grid stats">
        <div class="card stat"><div class="stat-top"><span>Tâches terminées</span>${icon("check")}</div><div class="stat-value">${tot.done}<small>/ ${tot.total}</small></div><div class="stat-foot">${doneThisWeek ? `${plural(doneThisWeek, "cochée", "cochées")} ces 7 derniers jours` : "Rien de coché ces 7 derniers jours"}</div></div>
        <div class="card stat"><div class="stat-top"><span>En cours</span>${icon("clock")}</div><div class="stat-value">${doing}</div><div class="stat-foot">Commencées, pas encore finies</div></div>
        <div class="card stat"><div class="stat-top"><span>En attente</span>${icon("pause")}</div><div class="stat-value">${waiting}</div><div class="stat-foot">Bloquées par un tiers</div></div>
        <div class="card stat"><div class="stat-top"><span>Rubriques terminées</span>${icon("folder")}</div><div class="stat-value">${secDone}<small>/ ${state.sections.length}</small></div><div class="stat-foot">${tot.total - tot.done} ${tot.total - tot.done > 1 ? "tâches restantes" : "tâche restante"}</div></div>
      </div>

      <div class="grid two-col">
        <div class="card">
          <div class="card-head section-title" style="padding-bottom:12px;margin:0"><h3>À faire maintenant</h3><a href="#/actions">Tout voir ${icon("arrow")}</a></div>
          ${top.length ? `<div>${top.map((t, i) => `
            <div class="next-item ${i === 0 ? "first" : ""}">
              <span class="next-num">${i + 1}</span>
              <div style="min-width:0"><div style="font-weight:500">${esc(t.title)}</div><div class="task-meta"><a class="sec" href="#/rubrique/${esc(t.sectionId)}">${esc(t.sectionTitle)}</a>${t.status === "doing" ? statusBadge(t, false) : ""}${t.focus ? "" : `<span class="sec">suggestion</span>`}</div></div>
              <button type="button" class="btn btn-outline btn-sm" data-act="done" data-id="${t.id}">${icon("check")}Fait</button>
            </div>`).join("")}</div>` : `<div class="empty"><strong>Rien en attente.</strong>Toutes les tâches sont cochées.</div>`}
          ${na.waiting.length ? `<div class="callout" style="margin:4px 16px 16px">${icon("pause")}<div><strong>En attente :</strong> ${na.waiting.map((t) => esc(t.title)).join(" · ")}</div></div>` : ""}
        </div>

        <div class="card">
          <div class="card-head" style="padding-bottom:10px"><h3>Avancement par rubrique</h3><p>Clique sur une rubrique pour l'ouvrir.</p></div>
          <div class="section-rows">
            ${state.sections.map((s) => { const st = stats(s.tasks); return `
              <a class="section-row" href="#/rubrique/${esc(s.id)}">
                <div><div class="name">${esc(s.title)}</div><div class="meta">${st.done} / ${st.total} tâches</div></div>
                ${bar(st.pct, st.pct === 100 ? "accent" : "")}
                <div class="pct">${st.pct} %</div>
              </a>`; }).join("")}
          </div>
        </div>
      </div>

      <div class="section-title" style="margin-top:28px"><h2>Revenus</h2><a href="#/revenus">Détails ${icon("arrow")}</a></div>
      ${revenueCards()}
    `;
  }

  function viewActions() {
    const na = nextActions();
    return `
      <div class="page-head">
        <div><h1>Prochaines actions</h1><p>Les tâches marquées d'un drapeau, puis la première tâche ouverte de chaque rubrique.</p></div>
      </div>

      <div class="section-title"><h2>À faire maintenant <span class="badge accent" style="margin-left:6px">${na.now.length}</span></h2></div>
      <div class="card" style="margin-bottom:24px">
        ${na.now.length ? `<ul class="task-list">${na.now.map((t) => taskItem(t, { showSection: true, noDelete: true })).join("")}</ul>`
          : `<div class="empty"><strong>Aucune tâche marquée.</strong>Clique sur le drapeau d'une tâche pour la mettre ici.</div>`}
      </div>

      ${na.waiting.length ? `
      <div class="section-title"><h2>En attente d'un tiers</h2></div>
      <div class="card" style="margin-bottom:24px"><ul class="task-list">${na.waiting.map((t) => taskItem(t, { showSection: true, noDelete: true })).join("")}</ul></div>` : ""}

      <div class="section-title"><h2>Ensuite, par rubrique</h2></div>
      <div class="card">
        ${na.later.length ? `<ul class="task-list">${na.later.map((t) => taskItem(t, { showSection: true, noDelete: true, compact: true })).join("")}</ul>`
          : `<div class="empty"><strong>Rien d'autre pour l'instant.</strong></div>`}
      </div>
    `;
  }

  let sectionFilter = "all";
  function viewSection(id) {
    const sec = state.sections.find((s) => s.id === id);
    if (!sec) return `<div class="empty"><strong>Rubrique introuvable.</strong><a href="#/">Revenir à la vue d'ensemble</a></div>`;
    const st = stats(sec.tasks);
    const list = sec.tasks.filter((t) => sectionFilter === "all" || (sectionFilter === "open" ? t.status !== "done" : t.status === "done"));
    const open = sec.tasks.filter((t) => t.status !== "done").length;
    return `
      <div class="page-head">
        <div><h1>${esc(sec.title)}</h1><p>${esc(sec.description)}</p></div>
        <div class="filters" role="tablist" aria-label="Filtrer les tâches">
          <button type="button" data-filter="all" class="${sectionFilter === "all" ? "active" : ""}">Toutes · ${sec.tasks.length}</button>
          <button type="button" data-filter="open" class="${sectionFilter === "open" ? "active" : ""}">À faire · ${open}</button>
          <button type="button" data-filter="done" class="${sectionFilter === "done" ? "active" : ""}">Faites · ${st.done}</button>
        </div>
      </div>

      <div class="card" style="padding:16px 20px;margin-bottom:16px;display:flex;align-items:center;gap:16px">
        <div style="flex:1">${bar(st.pct, "accent")}</div>
        <div style="font-family:var(--mono);font-size:13px;white-space:nowrap">${st.done} / ${st.total} · ${st.pct} %</div>
      </div>

      <div class="card">
        ${list.length ? `<ul class="task-list">${list.map((t) => taskItem({ ...t, sectionId: sec.id, sectionTitle: sec.title })).join("")}</ul>`
          : `<div class="empty"><strong>${sectionFilter === "done" ? "Rien de coché pour l'instant." : sectionFilter === "open" ? "Tout est fait ici." : "Aucune tâche."}</strong></div>`}
        <form class="add-row" data-add="${esc(sec.id)}">
          <input class="input" name="title" placeholder="Ajouter une tâche dans « ${esc(sec.title)} »" autocomplete="off" maxlength="200">
          <button class="btn btn-sm" type="submit" style="height:36px">${icon("plus")}Ajouter</button>
        </form>
      </div>
      <p style="color:var(--subtle);font-size:12px;margin-top:12px">Clique sur un titre pour le renommer. Le drapeau envoie la tâche dans « Prochaines actions ». Le statut se change en cliquant sur son étiquette.</p>
    `;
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

  function viewRevenue() {
    const connected = !!config.revenueCatStatsUrl;
    return `
      <div class="page-head">
        <div><h1>Revenus</h1><p>Ventes, abonnés et revenus de Prepzy, depuis RevenueCat.</p></div>
        <span class="badge ${connected ? (revenue.data ? "done" : "waiting") : ""}">${icon("plug")}${connected ? (revenue.data ? "Connecté" : "Connexion configurée") : "À connecter"}</span>
      </div>

      ${revenueCards()}

      <div class="grid two-col">
        <div class="placeholder">
          <div>${icon("chart")}<strong style="margin-top:8px">Courbe des revenus</strong>À connecter : apparaîtra quand les statistiques RevenueCat seront branchées.</div>
        </div>
        <div class="card card-pad">
          <h3 style="margin:0 0 14px;font-size:14px">Brancher RevenueCat sans risque</h3>
          <ol class="steps">
            <li><strong>Clé secrète côté serveur uniquement</strong>La clé RevenueCat va dans Secret Manager, lue par une Cloud Function du projet Firebase. Jamais dans ce site.</li>
            <li><strong>La fonction renvoie des chiffres déjà calculés</strong>Abonnés, essais, revenu mensuel : rien d'autre.</li>
            <li><strong>Accès protégé</strong>La fonction vérifie un jeton personnel et n'accepte que l'adresse de ce tableau de bord.</li>
            <li><strong>Adresse dans <code>config.js</code></strong>Puis jeton saisi ci-dessous, gardé dans ce navigateur seulement.</li>
          </ol>
          <div class="callout">${icon("lock")}<div>Le détail est dans le <strong>README</strong> du dépôt, section « Brancher RevenueCat ».</div></div>
          ${connected ? `
          <form id="token-form" style="display:flex;gap:8px;margin-top:14px">
            <input class="input" type="password" name="token" placeholder="Jeton d'accès personnel" autocomplete="off" value="${localStorage.getItem(TOKEN_KEY) ? "••••••••" : ""}">
            <button class="btn btn-sm" type="submit" style="height:36px">Enregistrer</button>
          </form>` : ""}
        </div>
      </div>
    `;
  }

  function viewData() {
    const all = allTasks();
    const exp = state.lastExportAt;
    const stale = !exp || Date.now() - new Date(exp).getTime() > 7 * 864e5;
    return `
      <div class="page-head">
        <div><h1>Sauvegarde</h1><p>L'état est gardé dans ce navigateur. Exporte-le régulièrement pour ne rien perdre.</p></div>
      </div>

      ${stale ? `<div class="callout" style="margin-bottom:16px">${icon("download")}<div><strong>${exp ? "Dernier export il y a plus d'une semaine." : "Aucun export pour l'instant."}</strong> Si tu vides les données du navigateur ou changes d'appareil, seule une sauvegarde JSON permet de tout retrouver.</div></div>` : ""}

      <div class="grid two-col">
        <div class="card card-pad">
          <h3 style="margin:0 0 14px;font-size:14px">État actuel</h3>
          <dl class="kv">
            <dt>Rubriques</dt><dd>${state.sections.length}</dd>
            <dt>Tâches</dt><dd>${all.length} (${all.filter((t) => t.status === "done").length} faites)</dd>
            <dt>Dernière modification</dt><dd>${esc(relTime(state.updatedAt))}</dd>
            <dt>Dernier export</dt><dd>${exp ? `${esc(fmtDate(exp))} (${esc(relTime(exp))})` : "jamais"}</dd>
            <dt>Stockage</dt><dd>${storageOk ? "localStorage de ce navigateur" : `<span class="badge waiting">Indisponible : exporte tout de suite</span>`}</dd>
          </dl>
          <div class="data-actions">
            <button class="btn" type="button" data-act="export">${icon("download")}Exporter en JSON</button>
            <button class="btn btn-outline" type="button" data-act="import">${icon("upload")}Importer un JSON</button>
          </div>
        </div>
        <div class="card card-pad">
          <h3 style="margin:0 0 6px;font-size:14px">Repartir de zéro</h3>
          <p style="margin:0 0 14px;color:var(--muted)">Remet la liste de départ (fichier <code style="font-family:var(--mono);font-size:12px">data.js</code>). Tu pourras annuler juste après.</p>
          <button class="btn btn-danger" type="button" data-act="reset">${icon("rotate")}Rétablir la liste de départ</button>
        </div>
      </div>
    `;
  }

  // ---------- Rendu ----------
  function route() {
    const h = location.hash.replace(/^#/, "") || "/";
    const m = h.match(/^\/rubrique\/(.+)$/);
    if (m) return { name: "section", id: decodeURIComponent(m[1]) };
    if (h === "/actions") return { name: "actions" };
    if (h === "/revenus") return { name: "revenue" };
    if (h === "/donnees") return { name: "data" };
    return { name: "overview" };
  }

  let lastRouteKey = null;
  function render() {
    const r = route();
    const routeKey = r.name + (r.id || "");
    const activeEl = document.activeElement;
    const keepAddFocus = activeEl && activeEl.closest && activeEl.closest("form[data-add]") ? activeEl.closest("form[data-add]").dataset.add : null;

    let html, crumb;
    switch (r.name) {
      case "actions": html = viewActions(); crumb = "Prochaines actions"; break;
      case "revenue": html = viewRevenue(); crumb = "Revenus"; break;
      case "data": html = viewData(); crumb = "Sauvegarde"; break;
      case "section": {
        const sec = state.sections.find((s) => s.id === r.id);
        html = viewSection(r.id); crumb = sec ? sec.title : "Rubrique"; break;
      }
      default: html = viewOverview(); crumb = "Vue d'ensemble";
    }
    view.innerHTML = html;
    $("#crumbs").innerHTML = `<span>Prepzy</span><span class="sep">/</span><strong>${esc(crumb)}</strong>`;
    document.title = `${crumb} · Prepzy`;

    // Barre latérale
    document.querySelectorAll(".nav-item[data-route]").forEach((a) => a.classList.toggle("active", a.dataset.route === r.name));
    $("#nav-sections").innerHTML = state.sections.map((s) => {
      const st = stats(s.tasks);
      return `<a href="#/rubrique/${esc(s.id)}" class="nav-item ${r.name === "section" && r.id === s.id ? "active" : ""}">${miniRing(st.pct)}${esc(s.title)}<span class="nav-pct">${st.pct}%</span></a>`;
    }).join("");
    const na = nextActions();
    $("#nav-actions-count").textContent = na.now.length || "";
    const tot = stats(allTasks());
    $("#side-total").textContent = `${tot.pct} %`;
    $("#side-total-bar").style.width = `${tot.pct}%`;
    $("#save-state").textContent = storageOk ? `Enregistré ${relTime(state.updatedAt)}` : "Non enregistré";

    if (keepAddFocus && r.name === "section") {
      const inp = view.querySelector(`form[data-add="${CSS.escape(keepAddFocus)}"] input`);
      if (inp) inp.focus();
    }
    if (routeKey !== lastRouteKey) {
      if (lastRouteKey !== null) { window.scrollTo(0, 0); view.focus({ preventScroll: true }); }
      lastRouteKey = routeKey;
      document.body.classList.remove("menu-open");
    }
    if (r.name === "revenue" || r.name === "overview") {
      if (config.revenueCatStatsUrl && !revenue.fetched && !revenue.loading) fetchRevenue();
    }
  }

  // ---------- Événements ----------
  view.addEventListener("click", (e) => {
    const f = e.target.closest("[data-filter]");
    if (f) { sectionFilter = f.dataset.filter; render(); return; }
    const el = e.target.closest("[data-act]");
    if (!el) return;
    const id = el.dataset.id;
    switch (el.dataset.act) {
      case "done": toggleDone(id); break;
      case "cycle": cycleStatus(id); break;
      case "focus": toggleFocus(id); break;
      case "delete": removeTask(id); break;
      case "export": exportJson(); break;
      case "import": $("#import-file").click(); break;
      case "reset": resetToSeed(); break;
      case "edit": startEdit(el, id); break;
    }
  });

  function startEdit(el, id) {
    if (el.querySelector("input")) return;
    const f = findTask(id); if (!f) return;
    const input = document.createElement("input");
    input.className = "input task-title-input";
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

  view.addEventListener("submit", (e) => {
    const form = e.target;
    e.preventDefault();
    if (form.dataset.add) {
      const input = form.elements.title;
      if (addTask(form.dataset.add, input.value)) {
        const again = view.querySelector(`form[data-add="${CSS.escape(form.dataset.add)}"] input`);
        if (again) { again.value = ""; again.focus(); }
      }
    } else if (form.id === "token-form") {
      const v = form.elements.token.value.trim();
      if (v && v !== "••••••••") { localStorage.setItem(TOKEN_KEY, v); revenue.fetched = false; toast("Jeton enregistré dans ce navigateur"); fetchRevenue(); }
      else if (!v) { localStorage.removeItem(TOKEN_KEY); toast("Jeton effacé"); }
    }
  });

  $("#import-file").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) importJson(file);
    e.target.value = "";
  });
  $("#quick-export").addEventListener("click", exportJson);
  $("#theme-toggle").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  });
  $("#menu-btn").addEventListener("click", () => document.body.classList.toggle("menu-open"));
  $("#scrim").addEventListener("click", () => document.body.classList.remove("menu-open"));
  window.addEventListener("hashchange", render);
  // Si le site est ouvert dans deux onglets, on garde les deux à jour.
  window.addEventListener("storage", (e) => { if (e.key === STORE_KEY) { state = load(); render(); } });
  setInterval(() => { $("#save-state").textContent = storageOk ? `Enregistré ${relTime(state.updatedAt)}` : "Non enregistré"; }, 30000);

  // Première visite : on enregistre la liste de départ.
  if (!localStorage.getItem(STORE_KEY)) { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { storageOk = false; } }
  render();
})();
