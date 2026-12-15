const $ = (id) => document.getElementById(id);
const fmt = (x) => Number(x.toPrecision(6)).toString().replace(".", ",");
const key = "orbit9702v1";
let S = {
  i: 5,
  done: {},
  notes: {},
  win: {},
  seed: {},
  problem: {},
  errors: {},
};
let D, C, oral, F, Q, i, f, frame, answers, steps;
const solved = (id) => S.problem?.[id] === true;
const pad = (n) => String(n).padStart(2, "0");
const lessonName = (j) => D[j][0].split(" · ")[0].replace(/^\S+ /, "");
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(S));
  } catch {
    $("notice").textContent =
      "Сохранение недоступно. Скачай копию в разделе «Прогресс».";
  }
  mathMeter();
}
function home() {
  let k = parseInt(D[S.i][0]),
    count = Q.filter((o) => o.k === k).length;
  $("page").innerHTML =
    `<div class="hero"><small>ФИЗИКА　 /　 AS & A LEVEL　 9702</small>
 <h1>${C[k]}</h1><p>Урок ${D[S.i][0].split(" ")[0]}　 ${lessonName(S.i)}</p>
 <div class=row><a class=go href="#learn/${S.i}">Продолжить</a><button onclick="byTopic('book',${k})">${count} ${noun(count)}</button></div></div>
 <div class=library><button onclick="practiceMode('series',0)"><strong>Серии задач</strong><small>78 серий　/　312 пунктов</small></button><button onclick="practiceMode('papers',0)"><strong>Cambridge 9702</strong><small>108 подборок с ответами</small></button></div>${egeLink(false)}<section class=directory><div class=row><h2>Разделы курса</h2><span class=push>${D.length} уроков</span></div>
 <div class=tabs>${["Все", "AS", "A Level", "Практика"].map((v, j) => `<button data-group="${j}">${v}</button>`).join("")}</div>
 <div id=chapters></div></section>`;
  const tabs = document.querySelectorAll(".tabs button");
  function render(group) {
    tabs.forEach((b, j) => {
      b.classList.toggle("selected", j === group);
      b.onclick = () => render(j);
    });
    $("chapters").innerHTML = C.map((name, n) => {
      if (!n || (group && group !== (n <= 11 ? 1 : n <= 25 ? 2 : 3))) return "";
      let ids = D.map((d, id) => id).filter((id) => parseInt(D[id][0]) === n);
      const done = ids.filter((id) => S.done[id]).length;
      const total = Q.filter((o) => o.k === n).length;
      const [first, ru, en] = physicalGroup(n);
      return (
        (n === first ? band(M(ru, en), first) : "") +
        `<details class=chapter><summary><span class=num>${pad(n)}</span><b>${name}</b><span class=push>${done} / ${ids.length}</span></summary>
 ${ids.map((id) => `<a href="#learn/${id}">${lessonName(id)}<small>${S.done[id] ? "Изучено" : D[id][0].split(" ")[0]}</small></a>`).join("")}
 <div class=row><button onclick="byTopic('book',${n})">${total} ${noun(total)}</button><button onclick="practiceMode('series',${n})">Серии</button><button onclick="practiceMode('papers',${n})">Cambridge</button><button onclick="byTopic('sheet',${n})">Формулы</button></div></details>`
      );
    }).join("");
  }
  render(0);
}
function noun(n) {
  return n % 100 >= 11 && n % 100 <= 14
    ? "задач"
    : n % 10 == 1
      ? "задача"
      : n % 10 >= 2 && n % 10 <= 4
        ? "задачи"
        : "задач";
}
function progress() {
  $("page").innerHTML =
    `<h1>Прогресс</h1><article><h2>Изучено уроков　${$("meter").textContent}</h2><h2>Решено задач　${Q.filter((o) => solved(o.id)).length} / ${Q.length}</h2><p>Серий пройдено полностью　${cases.filter((c, i) => Array.from({ length: 9 }, (_, v) => attempt(i, v + 1)).some((r) => r.won?.length === 4)).length} / 78<br>Подборок Cambridge завершено　${papers.filter((p) => S.papers?.[p.key]?.done).length} / 108</p><button onclick="filters.book={k:0,m:4,s:''};jump('book')">Повторить ошибки</button></article>
 <article><h2>Перенос данных</h2><p>Уроки, решения и заметки сохраняются на этом устройстве. Для переноса со старой версии выбери файл Orbit.json.</p>
 <button class=go onclick="backup()">Скачать копию</button>
 <label>Восстановить из копии <input type=file accept=".json" onchange="restore(this)"></label></article>
 <a href="https://www.cambridgeinternational.org/Images/664565-2025-2027-syllabus.pdf">Программа Cambridge Physics 9702</a>`;
}
function backup() {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(S)], { type: "application/json" }),
  );
  a.download = "Orbit.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function restore(el) {
  try {
    const r = JSON.parse(await el.files[0].text());
    if (
      !Number.isInteger(r.i) ||
      !D[r.i] ||
      !["notes", "done", "win", "seed"].every(
        (k) => r[k] && typeof r[k] == "object",
      ) ||
      !Object.values(r.seed).every(Number.isInteger)
    )
      throw Error();
    if (confirm("Заменить текущий прогресс данными из копии?")) {
      S = { ...r, problem: r.problem || {}, errors: r.errors || {} };
      save();
      jump("home");
    }
  } catch {
    alert("Не удалось прочитать копию прогресса.");
  }
}
function jump(v) {
  if (location.hash === "#" + v) navigate();
  else location.hash = v;
}
function byTopic(type, k) {
  filters[type] = { k, s: "", m: 0 };
  positions[type] = 0;
  jump(type);
}
let previous = "",
  positions = {};
function navigate() {
  closeReader?.();
  const from = previous;
  let [type, suffix] = location.hash.slice(1).split("/"),
    id = Number(suffix);
  if (["sheet", "book", "home", "series", "papers"].includes(previous))
    positions[previous] = window.scrollY;
  previous = type || "home";
  cancelAnimationFrame(frame);
  const active =
    {
      formula: "sheet",
      problem: "book",
      series: "book",
      case: "book",
      papers: "book",
      reader: "book",
      learn: "home",
    }[type] ||
    type ||
    "home";
  const isMath = [
    "math",
    "mtopic",
    "graphs",
    "params",
    "mege",
    "mkim",
    "mbook",
    "msheet",
    "mread",
    "mprogress",
    "mpractice",
  ].includes(type);
  document.body.className =
    !type || type === "home" || type === "math" ? "home" : "inside";
  window.paintSky();
  for (const link of document.querySelectorAll("nav a"))
    link.classList.toggle("active", link.hash === "#" + active);
  subject(
    isMath,
    isMath ? { mread: "mbook", mtopic: "math" }[type] || type : active,
  );
  functionSky();
  if (type === "params") params(id);
  else if(type==="mkim" || type==="pkim") kimPage(type==="mkim",id);
  else if (type === "mege" || type === "ege") egePage(type === "mege", id);
  else if (type === "graphs") graphPage(id);
  else if (isMath) mathView(type, suffix);
  else if (type === "book" || type === "sheet") catalog(type);
  else if (type === "formula" && F[id]) explain(F[id]);
  else if (type === "problem" && Q[id]) question(Q[id]);
  else if (type === "series") series();
  else if (type === "case" && cases[id]) caseView(id);
  else if (type === "reader" && papers.some((p) => p.key === suffix))
    reader(
      papers.find((p) => p.key === suffix),
      location.hash.endsWith("/ms") ? "ms" : "qp",
    );
  else if (type === "papers") originals();
  else if (type === "progress") progress();
  else if (type === "learn") show(D[id] ? id : S.i);
  else home();
  scrollTo(0, positions[previous] || 0);
  if (previous === "home" || previous === "math") window.orbitScroll?.();
  if (from && motionEnabled()) {
    $("page").animate(
      [
        {
          opacity: 0,
          transform:
            "perspective(850px) translateZ(-65px) translateY(18px) rotateX(3deg)",
        },
        { opacity: 1, transform: "none" },
      ],
      { duration: 430, easing: "cubic-bezier(.18,.72,.26,1)" },
    );
    if (previous === "home" || previous === "math")
      $("planet").animate(
        [
          { opacity: 0, scale: "1.45", rotate: "-16deg" },
          { opacity: 1, scale: "1", rotate: "0deg" },
        ],
        { duration: 770, easing: "ease-out" },
      );
  }
}
async function start() {
  const load = async (name) => {
    const r = await fetch("data/" + name + ".json");
    if (!r.ok) throw Error(name);
    return r.json();
  };
  const [
    course,
    lessons,
    formulas,
    base,
    kinematics,
    archive,
    mathArchive,
    marks,
    egeData,
  ] = await Promise.all(
    [
      "course",
      "lessons",
      "formulas",
      "problems",
      "kinematics",
      "papers",
      "maths",
      "marks",
      "ege",
    ].map(load),
  );
  papers = archive;
  mathPapers = mathArchive;
  markIndex = marks;
  egeCatalog = egeData;
  C = course.map((c) => c.name);
  oral = course.map((c) => c.review);
  D = lessons.map((l) => [l.name, l.text, l.input, l.output, l.equation]);
  F = formulas.map((o) => ({
    j: o.id - 1,
    k: o.chapter,
    title: o.title,
    e: o.expression,
    d: o.derivation,
  }));
  Q = [...base, ...kinematics]
    .sort((a, b) => a.id - b.id)
    .map((o) => ({
      ...F[o.formula - 1],
      id: o.id,
      q: o.question,
      r: o.solution,
      a: o.answer,
      mix: o.mixed,
      topic: o.topic,
    }));
  try {
    Object.assign(S, JSON.parse(localStorage.getItem(key)));
  } catch {}
  if (!D[S.i]) S.i = 5;
  save();
  initLanguage();
  window.onhashchange = () => {
    if (
      motionEnabled() &&
      document.startViewTransition &&
      previous === "home" &&
      scrollY < 300
    )
      document.startViewTransition(navigate);
    else navigate();
  };
  navigate();
  if ("serviceWorker" in navigator)
    navigator.serviceWorker.register("./sw.js").catch(() => {
      $("notice").textContent = "Офлайн-режим пока недоступен.";
    });
}
window.addEventListener("beforeinstallprompt", (evt) => {
  evt.preventDefault();
  $("install").hidden = false;
  $("install").onclick = () => {
    evt.prompt();
    $("install").hidden = true;
  };
});
start().catch((err) => {
  console.error(err);
  $("page").innerHTML =
    '<p>Не удалось загрузить курс. Проверь соединение.</p><button onclick="location.reload()">Обновить</button>';
});
