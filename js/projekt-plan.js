/* Netzplan-Berechnung (Vorwärts- und Rückwärtsrechnung, kritischer Pfad) */
(function (root) {
  "use strict";

  function topoOrder(tasks) {
    const ids = new Set(tasks.map((t) => t.id));
    tasks.forEach((t) => t.pred.forEach((p) => {
      if (!ids.has(p)) throw new Error(`Vorgänger ${p} von ${t.id} ist unbekannt`);
    }));
    const order = [];
    const state = new Map();
    const byId = new Map(tasks.map((t) => [t.id, t]));
    const visit = (id) => {
      if (state.get(id) === "done") return;
      if (state.get(id) === "busy") throw new Error(`Zyklus bei ${id}`);
      state.set(id, "busy");
      byId.get(id).pred.forEach(visit);
      state.set(id, "done");
      order.push(id);
    };
    tasks.forEach((t) => visit(t.id));
    return order;
  }

  function schedule(tasks) {
    const order = topoOrder(tasks);
    const byId = new Map(tasks.map((t) => [t.id, t]));
    const succ = new Map(tasks.map((t) => [t.id, []]));
    tasks.forEach((t) => t.pred.forEach((p) => succ.get(p).push(t.id)));

    const es = new Map();
    const ef = new Map();
    order.forEach((id) => {
      const start = Math.max(0, ...byId.get(id).pred.map((p) => ef.get(p)));
      es.set(id, start);
      ef.set(id, start + byId.get(id).days);
    });
    const duration = Math.max(0, ...ef.values());

    const ls = new Map();
    const lf = new Map();
    [...order].reverse().forEach((id) => {
      const next = succ.get(id);
      const finish = next.length ? Math.min(...next.map((s) => ls.get(s))) : duration;
      lf.set(id, finish);
      ls.set(id, finish - byId.get(id).days);
    });

    const rows = tasks.map((t) => {
      const next = succ.get(t.id);
      const freeEnd = next.length ? Math.min(...next.map((s) => es.get(s))) : duration;
      const gp = ls.get(t.id) - es.get(t.id);
      return Object.freeze({
        ...t,
        succ: Object.freeze([...next]),
        es: es.get(t.id), ef: ef.get(t.id), ls: ls.get(t.id), lf: lf.get(t.id),
        gp, fp: freeEnd - ef.get(t.id), critical: gp === 0,
      });
    });

    return Object.freeze({
      duration,
      tasks: Object.freeze(rows),
      critical: Object.freeze(rows.filter((r) => r.critical).map((r) => r.id)),
    });
  }

  /* Spalte im Netzplan = längste Kette von Vorgängern */
  function levels(tasks) {
    const byId = new Map(tasks.map((t) => [t.id, t]));
    const memo = new Map();
    const level = (id) => {
      if (!memo.has(id)) {
        const preds = byId.get(id).pred;
        memo.set(id, preds.length ? 1 + Math.max(...preds.map(level)) : 0);
      }
      return memo.get(id);
    };
    return new Map(tasks.map((t) => [t.id, level(t.id)]));
  }

  const api = Object.freeze({ schedule, levels });
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.ZRPlan = api;
})(typeof window !== "undefined" ? window : globalThis);
