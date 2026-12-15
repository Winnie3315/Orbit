let papers = [];
let currentChapter = 0;
const external = (url, label) =>
  `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const chapterSelect = (k) =>
  `<select id="chapterFilter" aria-label="Раздел"><option value="0">Все разделы</option>${C.slice(
    1,
  )
    .map(
      (c, i) =>
        `<option value="${i + 1}" ${k === i + 1 ? "selected" : ""}>${i + 1}. ${c}</option>`,
    )
    .join("")}</select>`;
function modes(current, k) {
  return (
    '<div class="modes">' +
    [
      ["book", "Задачи"],
      ["series", "Серии"],
      ["papers", "Cambridge"],
    ]
      .map(
        ([type, title]) =>
          `<button class="${type === current ? "picked" : ""}" onclick="practiceMode('${type}',${k})">${title}</button>`,
      )
      .join("") +
    "</div>"
  );
}
function practiceMode(type, k) {
  currentChapter = k;
  positions[type] = 0;
  if (type === "book") byTopic("book", k);
  else jump(type);
}
function originals() {
  $("page").innerHTML =
    `<small>CAMBRIDGE INTERNATIONAL　/　9702</small><h1>Архив задач</h1>${modes("papers", currentChapter)}
 <p>Задания прошлых лет на английском. Переключайся между заданием и схемой оценивания. Страницы сохраняются отдельно.</p>
 <div class="row tools">${chapterSelect(currentChapter)}<select aria-label="Вид работы" id="paperType"><option value="">Все форматы</option><option value="mc">Тесты</option><option value="written">Развёрнутый ответ</option><option value="retry">Повторить</option></select></div>
 <div id="archive"></div>
 <p>Задания и схемы оценивания загружаются с Physics & Maths Tutor. Нужен интернет.</p>
 ${external("https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-physics-9702/past-papers/", "Полные варианты на сайте Cambridge")}`;
  function list() {
    currentChapter = +$("chapterFilter").value;
    document.querySelector(".modes").outerHTML = modes(
      "papers",
      currentChapter,
    );
    const filter = $("paperType").value;
    const items = papers.filter(
      (p) =>
        (!currentChapter || p.chapter === currentChapter) &&
        (!filter ||
          (filter === "retry"
            ? S.papers?.[p.key]?.retry
            : (filter === "mc") === p.key.endsWith("m"))),
    );
    let last = 0;
    $("archive").innerHTML =
      currentChapter === 26
        ? `<article><h2>Практикум</h2>Для экспериментов и обработки данных открой Paper 3 и Paper 5 по ссылке Cambridge ниже.</article>`
        : `<p>Подборок — ${items.length}. Завершено — ${items.filter((p) => S.papers?.[p.key]?.done).length}.</p>` +
          items
            .map((p) => {
              const id = p.key.replace("m", ""),
                lesson = D.find((l) => l[0].split(" ")[0] === id);
              const title =
                last === p.chapter ? "" : `<h2>${C[p.chapter]}</h2>`;
              last = p.chapter;
              const history = S.papers?.[p.key] || {};
              return (
                title +
                `<section class="bundle"><small>${id}　/　${p.key.endsWith("m") ? "Тест" : "Развёрнутый ответ"}　/　${p.qp.pages} стр.</small>
 <h3 data-paper="${p.key}">${lesson[0].split(" · ")[0].split(" ").slice(1).join(" ")}</h3>
 <div class="row"><button class=go onclick="jump('reader/${p.key}/qp')">Задания</button><button onclick="jump('reader/${p.key}/ms')">Оценивание</button></div>
 <details><summary>Мой результат</summary>
 <label>Остановился на странице <input class="ans" type=number data-field=page data-key="${p.key}" min=1 max=${p.qp.pages} value="${Number(history.page) || ""}"></label>
 <label>Номера для разбора <input data-key="${p.key}" data-field=notes placeholder="Например, 3b и 7"></label>
 ${external(p.source, "Открыть раздел PMT")}</details>
 <div class=row>${[
   ["done", "Завершено"],
   ["retry", "Повторить"],
 ]
   .map(
     ([field, name]) =>
       `<label class=row><input type=checkbox data-key="${p.key}" data-field="${field}" ${history[field] ? "checked" : ""}>${name}</label>`,
   )
   .join("")}</div></section>`
              );
            })
            .join("");
    for (const field of $("archive").querySelectorAll("input")) {
      const { key, field: name } = field.dataset;
      if (name === "notes") field.value = S.papers?.[key]?.notes || "";
      field.oninput = () => {
        S.papers ??= {};
        S.papers[key] ??= {};
        S.papers[key][name] =
          field.type === "checkbox" ? field.checked : field.value;
        save();
        if (name === "done")
          $("archive").querySelector("p").textContent =
            "Подборок — " +
            items.length +
            ". Завершено — " +
            items.filter((p) => S.papers?.[p.key]?.done).length +
            ".";
      };
    }
  }
  $("paperType").onchange = $("chapterFilter").onchange = list;
  list();
}
const caseKey = (index, variant) => index + "-" + variant;
const attempt = (index, variant) => S.practice?.[caseKey(index, variant)] || {};
const currentVariant = (index) => Number(S.variants?.[index]) || 1;
function series() {
  $("page").innerHTML =
    `<small>ПРАКТИКА　/　9702</small><h1>Серии задач</h1>${modes("series", currentChapter)}
 <p>Авторские задачи из четырёх связанных пунктов. Для промежуточных расчётов сохраняй полную точность.</p>
 <div class="row tools">${chapterSelect(currentChapter)}<select id=caseFilter aria-label="Состояние"><option value="">Все серии</option><option value="unfinished">Не завершены</option><option value="miss">С ошибками</option></select></div>
 <div id="caseList"></div>`;
  function list() {
    currentChapter = +$("chapterFilter").value;
    document.querySelector(".modes").outerHTML = modes(
      "series",
      currentChapter,
    );
    let last = 0;
    const selected = cases
      .map((c, index) => ({ index, k: F[c.formula - 1].k, ...c }))
      .filter((o) => {
        const data = attempt(o.index, currentVariant(o.index));
        return (
          (!currentChapter || o.k === currentChapter) &&
          ($("caseFilter").value === "miss"
            ? data.miss
            : $("caseFilter").value === "unfinished"
              ? data.won?.length !== 4
              : true)
        );
      });
    $("caseList").innerHTML =
      `<small>Серий — ${selected.length}　/　Пунктов — ${selected.length * 4}</small>` +
      selected
        .map((o) => {
          const title = last === o.k ? "" : `<h2>${C[o.k]}</h2>`;
          last = o.k;
          const v = currentVariant(o.index);
          return (
            title +
            `<button class="card" onclick="jump('case/${o.index}')"><small>№ ${o.index + 1}　/　Вариант ${v}　/　${attempt(o.index, v).won?.length || 0} из 4</small><strong>${o.name}</strong><span class="excerpt">${o.build(v).context}</span></button>`
          );
        })
        .join("");
  }
  $("caseFilter").onchange = $("chapterFilter").onchange = list;
  list();
}
function caseView(index) {
  const item = cases[index],
    v = currentVariant(index),
    key = caseKey(index, v);
  S.practice ??= {};
  const record = (S.practice[key] ??= { won: [], values: [] });
  const { context, parts } = item.build(v);
  const formula = F[item.formula - 1];
  $("page").innerHTML =
    `<div class=row><button onclick="jump('series')">Все серии</button>
 <select class=push id=variantSelect aria-label="Набор данных">${Array.from({ length: 9 }, (_, i) => `<option ${v === i + 1 ? "selected" : ""} value="${i + 1}">Вариант ${i + 1} · ${attempt(index, i + 1).won?.length || 0}/4</option>`).join("")}</select></div>
 <article><small>${C[formula.k]}　/　Серия ${index + 1}</small><h1>${item.name}</h1><p>${context}</p>
 <small>Введи число без единиц. Допуск 0,5%. Углы в вычислениях с π даны в радианах.</small>
 ${parts
   .map(
     (part, n) => `<section class=part><h3>${"abcd"[n]}) ${part.question}</h3>
 <form class=row id="part${n}"><input required autocomplete=off class=ans aria-label="Ответ ${n + 1}" placeholder="Число"><button class=go>Проверить</button></form>
 <div class=feedback aria-live=polite id="mark${n}">${record.won.includes(n) ? "Решено" : ""}</div>
 <details><summary>Подсказка</summary>${part.hint}</details>
 <details><summary>Разбор пункта</summary><p>${part.hint}.</p><div class=eq>${part.calculation} = ${fmt(part.answer)}</div></details></section>`,
   )
   .join("")}
 <button onclick="jump('formula/${formula.j}')">Вывод основной формулы</button></article>
 <div class=row><button id=another>Другие данные</button><button class="go push" onclick="jump('case/${(index + 1) % cases.length}')">Следующая серия</button></div>`;
  function select(n) {
    S.variants ??= {};
    S.variants[index] = n;
    save();
    caseView(index);
    scrollTo(0, 0);
  }
  $("variantSelect").onchange = () => select(+$("variantSelect").value);
  $("another").onclick = () => select((v % 9) + 1);
  parts.forEach((part, n) => {
    const form = $("part" + n),
      field = form.querySelector("input");
    field.value = record.values[n] || "";
    field.oninput = () => {
      record.values[n] = field.value;
      save();
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      const val = readAnswer(field.value),
        mark = $("mark" + n);
      if (!Number.isFinite(val)) {
        mark.textContent = "Введи число или дробь.";
        return;
      }
      if (
        Math.abs(val - part.answer) <=
        Math.abs(part.answer) * 0.005 + 1e-12
      ) {
        if (!record.won.includes(n)) record.won.push(n);
        mark.textContent =
          "Верно. " + fmt(part.answer) + "　·　" + record.won.length + " из 4";
        $("variantSelect").selectedOptions[0].textContent =
          "Вариант " + v + " · " + record.won.length + "/4";
      } else {
        record.miss = true;
        mark.textContent =
          val * part.answer < 0
            ? "Проверь знак."
            : "Пока не сходится. Проверь единицы и промежуточные значения.";
      }
      save();
    };
  });
}
