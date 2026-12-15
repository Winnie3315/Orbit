function variant() {
  S.seed[i] = ((S.seed[i] || 0) + 1) % 9;
  S.win[i] = [];
  save();
  tasks();
}
function tasks() {
  let [, t, x, y, e] = D[i],
    a = 3 + ((i * 5 + (S.seed[i] || 0) * 4) % 9),
    b = a + 5,
    c = a + 8,
    inv =
      [...Array(20)]
        .map((_, j) => j + 1)
        .filter((v) => Math.abs(f(v) - f(c)) <= Math.abs(f(c)) * 0.005)
        .length === 1;
  answers = [f(a), f(b) - f(a), inv ? c : (f(c) + f(b)) / 2];
  e = ink(lessonTex[i]);
  steps = [
    e + " → " + fmt(f(a)),
    fmt(f(b)) + " − (" + fmt(f(a)) + ") = " + fmt(answers[1]),
    inv
      ? e + ". Проверь подстановкой " + c + " → " + fmt(f(c))
      : ink(
          numericTex("(" + fmt(f(c)) + "+" + fmt(f(b)) + ")/2") +
            "=" +
            numericTex(fmt(answers[2])),
        ),
  ];
  let q = [
    x + " = " + a + ". Найди результат (" + y + ").",
    x +
      " меняется с " +
      a +
      " до " +
      b +
      ". Найди изменение со знаком (" +
      y +
      ").",
    inv
      ? y +
        " = " +
        fmt(f(c)) +
        ". Восстанови исходное целое число от 1 до 20 (" +
        x +
        ")."
      : x +
        " принимает значения " +
        b +
        " и " +
        c +
        ". Найди среднее двух результатов (" +
        y +
        ").",
  ];
  $("tasks").innerHTML = q
    .map(
      (s, j) =>
        `<div><b>${j + 1} · ${["Расчёт", "Изменение", inv ? "Обратная задача" : "Среднее значение"][j]}</b><p>${s}</p><form class=row onsubmit="check(${j});return false"><input class=ans id=a${j} aria-label="Ответ ${j + 1}" placeholder="Число" required><button class=go>Проверить</button></form><div class=feedback id=r${j}>${S.win[i]?.[j] ? "Решено" : ""}</div><details><summary>Подсказка</summary>${[e, "Вычти начальное значение из конечного. Сохрани знак.", inv ? "Вырази вход из формулы или найди нужную точку на графике." : "Сложи результаты и раздели на два."][j]}<details><summary>Показать решение</summary>${steps[j]}</details></details></div>`,
    )
    .join("");
}
function check(j) {
  let s = $("a" + j)
      .value.trim()
      .replace(",", ".")
      .replace("−", "-"),
    v = Number(s),
    a = answers[j],
    ok =
      s &&
      Number.isFinite(v) &&
      Math.abs(v - a) <= Math.max(1e-9, 0.005 * Math.abs(a));
  $("r" + j).textContent = ok
    ? "Верно"
    : !s || !Number.isFinite(v)
      ? "Введи число без единиц."
      : v * a < 0
        ? "Проверь знак."
        : v > a
          ? "Получилось больше. Проверь единицы и округление."
          : "Получилось меньше. Проверь подстановку.";
  if (ok) {
    (S.win[i] = S.win[i] || [])[j] = true;
    save();
  }
}
