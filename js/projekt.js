/* Projektwebsite – Aufbau und Interaktion */
(function () {
  "use strict";
  const D = window.ZRP;
  const V = window.ZRPViews;
  const plan = window.ZRPlan.schedule(D.TASKS);
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const put = (sel, html) => { const el = $(sel); if (el) el.innerHTML = html; };

  function mount() {
    put("#team-grid", V.team(plan));
    put("#goal-rows", V.goals());
    put("#psp", V.psp());
    put("#wp-list", V.workPackages());
    put("#task-rows", V.taskTable(plan));
    put("#net", V.network(plan));
    put("#gantt", V.gantt(plan));
    put("#ms-list", V.milestoneList(plan));
    put("#lights", V.lights());
    put("#bars", V.progress());
    put("#deliverables", V.deliverables());
    put("#risk-rows", V.risks());
    put("#refl", V.reflection());
    put("#log-rows", V.logbook());
    put("#doc-grid", V.docs());
    put("#req-problem", V.esc(D.REQUEST.problem));
    put("#req-ask", V.esc(D.REQUEST.ask));
    put("#req-reason", V.esc(D.REQUEST.reason));

    const days = plan.duration;
    $$("[data-stat='duration']").forEach((el) => { el.dataset.to = days; });
    $$("[data-stat='tasks']").forEach((el) => { el.dataset.to = plan.tasks.length; });
    $$("[data-stat='critical']").forEach((el) => { el.dataset.to = plan.critical.length; });
    $$("[data-stat='overall']").forEach((el) => { el.dataset.to = V.overall(); });
    $(".ring")?.style.setProperty("--v", V.overall());
  }

  /* Filter nach Person (Vorgangsliste + Balkenplan) */
  function setupFilters() {
    $$(".filter").forEach((group) => {
      group.addEventListener("click", (e) => {
        const btn = e.target.closest("button[data-owner]");
        if (!btn) return;
        const owner = btn.dataset.owner;
        $$("button", group).forEach((b) => b.classList.toggle("is-on", b === btn));
        const scope = $(group.dataset.target);
        $$("[data-owner]", scope).forEach((row) => {
          row.classList.toggle("is-dim", owner !== "all" && row.dataset.owner !== owner);
        });
      });
    });
  }

  /* Klick auf PSP-Element → Vorgang im Netzplan zeigen */
  function setupPspJump() {
    $("#psp")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-task]");
      if (!btn) return;
      const node = $(`#net .node[data-task="${btn.dataset.task}"]`);
      if (!node) return;
      $("#netzplan").scrollIntoView({ behavior: "smooth", block: "start" });
      const wrap = $(".net__scroll");
      if (wrap.classList.contains("is-fit")) $("#net-fit").click();
      wrap.scrollTo({ left: node.offsetLeft - wrap.clientWidth / 2 + node.offsetWidth / 2, behavior: "smooth" });
      node.classList.remove("is-flash");
      void node.offsetWidth;
      node.classList.add("is-flash");
    });
  }

  /* Netzplan: Gesamtansicht ein-/ausschalten */
  function setupNetFit() {
    const btn = $("#net-fit");
    const wrap = $("#net");
    const canvas = $(".net__canvas", wrap);
    if (!btn || !canvas) return;
    btn.addEventListener("click", () => {
      const fit = !wrap.classList.contains("is-fit");
      wrap.classList.toggle("is-fit", fit);
      canvas.style.zoom = fit ? String(Math.max(0.5, Math.min(1, (wrap.clientWidth - 2) / canvas.offsetWidth))) : "";
      btn.textContent = fit ? "Normale Grösse" : "Kompaktansicht";
    });
  }

  /* Dokument-Viewer */
  function setupDocs() {
    const dlg = $("#viewer");
    $("#doc-grid")?.addEventListener("click", (e) => {
      const card = e.target.closest("[data-doc]");
      if (!card) return;
      const doc = D.DOCS[Number(card.dataset.doc)];
      $("#viewer-title").textContent = doc.title;
      $("#viewer-frame").src = doc.file;
      $("#viewer-open").href = doc.file;
      const dl = $("#viewer-dl");
      dl.hidden = !doc.download;
      if (doc.download) dl.href = doc.download;
      dlg.showModal();
    });
    $$("[data-close]", dlg).forEach((b) => b.addEventListener("click", () => dlg.close()));
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", () => { $("#viewer-frame").src = "about:blank"; });
  }

  /* Einblenden & Zähler */
  function countUp(el) {
    const to = Number(el.dataset.to || el.textContent);
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 900);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function setupReveal() {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add("is-in");
      $$("[data-stat]", en.target).forEach(countUp);
      if (en.target.matches("[data-stat]")) countUp(en.target);
      io.unobserve(en.target);
    }), { threshold: 0.15 });
    $$(".reveal, .stats, .ring-wrap, #bars").forEach((el) => io.observe(el));
  }

  /* Navigation: aktiver Bereich, Fortschritt, Tastatur (Präsentation) */
  function setupNav() {
    const sections = $$("main > section[id]");
    const links = $$(".nav a[href^='#']");
    const bar = $(".progress");
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      const y = scrollY + innerHeight * 0.35;
      let current = sections[0];
      sections.forEach((s) => { if (s.offsetTop <= y) current = s; });
      links.forEach((a) => a.classList.toggle("is-on", a.getAttribute("href") === `#${current.id}`));
      document.body.classList.toggle("is-scrolled", scrollY > 40);
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    addEventListener("keydown", (e) => {
      if (e.target.closest("input, textarea, select, dialog[open]")) return;
      const dir = { ArrowRight: 1, PageDown: 1, ArrowLeft: -1, PageUp: -1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      const y = scrollY + 10;
      const idx = sections.findIndex((s) => s.offsetTop > y);
      const curr = idx === -1 ? sections.length - 1 : idx - 1;
      const next = sections[Math.max(0, Math.min(sections.length - 1, curr + dir))];
      next.scrollIntoView({ behavior: "smooth" });
    });

    $("#menu-btn")?.addEventListener("click", () => document.body.classList.toggle("nav-open"));
    links.forEach((a) => a.addEventListener("click", () => document.body.classList.remove("nav-open")));
  }

  mount();
  setupFilters();
  setupPspJump();
  setupNetFit();
  setupDocs();
  setupReveal();
  setupNav();
})();
