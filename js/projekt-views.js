/* Projektwebsite – HTML-Bausteine für die einzelnen Bereiche */
(function (root) {
  "use strict";
  const D = root.ZRP;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const person = (id) => D.PEOPLE[id];
  const chip = (id) => `<span class="who" style="--c:${person(id).color}">${esc(person(id).name)}</span>`;
  const STATE_LABEL = { ok: "Grün", warn: "Gelb", bad: "Rot", open: "Offen" };

  function team(plan) {
    return D.TEAM.map((m, i) => {
      const mine = plan.tasks.filter((t) => t.owner === m.id);
      const days = mine.reduce((sum, t) => sum + t.days, 0);
      return `<article class="member reveal" style="--c:${person(m.id).color};--i:${i}">
        <div class="member__photo"><img src="${m.photo}" alt="Foto von ${esc(person(m.id).name)}" loading="lazy"></div>
        <div class="member__body">
          <h3>${esc(person(m.id).name)}</h3>
          <p class="member__role">${esc(m.role)}</p>
          <p>${esc(m.text)}</p>
          <div class="member__stats"><span><b>${mine.length}</b> Vorgänge</span><span><b>${days}</b> Tage</span></div>
        </div>
      </article>`;
    }).join("");
  }

  function goals() {
    return D.GOALS.map((g) => `<tr>
      <td><span class="tag">${g.id}</span></td><td>${esc(g.goal)}</td><td>${esc(g.measure)}</td>
      <td><span class="dot dot--${g.state}"></span>${esc(g.note)}</td></tr>`).join("");
  }

  function psp() {
    const names = Object.fromEntries(D.TASKS.map((t) => [t.id, t.name]));
    return `<div class="psp__root reveal">Zmittag-Radar</div>
      <div class="psp__phases">${D.PHASES.map((p, i) => `
        <div class="psp__phase reveal" style="--c:${p.color};--i:${i}">
          <div class="psp__head"><span>${p.id}.0</span>${esc(p.name)}</div>
          ${p.groups.map((g) => `<div class="psp__group"><div class="psp__gname"><span>${g.id}</span>${esc(g.name)}</div>
            ${g.items.map((id) => `<button class="psp__item" data-task="${id}"><span>${id}</span>${esc(names[id])}</button>`).join("")}
          </div>`).join("")}
        </div>`).join("")}</div>`;
  }

  function workPackages() {
    return D.WORK_PACKAGES.map((w) => {
      const t = D.TASKS.find((x) => x.id === w.id);
      const row = (k, v) => `<div class="wp__row"><dt>${k}</dt><dd>${esc(v)}</dd></div>`;
      return `<details class="wp reveal" style="--c:${person(w.owner).color}">
        <summary><span class="wp__id">${w.id}</span><span class="wp__title">${esc(t.name)}</span>${chip(w.owner)}<span class="wp__chev" aria-hidden="true"></span></summary>
        <dl>${row("Ziel", w.goal)}${row("Ergebnis", w.result)}${row("Schnittstellen", w.links)}${row("Aktivitäten", w.steps)}${row("Voraussetzungen", w.needs)}${row("Start / Ende", w.time)}${row("Aufwand", w.effort)}</dl>
      </details>`;
    }).join("");
  }

  function taskTable(plan) {
    return plan.tasks.map((t) => `<tr data-owner="${t.owner}" class="${t.critical ? "is-crit" : ""}">
      <td class="mono">${t.id}</td><td>${esc(t.name)}</td><td class="num">${t.days}</td><td>${chip(t.owner)}</td>
      <td class="mono">${t.pred.join(", ") || "–"}</td><td class="num">${t.es}</td><td class="num">${t.ef}</td><td class="num">${t.gp}</td></tr>`).join("");
  }

  function network(plan) {
    const lv = root.ZRPlan.levels(plan.tasks);
    const W = 196, H = 112, GX = 64, GY = 22, PAD = 24;
    const cols = new Map();
    plan.tasks.forEach((t) => cols.set(lv.get(t.id), [...(cols.get(lv.get(t.id)) || []), t]));
    const maxRows = Math.max(...[...cols.values()].map((c) => c.length));
    const height = PAD * 2 + maxRows * H + (maxRows - 1) * GY;
    const pos = new Map();
    cols.forEach((list, c) => {
      const colH = list.length * H + (list.length - 1) * GY;
      list.forEach((t, r) => pos.set(t.id, { x: PAD + c * (W + GX), y: (height - colH) / 2 + r * (H + GY) }));
    });
    const width = PAD * 2 + cols.size * (W + GX) - GX;
    const edges = plan.tasks.flatMap((t) => t.pred.map((p) => {
      const a = pos.get(p), b = pos.get(t.id);
      const crit = t.critical && plan.tasks.find((x) => x.id === p).critical && plan.tasks.find((x) => x.id === p).ef === t.es;
      const x1 = a.x + W, y1 = a.y + H / 2, x2 = b.x, y2 = b.y + H / 2, m = (x1 + x2) / 2;
      return `<path class="edge${crit ? " edge--crit" : ""}" d="M${x1},${y1} C${m},${y1} ${m},${y2} ${x2 - 6},${y2}" marker-end="url(#arr${crit ? "c" : ""})"/>`;
    })).join("");
    const nodes = plan.tasks.map((t) => {
      const p = pos.get(t.id);
      return `<div class="node${t.critical ? " node--crit" : ""}" data-task="${t.id}" style="left:${p.x}px;top:${p.y}px;--c:${person(t.owner).color}">
        <div class="node__head"><b>${t.id}</b><span>${esc(t.name)}</span></div>
        <div class="node__grid"><span title="Dauer">${t.days}</span><span title="Gesamtpuffer">${t.gp}</span><span title="Freier Puffer">${t.fp}</span></div>
        <div class="node__grid node__grid--2"><span title="FAZ">${t.es}</span><span title="FEZ">${t.ef}</span></div>
        <div class="node__grid node__grid--2"><span title="SAZ">${t.ls}</span><span title="SEZ">${t.lf}</span></div>
      </div>`;
    }).join("");
    return `<div class="net__canvas" style="width:${width}px;height:${height}px">
      <svg width="${width}" height="${height}" aria-hidden="true"><defs>
        <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="#5b6270"/></marker>
        <marker id="arrc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="#b8ff3c"/></marker>
      </defs>${edges}</svg>${nodes}</div>`;
  }

  function gantt(plan) {
    const total = plan.duration;
    const pct = (d) => `${(d / total) * 100}%`;
    const ticks = Array.from({ length: Math.floor(total / 10) + 1 }, (_, i) => i * 10)
      .map((d) => `<span style="left:${pct(d)}">${d}</span>`).join("");
    const rows = plan.tasks.map((t) => `<div class="gantt__row" data-owner="${t.owner}">
      <div class="gantt__label"><span class="mono">${t.id}</span>${esc(t.name)}</div>
      <div class="gantt__track">
        <div class="gantt__bar${t.critical ? " is-crit" : ""}" style="left:${pct(t.es)};width:${pct(t.days)};--c:${person(t.owner).color}" title="${esc(t.id)} · Tag ${t.es}–${t.ef} · ${esc(person(t.owner).name)}"></div>
        ${t.gp > 0 ? `<div class="gantt__slack" style="left:${pct(t.ef)};width:${pct(t.gp)}" title="Puffer ${t.gp} Tage"></div>` : ""}
      </div></div>`).join("");
    const ms = D.MILESTONES.map((m) => {
      const t = plan.tasks.find((x) => x.id === m.after);
      return `<div class="gantt__ms" style="left:${pct(t.ef)}" title="${esc(m.name)} (Tag ${t.ef})"><i></i><span>${m.id}</span></div>`;
    }).join("");
    return `<div class="gantt__scale"><div class="gantt__label"></div><div class="gantt__ticks">${ticks}</div></div>
      <div class="gantt__body"><div class="gantt__msl"><div class="gantt__label"></div><div class="gantt__mstrack">${ms}</div></div>${rows}</div>`;
  }

  function milestoneList(plan) {
    return D.MILESTONES.map((m) => {
      const t = plan.tasks.find((x) => x.id === m.after);
      return `<li><b>${m.id}</b><span>${esc(m.name)}</span><em>Tag ${t.ef}</em></li>`;
    }).join("");
  }

  function lights() {
    return D.LIGHTS.map((l, i) => `<div class="light reveal" style="--i:${i}">
      <div class="light__lamp" data-state="${l.state}"><i></i><i></i><i></i></div>
      <div><h4>${esc(l.label)} <small>${STATE_LABEL[l.state]}</small></h4><p>${esc(l.text)}</p></div></div>`).join("");
  }

  function progress() {
    return D.PROGRESS.map((p, i) => `<div class="bar reveal" style="--i:${i};--v:${p.value}">
      <div class="bar__top"><span>${esc(p.phase)}</span><b>${p.value}%</b></div><div class="bar__track"><div class="bar__fill"></div></div></div>`).join("");
  }

  function overall() {
    const weights = D.PHASES.map((ph) => D.TASKS.filter((t) => t.id.startsWith(ph.id + ".")).reduce((s, t) => s + t.days, 0));
    const total = weights.reduce((a, b) => a + b, 0);
    return Math.round(D.PROGRESS.reduce((s, p, i) => s + p.value * weights[i], 0) / total);
  }

  function deliverables() {
    const label = { done: "Abgegeben", now: "Heute", next: "Geplant" };
    return D.DELIVERABLES.map((d) => `<li class="tl tl--${d.state}"><span class="tl__date">${esc(d.date)}</span>
      <span class="tl__item">${esc(d.item)}<small>${esc(d.phase)}</small></span><span class="tl__state">${label[d.state]}</span></li>`).join("");
  }

  function risks() {
    return D.RISKS.map((r) => `<tr><td><span class="dot dot--${r.level}"></span>${esc(r.risk)}</td><td>${esc(r.impact)}</td><td>${esc(r.action)}</td></tr>`).join("");
  }

  function reflection() {
    const col = (title, cls, items) => `<div class="refl reveal ${cls}"><h3>${title}</h3><ul>${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`;
    return col("Das lief gut", "refl--good", D.REFLECTION.good) + col("Das war schwierig", "refl--hard", D.REFLECTION.hard) + col("Das machen wir nächstes Mal", "refl--next", D.REFLECTION.next);
  }

  function promptCell(text) {
    const MAX = 220;
    if (text.length <= MAX) return `«${esc(text)}»`;
    const cut = text.slice(0, text.lastIndexOf(" ", MAX));
    return `<details class="more"><summary>«${esc(cut)} …»<span>ganzen Prompt zeigen</span></summary>«${esc(text)}»</details>`;
  }

  function logbook() {
    return D.LOGBOOK.map((l) => `<tr><td class="mono nowrap">${esc(l.date)}</td><td>${esc(l.name)}</td><td>${esc(l.task)}</td>
      <td class="prompt">${promptCell(l.prompt)}</td><td>${esc(l.model)}</td><td>${esc(l.result)}</td>
      <td><span class="decision" data-d="${esc(l.decision)}">${esc(l.decision)}</span><small>${esc(l.why)}</small></td></tr>`).join("");
  }

  function docs() {
    return D.DOCS.map((d, i) => `<button class="doc reveal" style="--i:${i}" data-doc="${i}">
      <div class="doc__thumb">${d.thumb ? `<img src="${d.thumb}" alt="" loading="lazy">` : `<div class="doc__fake"><b>Projektantrag</b><span>«Food-Spots in Winterthur»</span><i></i><i></i><i></i><i></i></div>`}</div>
      <div class="doc__meta"><span class="tag">${esc(d.kind)}</span><h3>${esc(d.title)}</h3><span class="doc__open">Öffnen →</span></div></button>`).join("");
  }

  root.ZRPViews = Object.freeze({ team, goals, psp, workPackages, taskTable, network, gantt, milestoneList, lights, progress, overall, deliverables, risks, reflection, logbook, docs, esc });
})(window);
