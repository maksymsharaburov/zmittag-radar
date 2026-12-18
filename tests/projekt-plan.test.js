const test = require("node:test");
const assert = require("node:assert/strict");
const { schedule } = require("../js/projekt-plan.js");
const { TASKS } = require("../js/projekt-data.js");

const byId = (rows) => Object.fromEntries(rows.map((r) => [r.id, r]));

test("schedule computes forward and backward pass for a small graph", () => {
  const plan = schedule([
    { id: "A", days: 2, pred: [] },
    { id: "B", days: 3, pred: ["A"] },
    { id: "C", days: 1, pred: ["A"] },
    { id: "D", days: 2, pred: ["B", "C"] },
  ]);
  const t = byId(plan.tasks);
  assert.equal(plan.duration, 7);
  assert.deepEqual([t.C.es, t.C.ef, t.C.ls, t.C.lf], [2, 3, 4, 5]);
  assert.equal(t.C.gp, 2);
  assert.equal(t.C.fp, 2);
  assert.equal(t.B.critical, true);
  assert.equal(t.C.critical, false);
});

test("schedule does not mutate the input", () => {
  const input = Object.freeze([Object.freeze({ id: "A", days: 1, pred: Object.freeze([]) })]);
  const plan = schedule(input);
  assert.equal(plan.tasks[0].es, 0);
  assert.equal(input[0].es, undefined);
});

test("schedule rejects unknown predecessors and cycles", () => {
  assert.throws(() => schedule([{ id: "A", days: 1, pred: ["X"] }]), /unbekannt/);
  assert.throws(() => schedule([
    { id: "A", days: 1, pred: ["B"] },
    { id: "B", days: 1, pred: ["A"] },
  ]), /Zyklus/);
});

test("Zmittag-Radar plan matches the team's Netzplan (78 days)", () => {
  const plan = schedule(TASKS);
  const t = byId(plan.tasks);
  assert.equal(plan.duration, 78);
  assert.deepEqual([t["3.1.1"].es, t["3.1.1"].ef], [24, 34]);
  assert.deepEqual([t["4.1.3"].es, t["4.1.3"].ef], [55, 60]);
  assert.equal(t["2.2.3"].gp, 2);
  assert.equal(t["3.2.3"].gp, 4);
  assert.equal(t["4.2.1"].gp, 4);
  assert.equal(t["3.1.2"].fp, 1);
  assert.equal(t["5.2.3"].ef, 78);
  assert.equal(plan.critical.includes("3.2.2"), true);
});
