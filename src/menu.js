const systemMotion = matchMedia("(prefers-reduced-motion: reduce)");
const motionChoice = document.getElementById("motion");
const langChoice = document.getElementById("language");
const drawer = document.getElementById("drawer");
function preference(el) {
  try {
    el.value = localStorage.getItem("orbit." + el.id) || el.value;
  } catch {}
  if (!el.value) el.selectedIndex = 0;
  el.addEventListener("change", () => {
    try {
      localStorage.setItem("orbit." + el.id, el.value);
    } catch {}
  });
}
preference(langChoice);
preference(motionChoice);
function motionEnabled() {
  return (
    motionChoice.value === "on" ||
    (motionChoice.value === "auto" && !systemMotion.matches)
  );
}
function motionChange() {
  document.documentElement.classList.toggle("still", !motionEnabled());
  window.orbitScroll?.();
}
motionChange();
motionChoice.onchange = systemMotion.onchange = motionChange;
document.getElementById("menuOpen").onclick = () => drawer.showModal();
drawer.onclick = (e) => {
  if (
    e.target.closest("a,button") ||
    e.clientX < drawer.getBoundingClientRect().left
  )
    drawer.close();
};
const phrases = `ОРБИТА|ORBIT
Орбита, главная|Orbit home
Меню|Menu
Закрыть|Close
Язык интерфейса|Interface language
Анимация|Motion
Как в системе|System default
Включена|On
Выключена|Off
Установить|Install
Физика|Physics
Математика|Mathematics
Курс|Course
Задачник|Problems
Задачи|Problems
Серии задач|Problem sets
Архив Cambridge|Cambridge papers
Формулы|Formulas
Прогресс|Progress
Разделы курса|Chapters
Продолжить|Continue
Все|All
Практика|Practical
Изучено|Complete
Серии|Sets
Архив задач|Past papers
Задания прошлых лет на английском. Переключайся между заданием и схемой оценивания. Страницы сохраняются отдельно.|Switch between the paper and its mark scheme. Each keeps its own bookmark.
Задания и схемы оценивания загружаются с Physics & Maths Tutor. Нужен интернет.|Papers and mark schemes load from Physics & Maths Tutor. Internet required.
Полные варианты на сайте Cambridge|Full papers on Cambridge International
Практикум|Practical skills
Для экспериментов и обработки данных открой Paper 3 и Paper 5 по ссылке Cambridge ниже.|For experiments and data analysis see Papers 3 and 5 on Cambridge International below.
Все разделы|All chapters
Все форматы|All formats
Тесты|Multiple choice
Развёрнутый ответ|Structured
Повторить|Review
Текст|Text
Задания|Questions
Оценивание|Mark scheme
Мой результат|My work
Остановился на странице|Last page
Номера для разбора|Questions to review
Например, 3b и 7|For example, 3b and 7
Открыть раздел PMT|Topic on PMT
Завершено|Completed
Страница|Page
Вперёд|Forward
Увеличить|Zoom in
Уменьшить|Zoom out
Загрузка страницы…|Loading page…
Не удалось открыть страницу. Проверь соединение или открой оригинал.|Cannot load page. Check your connection or open the original.
Дальше|Next page
Оригинал PDF|Original PDF
Заметки|Notes
Все серии|All sets
Не завершены|Unfinished
С ошибками|With mistakes
Авторские задачи из четырёх связанных пунктов. Для промежуточных расчётов сохраняй полную точность.|Four linked parts per set. Keep full precision until the final answer.
Шпаргалка|Formula sheet
Поиск|Search
Поиск по словам и формулам|Search words and formulas
Раздел|Chapter
Вид работы|Format
Все задачи|All problems
Ещё не решены|Unsolved
Смешанные|Mixed
Решённые|Solved
Были ошибки|With mistakes
Случайная задача|Random problem
Обозначения, приставки и постоянные|Symbols, prefixes and constants
Откуда это берётся|Derivation
Проверь на примере|Worked example
Разобрать пример|Solution
Решить пример|Try example
Смешанная задача|Mixed problem
Другие формулы раздела|More formulas
Ответ|Answer
Численный ответ|Numerical answer
Проверить|Check
Только число · допуск 0,5% · можно ввести 2/3 или 1,2e-3|Numbers only · tolerance 0.5% · fractions and scientific notation accepted
Решено ранее|Already solved
Показать формулу|Show formula
Откуда формула?|Derivation
Разбор решения|Solution
Формулы раздела|Chapter formulas
Следующая|Next
Число|Number
Решено|Solved
Подсказка|Hint
Разбор пункта|Solution
Вывод основной формулы|Derive the formula
Другие данные|Change values
Следующая серия|Next set
Введи число или дробь.|Enter a number or fraction.
Проверь знак.|Check the sign.
Пока не сходится. Проверь единицы и промежуточные значения.|Check your units and intermediate results.
Как это работает|How it works
Разберём на числах|Numerical example
Разминка|Warm-up
Сменить числа|Change values
Перейти в задачник|Open problems
Объясни своими словами|Explain in your own words
Мой ход мысли…|My reasoning…
Сверить с объяснением|Compare with explanation
Тему знаю|I understand this topic
Назад|Back
Следующий урок|Next lesson
К карте курса|Course overview
Повторить ошибки|Review mistakes
Перенос данных|Backup and restore
Уроки, решения и заметки сохраняются на этом устройстве. Для переноса со старой версии выбери файл Orbit.json.|Progress and notes are saved on this device. Import Orbit.json to restore a previous backup.
Скачать копию|Download backup
Восстановить из копии|Restore backup
Программа Cambridge Physics 9702|Cambridge Physics 9702 syllabus
78 серий　/　312 пунктов|78 sets　/　312 parts
108 подборок с ответами|108 papers with solutions
Пауза|Pause
Сначала|Restart
Угол|Angle
Скорость|Speed`;
const terms = new Map(phrases.split("\n").map((line) => line.split("|")));
const chapters =
  "Measurements|Kinematics|Dynamics|Forces and pressure|Energy|Materials|Waves|Superposition|Electricity|Circuits|Particles|Circular motion|Gravitation|Temperature|Gases|Thermodynamics|Oscillations|Electric fields|Capacitors|Magnetic fields|Alternating current|Quantum physics|Nuclear physics|Medical physics|Cosmology|Practical skills".split(
    "|",
  );
const titles =
  "Uncertainty|Powers and uncertainties|Components|Vector addition|Average velocity|Instantaneous velocity|Constant acceleration|Area under a graph|Position|Eliminating time|Trajectory|Highest point|Time and range|Momentum and force|Impulse|Collision|Elastic collision|Moments and couples|Equilibrium|Density and pressure|Fluids and buoyancy|Work|Power and efficiency|Kinetic energy|Height|Hooke’s law|Young modulus|Wave equation|Phase|Intensity|Doppler effect|Malus’s law|Standing waves|Closed pipe|Interference|Double slit|Diffraction grating|Charge flow|Voltage and power|Resistance|Kirchhoff’s laws|Series and parallel|Internal resistance|Potential divider|Nucleons and charge|Quarks|Angular speed|Circular motion|Gravity|Orbit|Potential|Absolute temperature|Heating|Change of state|Mole|Equation of state|Molecular collisions|Molecular energy|Work done by a gas|Energy balance|Simple harmonic motion|Oscillator velocity|Oscillator energy|Spring and pendulum|Field and energy|Gradient|Coulomb’s law|Point charge potential|Capacitance|Stored energy|Discharge|Force on a charge|Conductor|Path radius|Flux and induction|Sinusoidal current|Mean power|Smoothing|Photon|Photoelectric effect|Matter waves|Spectral lines|Mass defect|Activity|Half-life|Echo delay|Reflection|Attenuation|X-rays and PET|Radiant flux|Stars|Redshift|Hubble’s law|Graphs|Linearisation|Worst acceptable line|Dimensions|Geometry|Free fall|Inclined plane|Solenoid|Forced oscillations".split(
    "|",
  );
function translateText(s) {
  const x = s.trim();
  if (terms.has(x)) return s.replace(x, () => terms.get(x));
  return s
    .replace(/^(\d+\.?\s+)(.+)$/, (_, a, b) => a + (terms.get(b) || b))
    .replace("← Архив задач", "← Past papers")
    .replace("ФИЗИКА", "PHYSICS")
    .replace("ПРАКТИКА", "PRACTICE")
    .replace("Изучено уроков", "Lessons completed")
    .replace("Решено задач", "Problems solved")
    .replace("Серий пройдено полностью", "Sets completed")
    .replace("Подборок Cambridge завершено", "Papers completed")
    .replace(
      "102 разбора с примерами и задачами",
      "102 derivations with examples",
    )
    .replace(
      "Введи число без единиц. Допуск 0,5%. Углы в вычислениях с π даны в радианах.",
      "Enter a number without units. Tolerance 0.5%. Angles involving π are in radians.",
    )
    .replace("Вариант ", "Variant ")
    .replace("Подборок —", "Papers —")
    .replace("Завершено —", "Completed —")
    .replace("Развёрнутый ответ", "Structured")
    .replace("Тест　", "Multiple choice　")
    .replace(" стр.", " pp.")
    .replace("Серий —", "Sets —")
    .replace("Пунктов —", "Parts —")
    .replace(/(\d) из (\d)/, "$1 of $2")
    .replace("Найдено ·", "Matches ·")
    .replace("Все задачи (", "All problems (")
    .replace("Верно. ", "Correct. ")
    .replace("Ответ　", "Answer　")
    .replace("Решено　", "Solved　")
    .replace(/^(\d+) задач[аи]?$/, "$1 problems")
    .replace(/^(\d+) уроков$/, "$1 lessons")
    .replace(
      /^Урок (\S+)\s+(.+)$/,
      (_, a, b) => "Lesson " + a + "　" + (terms.get(b) || b),
    );
}
function initLanguage() {
  F.forEach((x, i) => terms.set(x.title, titles[i]));
  D.forEach(([name]) => {
    const [title, en] = name.split(" · ");
    terms.set(title, title.split(" ")[0] + " " + en);
    terms.set(title.replace(/^\S+ /, ""), en);
  });
  C.slice(1).forEach((x, i) => terms.set(x, chapters[i]));
  const paperNames = new Map(
    papers.map((p) => [
      p.key,
      decodeURIComponent(p.qp.url.split("/").pop())
        .replace(/^\S+ /, "")
        .replace(/ (MCQ )?QP\.pdf$/i, ""),
    ]),
  );
  const originals = new WeakMap();
  const observer = new MutationObserver((records) => {
    observer.disconnect();
    for (const r of records) {
      if (r.type === "characterData") localize(r.target);
      else r.addedNodes.forEach(localize);
    }
    watch();
  });
  function watch() {
    if (langChoice.value === "en")
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
      });
  }
  function localize(node) {
    if (node.nodeType === 3) {
      const old = originals.get(node);
      const raw = old?.shown === node.data ? old.raw : node.data;
      if (!/[а-яё]/i.test(raw)) return;
      const shown =
        langChoice.value === "en"
          ? paperNames.get(node.parentElement?.dataset.paper) ||
            translateText(raw)
          : raw;
      originals.set(node, { raw, shown });
      if (node.data !== shown) node.data = shown;
    } else if (
      node.nodeType === 1 &&
      !node.matches("script,style,textarea[readonly]")
    ) {
      for (const attr of ["aria-label", "placeholder"]) {
        if (!node.hasAttribute(attr)) continue;
        const key = attr === "placeholder" ? "ph" : "al";
        const raw = (node.dataset[key] ??= node.getAttribute(attr));
        node.setAttribute(
          attr,
          langChoice.value === "en"
            ? paperNames.get(node.parentElement?.dataset.paper) ||
                translateText(raw)
            : raw,
        );
      }
      node.childNodes.forEach(localize);
    }
  }
  function apply() {
    observer.disconnect();
    document.documentElement.lang = langChoice.value;
    document.title =
      langChoice.value === "en" ? "Orbit · Physics" : "Орбита — физика";
    localize(document.body);
    watch();
  }
  langChoice.onchange = () => {
    apply();
    if (mathMode) navigate();
  };
  apply();
}
