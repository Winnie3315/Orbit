let egeCatalog;
const paramLink = () =>
  '<a class="graphLink" href="#params"><strong>Задачи с параметром</strong><span>9 уроков · № 18 →</span></a>';
const egeLink = (math) =>
  `<a class="graphLink" href="#${math ? "mege" : "ege"}"><strong>ЕГЭ · ${math ? "Профиль" : "Физика"}</strong><span>${math ? 19 : 26} разделов →</span></a>`;
function params(id) {
  const done = (S.params ??= {});
  const count = parameterLabs.filter((_, i) => done[i]).length;
  const menu = parameterLabs
    .map(
      (lab, i) =>
        `<a class=mitem href="#params/${i + 1}">${pad(i + 1)}　${lab[0]}<small>${done[i] ? "Изучено" : "→"}</small></a>`,
    )
    .join("");
  const lab = parameterLabs[id - 1];
  if (!lab) {
    $("page").innerHTML =
      `<a href="#math">← Математика</a><h1>Параметры</h1><p>Представь, что a — ручка настройки. Повернул её, зафиксировал число и решаешь уравнение по x. Задача с параметром просит выяснить, при каких настройках меняется ответ.</p>
  <a class=go href="#params/${parameterLabs.findIndex((_, i) => !done[i]) + 1 || 1}">${count ? "Продолжить" : "Начать с нуля"}</a>
  <h2>Уроки · ${count} / 9</h2>${menu}
  <h2>Практика</h2><a class=mitem href="#mege/18">ЕГЭ · Задание 18 →</a>
  <a class=mitem href="#mread/M1N1-9">Cambridge · Касание →</a><a class=mitem href="#mread/M1N2-9">Cambridge · Пересечения →</a>`;
    return;
  }
  const [title, tex, intro, question, hint, why, answer, f, g, roots, stops] =
    lab;
  $("page").innerHTML =
    `<a href="#params">← Параметры　/　${id} из 9</a><h1>${title}</h1><p>${intro}</p>
 <article class="chart param">${ink(tex)}<p><span>Левая часть</span>　<em>Правая часть</em></p><canvas id=pPlot width=840 height=570 aria-label="Пересечения графиков"></canvas>
 <output id=pRoots></output><label>a = <strong id=pValue></strong><input type=range min=-4 max=4 step=0.1 id=pRange value="0"></label>
 <div class=row>${stops.map((v) => `<button data-set="${v}">a = ${v}</button>`).join("")}</div></article>
 <article id=pTest><small>Сначала предскажи</small><p id=pPrompt></p><div class=row id=choices></div><p id=pVerdict role=status></p><button id=pAgain>Другое значение</button></article>
 <article><small>Проверь себя</small><h2>${question}</h2><details><summary>Подсказка</summary><p>${hint}</p></details><details><summary>Показать ход решения</summary><ol>${why.map((t) => "<li>" + t + "</li>").join("")}</ol></details><details><summary>Показать ответ</summary>${ink(answer)}</details></article>
 <label class=row><input type=checkbox id=pDone ${done[id - 1] ? "checked" : ""}>Тему знаю</label><div class=row><a href="#params">Все уроки</a><a class="push go" href="#${id === 9 ? "mege/18" : "params/" + (id + 1)}">${id === 9 ? "К задачам ЕГЭ" : "Следующий урок"}</a></div>`;
  let round = 0;
  const values = [...new Set([...stops, -3, -1.5, 0, 0.5, 1.5, 3])];
  function quiz() {
    const value = values[round % values.length];
    $("pPrompt").textContent =
      "Сколько разных корней будет при a = " + fmt(value) + "?";
    $("pVerdict").textContent = "";
    $("choices").innerHTML = [0, 1, 2, 3, 4, "∞"]
      .map((v) => "<button>" + v + "</button>")
      .join("");
    const expected = String(labRoots(lab, value)?.length ?? "∞");
    for (const b of $("choices").children)
      b.onclick = () => {
        const yes = b.textContent === expected;
        $("pVerdict").textContent =
          (yes ? "Верно. " : "Посмотри на график ещё раз. ") +
          (expected === "∞"
            ? "Целый отрезок решений."
            : "Число пересечений — " + expected + ".");
        $("pRange").value = value;
        plot();
      };
  }
  $("pAgain").onclick = () => {
    round++;
    quiz();
  };
  quiz();
  $("pDone").onchange = (e) => {
    done[id - 1] = e.target.checked;
    save();
  };
  const c = $("pPlot"),
    ctx = c.getContext("2d");
  function plot() {
    const a = +$("pRange").value,
      xs = labRoots(lab, a);
    $("pValue").textContent = fmt(a);
    const range = Math.max(5, ...(xs || []).map((x) => Math.abs(x) * 1.1));
    const X = (x) => 420 + (420 * x) / range,
      Y = (y) => 285 - 57 * y;
    ctx.clearRect(0, 0, 840, 570);
    ctx.font = "24px Onest";
    ctx.fillStyle = "#aec6d5";
    for (let i = -5; i <= 5; i++) {
      const x = X(i * Math.ceil(range / 5)),
        y = Y(i);
      ctx.strokeStyle = i ? "#193b44" : "#9abac7";
      ctx.lineWidth = i ? 1 : 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 570);
      ctx.moveTo(0, y);
      ctx.lineTo(840, y);
      ctx.stroke();
      if (x > 6 && x < 800) ctx.fillText(i * Math.ceil(range / 5), x + 4, 311);
      if (i && Math.abs(i) < 5) ctx.fillText(i, 428, y - 5);
    }
    for (const fn of [f, g]) {
      ctx.beginPath();
      ctx.strokeStyle = fn === f ? "#71ead0" : "#ffae74";
      ctx.lineWidth = 5;
      let active = false;
      for (let j = 0; j <= 840; j++) {
        const v = Y(fn(((j - 420) * range) / 420, a));
        if (!Number.isFinite(v)) {
          active = false;
          continue;
        }
        if (active) ctx.lineTo(j, v);
        else ctx.moveTo(j, v);
        active = true;
      }
      ctx.stroke();
    }
    ctx.fillStyle = "#fff";
    if (xs === null) {
      ctx.strokeStyle = "#fff";
      ctx.beginPath();
      ctx.moveTo(X(-1), Y(2));
      ctx.lineTo(X(1), Y(2));
      ctx.stroke();
    } else
      for (let x of xs) {
        ctx.beginPath();
        ctx.arc(X(x), Y(f(x, a)), 10, 0, 2 * Math.PI);
        ctx.fill();
      }
    $("pRoots").textContent =
      xs === null
        ? "Бесконечно много · −1 ≤ x ≤ 1"
        : xs.length
          ? "Корней · " +
            xs.length +
            "     x ≈ " +
            xs.map((x) => fmt(+x.toFixed(3))).join("   /   ")
          : "Пересечений нет";
  }
  $("pRange").oninput = plot;
  document.querySelectorAll("[data-set]").forEach(
    (b) =>
      (b.onclick = () => {
        $("pRange").value = b.dataset.set;
        plot();
      }),
  );
  plot();
}
function egePage(math, id) {
  const name = math ? "math" : "physics",
    path = math ? "mege" : "ege",
    groups = egeCatalog[name],
    tasks = egeDrills[name];
  const base =
    "https://" +
    (math ? "ege" : "phys-ege") +
    ".sdamgia.ru/test?filter=all&category_id=";
  const zip =
    "https://doc.fipi.ru/ege/otkrytyy-bank-zadaniy-ege/otkrytyye-varianty-kim-ege/2026/" +
    (math ? "Mat" : "Fiz") +
    "_1_ege2026.zip";
  const state = ((S.ege ??= {})[name] ??= {});
  const progress = (i) => Object.keys(state[i]?.won || {}).length;
  const links = (items) =>
    items
      .map(
        ([num, label]) =>
          `<a class=external10 href="${base + num}" target=_blank rel=noopener>${label}<span>↗</span></a>`,
      )
      .join("");
  if (!tasks[id - 1]) {
    $("page").innerHTML =
      `<a href="#${math ? "math" : "home"}">← Курс</a><h1>${math ? "Профильная математика" : "Физика"} · ЕГЭ</h1>
  ${kimLink(math)}<p>${groups.slice(0, tasks.length).flatMap((g) => g[1]).length} подборок «Решу ЕГЭ» открываются на сайте источника. В Orbit по каждой теме есть 10 вариантов авторской разминки с проверкой.</p>
  ${math ? paramLink() : ""}<div class=row><a href="#${math ? "ege" : "mege"}">ЕГЭ · ${math ? "Физика" : "Математика"} →</a></div>
  <h2>По номерам</h2><input type=search placeholder="Номер или тема" aria-label="Номер или тема" id=eSearch><div id=eRows></div>
  <h2>ФИПИ</h2><a class=external10 href="${zip}">Открытый вариант 2026 · ZIP ↓</a><a class=external10 href="https://ege.fipi.ru/bank/" target=_blank rel=noopener>Открытый банк заданий ↗</a><a class=external10 href="https://fipi.ru/ege/demoversii-specifikacii-kodifikatory" target=_blank rel=noopener>Демоверсии и критерии ↗</a>
  <details><summary>Дополнительные подборки прошлых лет</summary>${groups
    .slice(tasks.length)
    .map(
      ([title, items]) =>
        `<details><summary>${title}</summary>${links(items)}</details>`,
    )
    .join("")}</details>`;
    function filter() {
      const q = $("eSearch").value.trim().toLowerCase().replace(/ё/g, "е");
      $("eRows").innerHTML =
        groups
          .slice(0, tasks.length)
          .map(([label, items], i) => {
            if (
              q &&
              !(Number(q) === i + 1) &&
              ![label, ...items.map((t) => t[1])]
                .join(" ")
                .toLowerCase()
                .replace(/ё/g, "е")
                .includes(q)
            )
              return "";
            return `<a class=eRow href="#${path}/${i + 1}"><small>${pad(i + 1)}</small><span>${label}</span><small>${progress(i + 1)}/10</small></a>`;
          })
          .join("") || "<p>По этой теме ничего не найдено.</p>";
    }
    $("eSearch").oninput = filter;
    filter();
    return;
  }
  const [title, items] = groups[id - 1],
    entry = (state[id] ??= { won: {} });
  const n =
    Number.isInteger(entry.n) && entry.n >= 3 && entry.n <= 12 ? entry.n : 3;
  const [problem, hint, work, answer] = tasks[id - 1](n);
  $("page").innerHTML =
    `<a href="#${path}">← ЕГЭ · ${math ? "Профиль" : "Физика"}　/　№ ${id}</a><h1>${title}</h1>${math && id === 18 ? paramLink() : ""}
 ${kimLink(math, id)}<article><small>Разминка Orbit · ${n - 2} / 10</small><p>${problem}</p><form id=eForm class=row><input required class=ans placeholder="Число или дробь" aria-label="Ответ"><button class=go>Проверить</button></form><p id=eResult role=status>${entry.won[n] ? "Решено" : ""}</p>
 <details><summary>Подсказка</summary><p>${hint}</p></details><details><summary>Показать ход решения</summary><p>${work}</p></details><details><summary>Показать ответ</summary>${ink(numericTex(fmt(answer)))}</details>
 <button id=eNext>Сменить числа</button></article><h2>Решу ЕГЭ</h2><p>Задания и разборы у источника</p>${links(items)}`;
  $("eNext").onclick = () => {
    entry.n = n === 12 ? 3 : n + 1;
    save();
    egePage(math, id);
  };
  $("eForm").onsubmit = (e) => {
    e.preventDefault();
    const a = readAnswer(e.target.querySelector("input").value);
    const correct =
      Number.isFinite(a) &&
      Math.abs(a - answer) <= Math.abs(answer) * 0.005 + 1e-10;
    if (correct) {
      entry.won[n] = true;
      save();
    }
    $("eResult").textContent = correct
      ? "Верно · " + fmt(answer)
      : "Проверь вычисления. Допуск 0,5%.";
  };
}

function kimLink(math, id) {
  const route = math ? "mkim" : "pkim",
    bank = math ? kimMath : kimPhysics,
    done = S[route] || {};
  return `<a class="graphLink" href="#${route}/${id || bank.findIndex((_, i) => !done[i + 1]) + 1 || 1}"><strong>Вариант 2026 · ${id ? "№ " + id : "Решать в Orbit"}</strong><span>${Object.keys(done).length} / ${bank.length} →</span></a>`;
}
function kimPage(math, id) {
  const route = math ? "mkim" : "pkim",
    back = math ? "mege" : "ege",
    bank = math ? kimMath : kimPhysics,
    done = (S[route] ??= {});
  if (!bank[id - 1]) id = 1;
  const [q, h, w, a] = bank[id - 1],
    numeric = Number.isFinite(+a);
  const render = (s) =>
    s
      .split("$")
      .map((v, i) => (i % 2 ? ink(v) : v))
      .join("");
  const exact = math || id <= 20;
  const answer = numeric ? fmt(+a) : render(a);
  $("page").innerHTML =
    `<a href="#${back}">← ЕГЭ · ${math ? "Профильная математика" : "Физика"}</a>
<h2>Вариант 2026 · <span id=kCount></span></h2>
<div class="kimGrid">${bank.map((_, i) => `<a href="#${route}/${i + 1}" ${i + 1 === id ? 'aria-current="step"' : ""}>${i + 1}</a>`).join("")}</div>
<article class=kimCard><small>№ ${id} · ${!math && id === 22 ? "Аналог Orbit" : "По материалам ФИПИ · адаптация"}</small>
<p>${render(q)}</p>${math ? "" : "<small>Если нужно, используй g = 10 м/с².</small>"}
<textarea id=kNote rows=3 placeholder="Черновик" aria-label="Черновик"></textarea>
${numeric ? `<form class=row id=kForm><input class=ans required placeholder="Ответ" aria-label="Ответ"><button class=go>Проверить</button></form>` : "<p>Сверь запись с разбором и отметь результат самостоятельно.</p>"}
<p id=kStatus role=status></p>
<details><summary>Подсказка</summary><p>${render(h)}</p></details>
<details><summary>Ход решения</summary><p>${render(w)}</p></details>
<details><summary>Ответ</summary><p>${answer}</p></details>
<button id=kMark></button></article>
<div class=row>${id > 1 ? `<a href="#${route}/${id - 1}">← Назад</a>` : ""}<a class=push href="${id === bank.length ? "#" + back : "#" + route + "/" + (id + 1)}">${id === bank.length ? "К разделам" : "Дальше"} →</a></div>
<p><a href="#${back}/${id}">Ещё по теме № ${id}</a></p><small>Условия сокращены, данные рисунков переданы словами. Решения Orbit. <a href="https://fipi.ru/ege/otkrytyy-bank-zadaniy-ege/otkrytyye-varianty-kim-ege" target=_blank rel=noopener>ФИПИ ↗</a></small>`;
  const notes = (S.kimNotes ??= {}),
    key = route + id;
  $("kNote").value = notes[key] || "";
  $("kNote").oninput = (e) => {
    notes[key] = e.target.value;
    save();
  };
  function refresh() {
    $("kCount").textContent = Object.keys(done).length + " / " + bank.length;
    $("kMark").textContent = done[id]
      ? "Решено · снять отметку"
      : "Отметить как решённое";
    document.querySelectorAll(".kimGrid a").forEach((el, i) => {
      el.classList.toggle("won", !!done[i + 1]);
      el.setAttribute(
        "aria-label",
        "№ " + (i + 1) + (done[i + 1] ? " решено" : ""),
      );
    });
  }
  refresh();
  $("kMark").onclick = () => {
    if (done[id]) delete done[id];
    else done[id] = true;
    save();
    refresh();
    $("kStatus").textContent = "";
  };
  if (numeric)
    $("kForm").onsubmit = (e) => {
      e.preventDefault();
      const v = readAnswer(e.target.querySelector("input").value);
      const ok =
        Number.isFinite(v) &&
        Math.abs(v - Number(a)) <= (exact ? 1e-9 : Math.abs(+a) * 0.005);
      $("kStatus").textContent = ok
        ? "Верно"
        : exact
          ? "Пока не сходится. Попробуй ещё раз."
          : "Проверь единицы и вычисления. Допуск 0,5%.";
      if (ok) {
        done[id] = true;
        save();
        refresh();
      }
    };
}
