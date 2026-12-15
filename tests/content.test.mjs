import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
const data = (name) =>
  JSON.parse(
    readFileSync(new URL("../data/" + name + ".json", import.meta.url)),
  );
const formulas = data("formulas"),
  kin = data("kinematics"),
  bank = [...kin, ...data("problems")];
test("Every problem has a unique persistent key and a valid formula", () => {
  const seen = new Set();
  for (const p of bank) {
    assert.ok(Number.isFinite(p.answer) && p.question && p.solution);
    assert.equal(formulas[p.formula - 1]?.id, p.formula);
    assert.ok(!seen.has(p.id));
    seen.add(p.id);
  }
  assert.equal(Math.max(...seen) + 1, bank.length);
  assert.equal(new Set(bank.map((p) => p.question)).size, bank.length);
});
test("Kinematics, review questions and lesson references", () => {
  assert.ok(kin.length >= 80);
  for (const p of kin)
    assert.ok(p.topic && formulas[p.formula - 1].chapter === 2);
  const course = data("course");
  for (const l of data("lessons"))
    assert.equal(course[parseInt(l.name)].review.length, 2);
});
test("Independent checks of selected kinematics answers", () => {
  for (const [key, value] of [
    [10, 20 - 5 * (12 / 8) ** 2],
    [103, 12 * 3],
    [104, 2 + Math.sqrt(12)],
    [105, 4 + 4 + 4],
    [201, (4 + 5 * 2 ** 2) / 2],
  ]) {
    assert.ok(Math.abs(kin.find((p) => p.id === key).answer - value) < 1e-6);
  }
});
