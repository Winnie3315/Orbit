let filters = { book: { k: 0, s: "", m: 0 }, sheet: { k: 0, s: "", m: 0 } },
  drafts = {};
function catalog(type) {
  let book = type == "book",
    filt = filters[type];
  $("page").innerHTML =
    `<small>ФИЗИКА　/　9702</small><h1>${book ? "Задачник" : "Шпаргалка"}</h1>
${book ? modes("book", filt.k) : ""}<p>${book ? "Решено " + Q.filter((o) => solved(o.id)).length + " из " + Q.length + "" : "102 разбора с примерами и задачами"}</p>
<div class="row tools"><input id=searcher type=search aria-label="Поиск" placeholder="Поиск по словам и формулам"><select id=group aria-label="Раздел"><option value=0>Все разделы</option>${C.slice(
      1,
    )
      .map(
        (n, h) =>
          "<option value=" + (h + 1) + ">" + (h + 1) + " · " + n + "</option>",
      )
      .join(
        "",
      )}</select>${book ? '<select id=topic aria-label="Тема кинематики" hidden></select><select id=mode aria-label="Тип"><option value=0>Все задачи</option><option value=1>Ещё не решены</option><option value=2>Смешанные</option><option value=3>Решённые</option><option value=4>Были ошибки</option></select><button class=go id=randomQ>Случайная задача</button>' : ""}</div>
${book ? "" : "<details><summary>Обозначения, приставки и постоянные</summary><p>Δ — конечное минус начальное. Σ — сумма. abs — модуль. ∝ — пропорциональность. exp(x) = eˣ. ln — натуральный логарифм. Производная dy/dx — наклон графика, интеграл — площадь со знаком. u — начальная скорость, v — конечная или текущая, s — перемещение. В других темах обозначения зависят от контекста.</p><p>п = 10⁻¹² · н = 10⁻⁹ · мк = 10⁻⁶ · м = 10⁻³ · к = 10³ · М = 10⁶ · Г = 10⁹. При возведении единицы в квадрат возводи и приставку.</p><p>В СИ, если в задаче не дано другое, g ≈ 9,81 м/с², G ≈ 6,67·10⁻¹¹, c ≈ 3·10⁸ м/с, h ≈ 6,63·10⁻³⁴ Дж·с, e ≈ 1,60·10⁻¹⁹ Кл, k ≈ 1,38·10⁻²³ Дж/К, R ≈ 8,31 Дж/(моль·К), Nₐ ≈ 6,02·10²³ моль⁻¹, ε₀ ≈ 8,85·10⁻¹² Ф/м, σ ≈ 5,67·10⁻⁸ Вт/(м²·К⁴), b ≈ 2,90·10⁻³ м·К.</p></details>"}
<div id=matches></div>`;
  $("searcher").value = filt.s;
  $("group").value = filt.k;
  if (book) {
    $("mode").value = filt.m;
    $("topic").innerHTML =
      '<option value="">Вся кинематика</option>' +
      [...new Set(Q.filter((o) => o.topic).map((o) => o.topic))]
        .map((t) => "<option>" + t + "</option>")
        .join("");
    $("topic").hidden = filt.k != 2;
    $("topic").value = filt.topic || "";
    $("topic").onchange = () => {
      filt.topic = $("topic").value;
      populate(type);
    };
    $("randomQ").onclick = () => {
      let seq = filtered(type);
      if (seq.length)
        jump("problem/" + seq[Math.floor(Math.random() * seq.length)].id);
    };
  }
  $("searcher").oninput = $("group").onchange = () => {
    filt.s = $("searcher").value;
    if (book && filt.k != +$("group").value) {
      filt.topic = "";
      $("topic").value = "";
      $("topic").hidden = +$("group").value != 2;
    }
    filt.k = +$("group").value;
    if (book)
      document.querySelector(".modes").outerHTML = modes("book", filt.k);
    filt.m = book ? +$("mode").value : 0;
    populate(type);
  };
  if (book) $("mode").onchange = $("group").onchange;
  populate(type);
}
function normal(s) {
  return s
    .toLowerCase()
    .replaceAll("ё", "е")
    .replaceAll("²", "2")
    .replaceAll("₀", "0")
    .replace(/\s/g, "");
}
function filtered(type) {
  let { k, s, m } = filters[type],
    book = type == "book";
  return (book ? Q : F)
    .filter(
      (o) =>
        (!k || o.k == k) &&
        (!filters[type].topic || o.topic === filters[type].topic) &&
        normal(
          [
            C[o.k],
            o.title,
            o.topic,
            o.e,
            book ? "№" + (o.id + 1) + " " + o.q : o.d,
          ].join(" "),
        ).includes(normal(s)) &&
        (!m ||
          (m == 1 && !solved(o.id)) ||
          (m == 2 && o.mix) ||
          (m == 3 && solved(o.id)) ||
          (m == 4 && S.errors?.[o.id])),
    )
    .sort((a, b) => a.k - b.k);
}
function populate(type) {
  let book = type == "book",
    seq = filtered(type),
    last = 0;
  $("matches").innerHTML =
    "<p>Найдено · " +
    seq.length +
    "</p>" +
    seq
      .map((o) => {
        let head =
          last == o.k ? "" : "<h2>" + pad(o.k) + "　" + C[o.k] + "</h2>";
        last = o.k;
        return (
          head +
          `<button class=card onclick="jump('${book ? "problem/" + o.id : "formula/" + o.j}')"><small>${book ? (solved(o.id) ? "Решено　" : "") + "№ " + (o.id + 1) + (o.topic ? "　/　" + o.topic : o.mix ? "　/　Смешанная" : "") : o.title}</small><br>${book ? o.q : ink(physicsTex[o.j])}</button>`
        );
      })
      .join("");
  if (book) $("randomQ").disabled = !seq.length;
}
function explain(o) {
  let lines = o.d.split(/(?<=[.!?]) (?=[А-ЯЁA-Z])/u);
  $("page").innerHTML =
    `<button onclick="jump('sheet')">Шпаргалка</button><article><small>${o.k}　/　${C[o.k]}</small><h1>${o.title}</h1><div class=eq>${ink(physicsTex[o.j])}</div><h2>Откуда это берётся</h2><ol>${lines.map((x) => "<li>" + x + "</li>").join("")}</ol>
<h2>Проверь на примере</h2><p>${o.q}</p><details><summary>Разобрать пример</summary>${o.r}</details></article>
${Q.filter((q) => q.j == o.j)
  .map(
    (q) =>
      `<button class=card onclick="jump('problem/${q.id}')">${q.mix ? "Смешанная задача" : "Решить пример"} № ${q.id + 1}</button>`,
  )
  .join("")}
<button onclick="byTopic('sheet',${o.k})">Другие формулы раздела</button>`;
}
function question(o) {
  let id = o.id,
    seq = filtered("book").map((z) => z.id);
  if (!seq.includes(id)) seq = Q.filter((z) => z.k === o.k).map((z) => z.id);
  let next = seq[(seq.indexOf(id) + 1) % seq.length];
  $("page").innerHTML = `<button onclick="jump('book')">Задачник</button>
<article><small>${C[o.k]}　/　${o.topic || (o.mix ? "Смешанная" : "Практика")}</small><h1>№ ${id + 1}</h1><p style="font-size:1.16rem">${o.q}</p>
<form id=solve class=row><input autocomplete=off id=response placeholder="Ответ" class=ans required aria-label="Численный ответ"><button class=go>Проверить</button></form>
<small>Только число · допуск 0,5% · можно ввести 2/3 или 1,2e-3</small><div id=verdict class=feedback aria-live=polite>${solved(id) ? "Решено ранее" : ""}</div>
<details><summary>Показать формулу</summary><div class=eq>${ink(physicsTex[o.j])}</div><button onclick="jump('formula/${o.j}')">Откуда формула?</button></details>
<details><summary>Разбор решения</summary><p>${o.r}</p><b>Ответ　${fmt(o.a)}</b></details></article>
<div class=row><button onclick="byTopic('sheet',${o.k})">Формулы раздела</button>${next != id ? '<button class="push go" onclick="jump(\'problem/' + next + "')\">Следующая</button>" : ""}</div>`;
  $("response").value = drafts[id] || "";
  $("response").oninput = () => (drafts[id] = $("response").value);
  $("solve").onsubmit = (ev) => {
    ev.preventDefault();
    grade(o, $("response").value);
  };
}
function readAnswer(s) {
  let parts = s
      .replaceAll("−", "-")
      .replaceAll(",", ".")
      .split("/")
      .map((x) => x.trim()),
    v = Number(parts[0]) / (parts.length > 1 ? Number(parts[1]) : 1);
  if (
    parts.length > 2 ||
    !parts.every((x) => /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(x)) ||
    !Number.isFinite(v)
  ) {
    return NaN;
  }
  return v;
}
function grade(o, s) {
  const v = readAnswer(s);
  if (!Number.isFinite(v)) {
    $("verdict").textContent = "Проверь запись числа.";
    return;
  }
  let ok = Math.abs(v - o.a) <= Math.abs(o.a) * 0.005 + 1e-12;
  if (ok) S.problem[o.id] = true;
  else S.errors[o.id] = true;
  $("verdict").textContent = ok
    ? "Верно. " + fmt(o.a)
    : v * o.a < 0
      ? "Проверь направление и знак."
      : "Пока не сходится. Проверь единицы и промежуточные вычисления.";
  save();
  return ok;
}
