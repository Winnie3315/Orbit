let markIndex;
const physicsTips = [
  "",
  "Сначала приведи величины к базовым единицам СИ. В произведении складывай показатели степеней, в частном вычитай.",
  "Выбери положительное направление. На графике скорости наклон даёт ускорение, а площадь со знаком — перемещение.",
  "Нарисуй силы для каждого тела отдельно. Для столкновения запиши полный импульс до и после вдоль одной оси.",
  "Выбери точку, относительно которой неизвестная сила не создаёт момента. Для давления используй площадь перпендикулярно силе.",
  "Сравни энергию в начале и конце. Отдельно запиши работу трения и других внешних сил.",
  "Не путай удлинение с относительной деформацией. На графике силы от удлинения площадь даёт работу.",
  "Отметь точки одинаковой фазы. За один период волна проходит одну длину волны.",
  "Начни с разности хода. Для двух синфазных источников максимум соответствует целому числу длин волн.",
  "Раздели заряд на время. Проверь, где требуется ток, а где разность потенциалов.",
  "Обозначь направления токов. Составь уравнение для узла и отдельно для замкнутого контура.",
  "Составь баланс заряда и нуклонного числа по обе стороны реакции.",
  "Направь ось к центру. Сумма проекций реальных сил на неё даёт центростремительную силу.",
  "Измеряй расстояние от центра тела. Различай силу поля и потенциальную энергию.",
  "Проверь, требуется абсолютная температура или её изменение. Для фазового перехода температура постоянна.",
  "Переведи температуру в кельвины и объём в кубические метры. Определи, что постоянно в процессе.",
  "Выбери знак работы. Если газ расширяется, он совершает положительную работу над окружением.",
  "Отсчитывай смещение от равновесия. При гармонических колебаниях ускорение направлено против смещения.",
  "Определи знак пробного заряда. Силы складываются как векторы, потенциалы как числа.",
  "Для параллельных ветвей одинаково напряжение. Для последовательной цепочки изначально незаряженных конденсаторов одинаков заряд по модулю.",
  "Выдели компоненту скорости или тока поперёк поля. В задачах на индукцию ищи скорость изменения магнитного потока.",
  "Сначала выясни, дано амплитудное или действующее значение. Для мощности усредняй квадрат тока.",
  "Начни с энергии одного фотона. Для фотоэффекта вычти работу выхода.",
  "Переведи время и период полураспада в одинаковые единицы. Учитывай фоновый счёт отдельно.",
  "При отражении сигнал проходит расстояние дважды. При ослаблении сравни отношение интенсивностей.",
  "Различай светимость источника и поток на единицу площади. Проверь единицы расстояния.",
];
function identityExample() {
  return (
    '<section class="example9"><small>9709/11 · June 2024 · 5(a)</small><p>Докажи тождество</p>' +
    ink(String.raw`\frac{\sin^2 x-\cos x-1}{1+\cos x}=-\cos x`) +
    "<hr><small>5(b)</small><p>Используй результат, чтобы решить уравнение</p>" +
    ink(
      String.raw`\frac{\sin^2 x-\cos x-1}{2+2\cos x}=\frac14;0^\circ\le x\le360^\circ`,
    ) +
    "</section>"
  );
}
function exampleHelp() {
  return [
    "Замени sin² x на 1 − cos² x. После сокращения единиц вынеси −cos x за скобки. Во втором пункте сравни знаменатели.",
    "<b>5(a)</b><p>При x = 180° + 360°k, где k — целое число, знаменатель равен нулю. На оставшейся области воспользуемся основным тождеством.</p>" +
      ink(
        String.raw`\sin^2 x-\cos x-1;=1-\cos^2 x-\cos x-1;=-\cos x(1+\cos x)`,
      ) +
      "<p>Делим на общий ненулевой множитель.</p>" +
      ink(String.raw`\frac{-\cos x(1+\cos x)}{1+\cos x}=-\cos x`) +
      "<b>5(b)</b><p>Знаменатель стал вдвое больше. Значит, значение дроби из первого пункта делится на два.</p>" +
      ink(String.raw`-\frac{\cos x}{2}=\frac14;\cos x=-\frac12`) +
      '<p>Опорный угол равен 60°. Косинус отрицателен во второй и третьей четвертях. Вычти 60° из 180° и прибавь 60° к 180°.</p><a href="#graphs/1">График косинуса →</a>',
    ink(
      String.raw`\mathrm{(a)}\quad -\cos x,\quad\cos x\ne-1;\mathrm{(b)}\quad x=120^\circ,\quad 240^\circ`,
    ),
  ];
}
// All coordinates refer to the original pages. Only fetch scheme pixels on demand.
function pageGuide(pack, num) {
  if (pack.start) {
    const paper = pack.key.slice(1, 4),
      items = mathPapers[paper].items;
    const i = items.findLastIndex((row) => row[1] <= num);
    if (i < 0 || (paper === "3J3" && num >= 16)) return null;
    return {
      paper,
      items,
      i,
      no: i + 1,
      topic: mathTopics.find((t) => t[0] === items[i][0]),
      example: paper === "1J1" && i === 4,
    };
  }
  return num === 1 ? null : {};
}
function slices(pack, g, answer) {
  const result = [];
  if (g.paper) {
    const { items, i, paper } = g,
      meta = markIndex[paper],
      start = items[i][2],
      next = items[i + 1]?.[2] || pack.ms.pages + 1;
    for (let p = start; p <= Math.min(next, pack.ms.pages); p++) {
      const top = p === start ? meta.y[i] : 72,
        end = p === next ? meta.y[i + 1] : 545;
      if (end - top < 10) continue;
      const left = paper === "1N2" ? 28 : 60;
      const rows = (meta.rows[p] || []).filter(
        ([a, b, x]) => a >= top - 1 && a < end - 4 && x < 520,
      );
      const right = rows[0]?.[2] || 473;
      if (answer && rows.length) {
        let last = -1;
        for (const [a, b] of rows) {
          if (a < last) continue;
          result.push([
            p,
            left / 842,
            a / 595,
            (right + 8) / 842,
            Math.min(end, b) / 595,
          ]);
          last = b;
        }
      } else if (!answer)
        result.push([p, left / 842, top / 595, (right + 8) / 842, end / 595]);
    }
    if (!result.length && answer) return slices(pack, g, false).slice(-1);
  } else {
    const entry = markIndex[pack.key],
      row = entry[g.no];
    if (!row) return [];
    const [p, y, x, r] = row;
    if (row.length === 4)
      return [
        [p, (x - 15) / 1000, (y - 4) / 1000, (r + 35) / 1000, (y + 16) / 1000],
      ];
    const next = entry[g.no + 1] || [pack.ms.pages + 1, 0];
    for (let k = p; k <= Math.min(next[0], pack.ms.pages); k++) {
      const top = k === p ? y - 4 : 28,
        end = k === next[0] ? next[1] - 5 : 960;
      if (end - top > 10) result.push([k, 0.105, top / 1000, 0.91, end / 1000]);
    }
  }
  return result;
}
async function showScheme(pack, g, answer, target, load) {
  const areas = slices(pack, g, answer);
  target.textContent = M("Загружаю схему…", "Loading mark scheme…");
  try {
    const doc = await load();
    if (!target.isConnected) return;
    target.replaceChildren();
    if (!areas.length) throw Error("page");
    for (const [n, l, t, r, b] of areas) {
      if (!target.isConnected) return;
      const sheet = await doc.getPage(n);
      const view = sheet.getViewport({ scale: 2.6 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil((r - l) * view.width);
      canvas.height = Math.ceil((b - t) * view.height);
      await sheet.render({
        canvasContext: canvas.getContext("2d"),
        viewport: view,
        transform: [1, 0, 0, 1, -l * view.width, -t * view.height],
      }).promise;
      canvas.style.width = "min(100%," + canvas.width * 0.65 + "px)";
      canvas.onclick = () => canvas.classList.toggle("expanded");
      const pane = document.createElement("div");
      pane.className = "schemePane";
      pane.append(canvas);
      target.append(pane);
    }
  } catch {
    if (target.isConnected)
      target.textContent = M(
        "Открой полную схему оценивания ниже.",
        "Open the full mark scheme below.",
      );
  }
}
function guide(pack, g, load, open) {
  const host = $("guide");
  host.replaceChildren();
  if (!g) return;
  if (!g.paper) {
    const nums = Object.keys(markIndex[pack.key]);
    host.innerHTML =
      "<label>" +
      M("Номер из условия", "Question number") +
      ' <select id=pickQ><option value="">' +
      M("Выбрать", "Select") +
      "</option>" +
      nums
        .map((n) => '<option value="' + n + '">№ ' + n + "</option>")
        .join("") +
      "</select></label>";
    $("pickQ").onchange = (e) => {
      g.no = +e.target.value;
      draw();
    };
  } else
    host.innerHTML =
      "<small>9709/" + g.paper[0] + g.paper[2] + "　/　№ " + g.no + "</small>";
  const body = document.createElement("div");
  host.append(body);
  function draw() {
    const ex = g.example ? exampleHelp() : null;
    const idx = D.findIndex(
      (row) => row[0].split(" ")[0] === pack.key.replace(/m$/, ""),
    );
    const ids = [
      97, 97, 1, 3, 9, 11, 14, 14, 16, 18, 19, 20, 23, 24, 27, 26, 28, 29, 31,
      28, 32, 33, 36, 35, 37, 38, 39, 40, 43, 41, 44, 45, 46, 47, 48, 49, 49,
      50, 51, 52, 52, 53, 55, 56, 57, 58, 60, 61, 63, 102, 65, 66, 67, 67, 68,
      69, 70, 71, 72, 73, 74, 101, 75, 76, 78, 79, 80, 81, 82, 83, 84, 86, 88,
      89, 90, 91, 93,
    ];
    const refId = ids[idx] - 1;
    const hint =
      ex?.[0] ||
      (g.topic ? g.topic[4] : D[idx]?.[1] || physicsTips[pack.chapter]);
    body.innerHTML =
      "<details><summary>Подсказка</summary><p>" + hint + "</p></details>";
    if (!g.no) {
      body.insertAdjacentHTML(
        "beforeend",
        "<p>" +
          M(
            "Выбери номер задания выше, чтобы открыть разбор и ответ.",
            "Select a question number above to see working and answers.",
          ) +
          "</p>",
      );
      return;
    }
    const mark = g.paper ? g.items[g.i][2] : markIndex[pack.key][g.no][0];
    for (const answer of [false, true]) {
      const d = document.createElement("details");
      d.innerHTML =
        "<summary>" +
        M(
          answer ? "Показать ответ" : "Показать ход решения",
          answer ? "Show answer" : "Show working",
        ) +
        "</summary>";
      if (ex) d.innerHTML += ex[answer ? 2 : 1];
      else {
        if (!answer) {
          if (g.topic)
            d.innerHTML +=
              topicInk(g.topic) +
              '<a href="#mtopic/' +
              g.topic[0] +
              '">' +
              mName(g.topic) +
              " →</a>";
          else
            d.innerHTML +=
              "<p>" +
              physicsTips[pack.chapter] +
              "</p>" +
              (F[refId]
                ? "<small>" +
                  M("Опорная формула темы", "Topic reference") +
                  "</small>" +
                  ink(physicsTex[refId]) +
                  "<p>" +
                  F[refId].d +
                  "</p>"
                : "") +
              "<button class=ref9>Формулы раздела</button>";

          if (pack.key.endsWith("m"))
            d.innerHTML +=
              "<p>" +
              M(
                "В ключе Cambridge есть только буква ответа. Проверь единицы, исключи невозможные варианты и сравни результат с ключом.",
                "The key contains only the correct option. Check units and eliminate impossible options.",
              ) +
              "</p>";
        }
        if (answer || !pack.key.endsWith("m")) {
          const line = document.createElement("p");
          line.textContent = answer
            ? M(
                "Из схемы Cambridge. В ответ могут входить промежуточные шаги.",
                "Cambridge marking points may include working.",
              )
            : M(
                "Шаги из схемы Cambridge, включая результат.",
                "Cambridge working, including results.",
              );
          d.append(line);
          const tip = document.createElement("small");
          tip.textContent = M(
            "Нажми на фрагмент для увеличения",
            "Tap a fragment to zoom",
          );
          d.append(tip);
          const target = document.createElement("div");
          d.append(target);
          d.ontoggle = () => {
            if (d.open && !target.childNodes.length)
              showScheme(pack, g, answer, target, load);
          };
        }
      }
      body.append(d);
      const ref = d.querySelector(".ref9");
      if (ref) ref.onclick = () => byTopic("sheet", pack.chapter);
    }
    const full = document.createElement("button");
    full.textContent = M("Полная схема", "Full mark scheme") + " · " + mark;
    full.onclick = () => open(mark);
    body.append(full);
  }
  draw();
}
