let mathPapers,
  mathMode = false;
const M = (ru, en) => (document.documentElement.lang === "en" ? en : ru);
const mName = (t) => M(t[1], t[2]);
const subjectBar = document.createElement("div");
subjectBar.className = "subjects";
document.querySelector("header").after(subjectBar);
let swipe;
document.addEventListener(
  "touchstart",
  (e) => {
    swipe = null;
    if (
      e.touches.length !== 1 ||
      visualViewport?.scale > 1 ||
      e.target.closest(
        "canvas,dialog,input,textarea,select,.eq,#paperView,.controls,.tools,.tabs",
      )
    )
      return;
    swipe = e.touches[0];
  },
  { passive: true },
);
document.addEventListener(
  "touchend",
  (e) => {
    if (!swipe) return;
    const dx = e.changedTouches[0].clientX - swipe.clientX,
      dy = e.changedTouches[0].clientY - swipe.clientY;
    swipe = null;
    if (
      Math.abs(dx) > 78 &&
      Math.abs(dx) > 2.2 * Math.abs(dy) &&
      dx < 0 !== mathMode
    )
      jump(mathMode ? "home" : "math");
  },
  { passive: true },
);
document.addEventListener("touchcancel", () => (swipe = null));
function subject(on, route) {
  mathMode = on;
  document.documentElement.classList.toggle("maths", on);
  subjectBar.innerHTML = `<a href="#home" class="${on ? "" : "here"}">Физика</a><a href="#math" class="${on ? "here" : ""}">Математика</a>`;
  const routes = {
    home: "math",
    book: "mbook",
    series: "mpractice",
    papers: "mbook",
    sheet: "msheet",
    progress: "mprogress",
  };
  for (const a of document.querySelectorAll("header a,#drawer a")) {
    const base = (a.dataset.base ??= a.hash.slice(1));
    a.href = "#" + (on ? routes[base] : base);
    a.classList.toggle("active", a.hash === "#" + route);
  }
  mathMeter();
}
function mathMeter() {
  $("meter").textContent = mathMode
    ? mathTopics.filter((t) => S.math?.[t[0]]?.done).length +
      " / " +
      mathTopics.length
    : Object.values(S.done).filter(Boolean).length + " / " + D.length;
}
function mathView(type, id) {
  const all = Object.entries(mathPapers).flatMap(([paper, p]) =>
    p.items.map(([code, page, mark], i) => ({
      code,
      page,
      mark,
      paper,
      no: i + 1,
      key: "M" + paper + "-" + (i + 1),
    })),
  );
  const byCode = (c) => all.filter((q) => q.code === c);
  const topic = (c) => mathTopics.find((t) => t[0] === c);
  const exam = (q) =>
    `9709/${q.paper[0] + q.paper[2]} · ${q.paper[1] === "J" ? "Jun" : "Nov"} 2024 · № ${q.no}`;
  const root = $("page");
  const selected = topic(id) || mathTopics[0];
  const [code, ru, en, eq, why, extra, drill] = selected;
  const state = ((S.math ??= {})[code] ??= {});
  const heading = `<a href="#math">← Mathematics　/　9709</a>`;
  const list = (items) =>
    items
      .map(
        (q) =>
          `<a class=mitem href="#mread/${q.key}"><span>${exam(q)}</span><small>${S.papers?.[q.key]?.done ? M("Завершено", "Completed") : S.papers?.[q.key]?.retry ? M("Повторить", "Review") : "→"}</small></a>`,
      )
      .join("");
  if (type === "mread") {
    const q = all.find((x) => x.key === id);
    if (q) {
      reader(
        {
          ...mathPapers[q.paper],
          key: q.key,
          label: exam(q),
          start: q.page,
          mark: q.mark,
          back: "mbook/" + q.code,
        },
        "qp",
      );
      return;
    }
  }
  if (type === "mbook") {
    root.innerHTML =
      heading +
      `<h1>Cambridge 9709</h1><div class="row tools"><select id=mTopic><option value="">Все разделы</option>${mathTopics.map((t) => `<option value="${t[0]}">${mName(t)}</option>`).join("")}</select><select id=mPaper><option value="">${M("Все работы", "All papers")}</option>${["Pure 1", "Pure 2", "Pure 3", "Mechanics", "Statistics 1", "Statistics 2"].map((t, i) => `<option value="${i + 1}">${t}</option>`).join("")}</select></div><label><input type=checkbox id=retryOnly> Повторить</label><div id=mResults></div>`;
    $("mTopic").value = topic(id) ? id : "";
    function results() {
      let rows = all.filter(
        (q) =>
          (!$("mTopic").value || q.code === $("mTopic").value) &&
          (!$("mPaper").value || q.paper[0] === $("mPaper").value) &&
          (!$("retryOnly").checked || S.papers?.[q.key]?.retry),
      );
      $("mResults").innerHTML =
        `<p>${M("Найдено", "Matches")} · ${rows.length}</p>` +
        mathTopics
          .map((t) => {
            const group = rows.filter((q) => q.code === t[0]);
            return group.length
              ? `<h2><a href="#mtopic/${t[0]}">${mName(t)}</a></h2>` +
                  list(group)
              : "";
          })
          .join("");
    }
    $("mTopic").onchange =
      $("mPaper").onchange =
      $("retryOnly").onchange =
        results;
    results();
    return;
  }
  if (type === "msheet" || type === "mpractice") {
    root.innerHTML =
      heading +
      `<h1>${type === "msheet" ? "Формулы" : M("Тренировка", "Practice")}</h1>` +
      mathTopics
        .map(
          (t) =>
            `<a class="card mcard" href="#mtopic/${t[0]}"><small>${mName(t)}</small><br><b>${type === "msheet" ? t[3] : t[6](3)[0]}</b></a>`,
        )
        .join("");
    return;
  }
  if (type === "mtopic") {
    S.lastMath = code;
    save();
    const n =
        Number.isInteger(state.n) && state.n >= 3 && state.n <= 12
          ? state.n
          : 3,
      [question, answer, solution] = drill(n);
    root.innerHTML =
      heading +
      `<h1>${mName(selected)}</h1><article><div class=eq>${eq}</div><h2>Откуда это берётся</h2><p>${why}</p><div class=eq>${extra}</div></article>
  <article><small>${M("Тренировка", "Practice")} · ${n - 2} / 10</small><p>${question}</p><form class=row id=mSolve><input class=ans required placeholder="Ответ" aria-label="Ответ"><button class=go>Проверить</button></form><p id=mFeedback role=status>${state.won?.[n] ? "Решено" : ""}</p><details><summary>Разбор решения</summary><p>${solution} = ${fmt(answer)}</p></details><button id=newValues>Сменить числа</button></article>
  <label class=row><input type=checkbox id=mKnow ${state.done ? "checked" : ""}>Тему знаю</label>
  <h2>Cambridge · ${byCode(code).length}</h2>${list(byCode(code))}<a class=mitem href="#msheet">Формулы</a>`;
    mathLab(code);
    $("mKnow").onchange = (e) => {
      state.done = e.target.checked;
      save();
    };
    $("newValues").onclick = () => {
      state.n = n === 12 ? 3 : n + 1;
      save();
      mathView(type, id);
    };
    $("mSolve").onsubmit = (e) => {
      e.preventDefault();
      const value = readAnswer(e.target.querySelector("input").value);
      const ok =
        Number.isFinite(value) &&
        Math.abs(value - answer) <= Math.abs(answer) * 0.005 + 1e-10;
      if (ok) {
        (state.won ??= {})[n] = true;
        save();
      }
      $("mFeedback").textContent = ok
        ? M("Верно", "Correct") + " · " + fmt(answer)
        : M("Проверь вычисления. Допуск 0,5%.", "Try again. Tolerance 0.5%.");
    };
    return;
  }
  if (type === "mprogress") {
    root.innerHTML =
      heading +
      `<h1>Прогресс</h1><article><h2>${$("meter").textContent} · ${M("тем", "topics")}</h2><p>${mathTopics.reduce((a, t) => a + Object.keys(S.math?.[t[0]]?.won || {}).length, 0)} / 300 · ${M("тренировок", "drills")}</p><p>${all.filter((q) => S.papers?.[q.key]?.done).length} / ${all.length} · Cambridge</p><button onclick="backup()">Скачать копию</button></article><h2>Повторить</h2>${list(all.filter((q) => S.papers?.[q.key]?.retry)) || "—"}`;
    return;
  }
  const last = topic(S.lastMath) || mathTopics[0];
  root.innerHTML =
    `<div class=hero><small>MATHEMATICS　/　AS & A LEVEL　9709</small><h1>${mName(last)}</h1><p>${last[3]}</p><div class=row><a class=go href="#mtopic/${last[0]}">Продолжить</a><a href="#msheet">Формулы</a></div></div>
 <div class=library><button onclick="jump('mpractice')"><strong>${M("Тренировка", "Practice")}</strong><small>30 × 10</small></button><button onclick="jump('mbook')"><strong>Cambridge</strong><small>${all.length} · 9709</small></button></div>
 <h2>Разделы курса</h2>` +
    [
      [0, 9, "Pure Mathematics 1"],
      [9, 15, "Pure Mathematics 2 & 3"],
      [15, 20, "Mechanics"],
      [20, 25, "Statistics 1"],
      [25, 30, "Statistics 2"],
    ]
      .map(
        ([a, b, name]) =>
          `<details class=chapter ${mathTopics.slice(a, b).includes(last) ? "open" : ""}><summary><b>${name}</b><small class=push>${b - a}</small></summary>${mathTopics
            .slice(a, b)
            .map(
              (t) =>
                `<a href="#mtopic/${t[0]}">${mName(t)}<small>${S.math[t[0]]?.done ? "Изучено" : byCode(t[0]).length}</small></a>`,
            )
            .join("")}</details>`,
      )
      .join("") +
    `<p><a href="https://www.cambridgeinternational.org/Images/697427-2026-2027-syllabus.pdf">Cambridge 9709 · Syllabus</a></p>`;
}
// Plot in mathematical coordinates, with one adjustable parameter per lesson.
function mathLab(code) {
  const set = {
    q: [
      "y = x² + c",
      "c",
      -4,
      4,
      (x, a) => x * x + a,
      (a) =>
        "D = " +
        fmt(-4 * a) +
        " · " +
        M("Корней", "Real roots") +
        " " +
        (a > 0 ? 0 : a < 0 ? 2 : 1),
    ],
    f: [
      "y = (x − h)²",
      "h",
      -4,
      4,
      (x, a) => (x - a) ** 2,
      (a) => "x₀ = " + fmt(a),
    ],
    t: [
      "y = 2 sin(kx)",
      "k",
      0.5,
      3,
      (x, a) => 2 * Math.sin(a * x),
      (a) => "T = " + fmt((2 * Math.PI) / a),
    ],
    d: [
      "y = x² / 2",
      "x₀",
      -2.5,
      2.5,
      (x) => (x * x) / 2,
      (a) => "dy/dx = " + fmt(a),
    ],
    i: [
      "y = x² / 2",
      "b",
      0,
      3,
      (x) => (x * x) / 2,
      (a) => "∫₀ᵇ y dx = " + fmt(a ** 3 / 6),
    ],
    k: [
      "v(t) = 1 + at",
      "a",
      -1,
      1,
      (x, a) => (x < 0 ? NaN : 1 + a * x),
      (a) => "s(4) = " + fmt(4 + 8 * a),
    ],
    g: [
      "X ~ N(0, σ²)",
      "σ",
      0.4,
      2,
      (x, a) => Math.exp((-x * x) / (2 * a * a)) / (a * Math.sqrt(2 * Math.PI)),
      (a) => "Var(X) = " + fmt(a * a),
    ],
    e: [
      "y = exp(kx)",
      "k",
      -2,
      2,
      (x, a) => Math.exp(a * x),
      (a) => "y′(0) = " + fmt(a),
    ],
    l: [
      "y = logₐ(x)",
      "a",
      1.2,
      4,
      (x, a) => (x > 0 ? Math.log(x) / Math.log(a) : NaN),
      (a) => "logₐ(a²) = 2",
    ],
  }[code];
  if (!set) return;
  const [title, label, min, max, fn, read] = set;
  const area = document.createElement("article");
  area.innerHTML = `<b>${title}</b><svg viewBox="0 0 320 192" width="100%" style="display:block;margin:16px auto;background:#060e1a" role="img" aria-label="${title}"></svg><label>${label} = <output></output><input type=range min="${min}" max="${max}" step="0.1" value="${Math.min(max, Math.max(min, 1.5))}"></label><small></small>`;
  $("page").querySelector("article").after(area);
  const input = area.querySelector("input");
  input.oninput = () => {
    const a = Number(input.value),
      Y = (y) => 96 - y * (code === "g" ? 90 : 20),
      X = (x) => 160 + 32 * x;
    const path = (func, start = -5, end = 5) =>
      Array.from({ length: 321 }, (_, j) => {
        const x = start + ((end - start) * j) / 320,
          y = func(x, a);
        return Number.isFinite(y) ? X(x) + "," + Y(y) : "";
      }).join(" ");
    let svg = "";
    for (let x = 0; x <= 320; x += 32)
      svg += `<path stroke="#22344a" d="M${x} 0v192"/>`;
    svg += '<path stroke="#819ab4" d="M0 96h320 M160 0v192"/>';
    if (code === "i")
      svg += `<polygon fill="#75eacf55" points="160,96 ${path(fn, 0, a)} ${X(a)},96"/>`;
    if (code === "d")
      svg += `<polyline stroke="#ffbd8d" stroke-width="2" points="${path((x) => a * x - (a * a) / 2)}"/><circle cx="${X(a)}" cy="${Y(fn(a))}" r="4" fill="#ffbd8d"/>`;
    area.querySelector("svg").innerHTML =
      svg +
      `<polyline points="${path(fn)}" stroke="#8ef1d6" stroke-width="2.5" fill="none"/>`;
    area.querySelector("output").textContent = fmt(a);
    area.querySelector("small").textContent = read(a);
  };
  input.oninput();
}
