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

test("All practice variants produce four finite answers", async () => {
  const vm = await import("node:vm");
  const fs = await import("node:fs");
  const source = fs.readFileSync(
    new URL("../data/series.js", import.meta.url),
    "utf8",
  );
  const series = vm.runInNewContext(source + ";cases", { fmt: String });
  assert.equal(series.length, 78);
  for (const item of series)
    for (let n = 1; n <= 9; n++) {
      const { parts } = item.build(n);
      assert.equal(parts.length, 4);
      for (const part of parts)
        assert.ok(Number.isFinite(part.answer), item.name);
    }
});

test("Each paper has a unique question PDF and linked mark scheme", async () => {
  const fs = await import("node:fs");
  const papers = JSON.parse(
    fs.readFileSync(new URL("../data/papers.json", import.meta.url)),
  );
  assert.equal(new Set(papers.map((p) => p.qp.url)).size, 108);
  for (const p of papers)
    for (const file of [p.qp, p.ms]) {
      assert.equal(
        new URL(file.url).origin,
        "https://pmt.physicsandmathstutor.com",
      );
      assert.ok(file.pages > 0);
    }
});

test("9709 topic links, page bounds and practice generators", async () => {
  const vm = await import("node:vm");
  const topics = vm.runInNewContext(
    readFileSync(new URL("../data/math-topics.js", import.meta.url), "utf8") +
      ";mathTopics",
  );
  const archive = data("maths");
  const codes = new Set(topics.map((t) => t[0]));
  assert.equal(codes.size, 30);
  for (const topic of topics) {
    for (let n = 3; n <= 12; n++) assert.ok(Number.isFinite(topic[6](n)[1]));
  }
  for (const { items, qp, ms } of Object.values(archive)) {
    for (const [code, page, mark] of items) {
      assert.ok(
        codes.has(code) &&
          page >= 1 &&
          page <= qp.pages &&
          mark >= 1 &&
          mark <= ms.pages,
      );
    }
  }
});

test("Formula banks and all generated calculations render with local KaTeX", async () => {
  const vm = await import("node:vm");
  const { createRequire } = await import("node:module");
  const katex = createRequire(import.meta.url)("../vendor/katex.min.js");
  const source = (path) =>
    readFileSync(new URL("../" + path, import.meta.url), "utf8");
  const { physicsTex, mathTex, lessonTex, cases, numericTex } =
    vm.runInNewContext(
      source("data/notation.js") +
        source("data/series.js") +
        "\nfunction numericTex" +
        source("src/notebook.js").split("function numericTex")[1] +
        "\n;({physicsTex,mathTex,lessonTex,cases,numericTex})",
      { fmt: (n) => Number(n.toPrecision(6)).toString().replace(".", ",") },
    );
  assert.equal(physicsTex.length, formulas.length);
  assert.equal(mathTex.length, 30);
  assert.equal(lessonTex.length, data("lessons").length);
  for (const row of [...physicsTex, ...lessonTex, ...mathTex.flat()]) {
    for (const tex of row.split(";"))
      katex.renderToString(tex, { displayMode: true });
  }
  for (const task of cases)
    for (let v = 1; v <= 9; v++) {
      for (const part of task.build(v).parts)
        katex.renderToString(numericTex(part.calculation));
    }
});

test("Exam help points to valid mark scheme pages and numbered rows", () => {
  const m = data("marks");
  for (const [id, p] of Object.entries(data("maths"))) {
    assert.equal(m[id].y.length, p.items.length);
    p.items.forEach(([, q, mark], i) => {
      assert.ok(m[id].y[i] > 0 && m[id].y[i] < 545);
      if (i && mark === p.items[i - 1][2])
        assert.ok(m[id].y[i] > m[id].y[i - 1]);
    });
  }
  for (const pack of data("papers")) {
    const rows = m[pack.key];
    assert.ok(Object.keys(rows).length);
    Object.values(rows).forEach(([page, y, x, right], i) => {
      assert.ok(
        rows[i + 1] && page >= 1 && page <= pack.ms.pages && y > 0 && y < 1000,
      );
      if (pack.key.endsWith("m")) assert.ok(right > x && right < 1000);
    });
  }
});

test("Parameter plots agree with root equations and critical counts", async () => {
  const vm = await import("node:vm");
  const { parameterLabs, labRoots } = vm.runInNewContext(
    readFileSync(new URL("../data/parameters.js", import.meta.url), "utf8") +
      ";({parameterLabs,labRoots})",
  );
  const expected = [
    [1, 0, 1],
    [0, 1, 2],
    [1, 1, 0],
    [0, Infinity, 2],
    [1, 0, 1],
    [0, 1, 1],
    [0, 1, 1],
    [2, 3, 2],
    [2, 4, 3, 2],
  ];
  parameterLabs.forEach((lab, i) => {
    lab[10].forEach((a, j) =>
      assert.equal(labRoots(lab, a)?.length ?? Infinity, expected[i][j]),
    );
    for (let v = -40; v <= 40; v++)
      for (const x of labRoots(lab, v / 10) || []) {
        assert.ok(Math.abs(lab[7](x, v / 10) - lab[8](x, v / 10)) < 1e-5);
      }
  });
});
test("Exam catalogue and finite numerical drill answers", async () => {
  const vm = await import("node:vm");
  const sets = vm.runInNewContext(
    readFileSync(new URL("../data/ege-drills.js", import.meta.url), "utf8") +
      ";egeDrills",
  );
  const bank = data("ege");
  for (const [sub, count] of [
    ["math", 19],
    ["physics", 26],
  ]) {
    assert.equal(sets[sub].length, count);
    sets[sub].forEach((build, i) => {
      assert.ok(bank[sub][i][1].length);
      for (let n = 3; n <= 12; n++) assert.ok(Number.isFinite(build(n)[3]));
    });
  }
});
