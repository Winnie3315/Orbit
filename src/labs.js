function flight() {
  return `<section class=lab><small>ЛАБОРАТОРИЯ　/　МЯЧ　·　g = 10 м/с²</small><canvas id=ball width=800 height=400></canvas><div id=stats></div><label>Угол <b id=angle></b><input type=range id=theta min=5 max=85 value=30 oninput="clock=0"></label><label>Скорость <b id=speed></b><input type=range id=u min=5 max=40 value=20 oninput="clock=0"></label><div class=row><button class=go id=pause onclick="paused=!paused">Пауза</button><button class=go onclick="paused=true;clock=duration/2">Вершина</button><button class=go onclick="clock=0;paused=false">Сначала</button></div><details><summary style="color:#b7d1ff">Почему получается парабола?</summary>За равные промежутки мяч проходит одинаковые отрезки вправо. По вертикали скорость меняется равномерно, поэтому высота зависит от квадрата времени. Подставь t = x/vₓ в y = vᵧ₀t − 5t². Получится квадратная функция от x. Сравни 30° и 60° при одной скорости. Дальность совпадает, время полёта разное. Настройки здесь независимы от задач.</details></section>`;
}
let clock = 0,
  paused = false,
  duration = 0,
  last = 0;
function animate(now = 0) {
  let g = $("ball").getContext("2d"),
    a = +$("theta").value,
    v = +$("u").value,
    vx = v * Math.cos((a * Math.PI) / 180),
    vy = v * Math.sin((a * Math.PI) / 180);
  duration = vy / 5;
  if (!paused)
    clock =
      (clock + Math.max(0, Math.min(0.05, (now - last) / 1000))) %
      (duration + 0.6);
  last = now;
  let t = Math.min(duration, clock),
    R = vx * duration,
    H = (vy * vy) / 20,
    d = Math.min(680 / R, 260 / H),
    X = (t) => 45 + d * vx * t,
    Y = (t) => 350 - d * (vy * t - 5 * t * t);
  g.clearRect(0, 0, 800, 400);
  g.fillStyle = "#ffffff22";
  for (let j = 0; j <= 14; j++) g.fillRect(45 + 50 * j, 30, 1, 320);
  g.fillRect(45, 350, 715, 3);
  g.beginPath();
  for (let j = 0; j <= 100; j++) {
    let s = (duration * j) / 100;
    g.lineTo(X(s), Y(s));
  }
  g.strokeStyle = "#71c8ff";
  g.lineWidth = 3;
  g.stroke();
  let x = X(t),
    y = Y(t);
  g.lineWidth = 6;
  g.strokeStyle = "#ffc286";
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x, y - ((vy - 10 * t) * 70) / v);
  g.stroke();
  g.strokeStyle = "#a9caff";
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + (vx * 70) / v, y);
  g.stroke();
  g.fillStyle = "#ffffff";
  g.beginPath();
  g.arc(x, y, 11, 0, 7);
  g.fill();
  g.font = "24px system-ui";
  g.fillText("H = " + H.toFixed(2) + " м", 45, 28);
  g.fillText("R = " + R.toFixed(2) + " м", 540, 390);
  $("angle").textContent = a + "°";
  $("speed").textContent = v + " м/с";
  $("pause").textContent = paused ? "Пуск" : "Пауза";
  $("stats").innerHTML =
    "t = " +
    t.toFixed(2) +
    ' с　<span style="color:#a9caff">vₓ = ' +
    vx.toFixed(2) +
    '</span>　<span style="color:#ffc286">vᵧ = ' +
    (vy - 10 * t).toFixed(2) +
    "</span> м/с";
  frame = requestAnimationFrame(animate);
}
function demo(k) {
  return `<section class=lab><small>${{ 7: "БЕГУЩАЯ ВОЛНА", 8: "СТОЯЧАЯ ВОЛНА", 12: "ДВИЖЕНИЕ ПО КРУГУ", 17: "ГРУЗ НА ПРУЖИНЕ", 21: "ДВУХПОЛУПЕРИОДНОЕ ВЫПРЯМЛЕНИЕ" }[k]}</small><canvas id=motion width=800 height=360></canvas><label>${k == 8 ? "Номер гармоники" : "Частота, Гц"}　<b id=rate></b><input id=freq type=range min=1 max=${k == 8 ? 8 : 20} value=${k == 8 ? 3 : 5}></label><button class=go id=stopper onclick="freeze=!freeze">Пауза</button><p>${{ 7: "Следи за точкой. Волна движется вправо, а точка лишь поднимается и опускается. Скорость волны 2 м/с, ширина кадра 4 м.", 8: "Концы закреплены. Посчитай неподвижные узлы и сравни их число с номером гармоники.", 12: "Голубой вектор скорости идёт по касательной, оранжевый вектор ускорения направлен к центру. Сравни их рост с частотой.", 17: "Оранжевая линия показывает ускорение. При той же амплитуде удвоение частоты увеличивает максимальное ускорение вчетверо.", 21: "Сверху вход, снизу выход идеального диодного моста без сглаживания. В окне 2 секунды. Сравни число пиков." }[k]}</p></section>`;
}
let freeze = false,
  phase = 0;
function motion(k, now = 0) {
  let g = $("motion").getContext("2d"),
    n = +$("freq").value,
    r = k == 8 ? n : n / 10;
  if (!freeze)
    phase += Math.max(0, Math.min(0.05, (now - last) / 1000)) * Math.PI * 2 * r;
  last = now;
  $("rate").textContent = r;
  $("stopper").textContent = freeze ? "Пуск" : "Пауза";
  g.clearRect(0, 0, 800, 360);
  function path(fn, c = "#86dacc", w = 4) {
    g.beginPath();
    for (let j = 0; j <= 400; j++) g.lineTo(...fn(j / 400));
    g.strokeStyle = c;
    g.lineWidth = w;
    g.stroke();
  }
  function line(x, y, u, v, c) {
    path((t) => [x + t * u, y + t * v], c, 6);
  }
  function dot(x, y) {
    g.fillStyle = "#fafaff";
    g.beginPath();
    g.arc(x, y, 12, 0, 7);
    g.fill();
  }
  let a = Math.cos(phase),
    b = Math.sin(phase),
    orange = "#ffc286";
  if (k == 12) {
    let x = 400 + 112 * a,
      y = 180 + 112 * b;
    path((t) => [
      400 + 112 * Math.cos(2 * Math.PI * t),
      180 + 112 * Math.sin(2 * Math.PI * t),
    ]);
    line(x, y, -b * r * 50, a * r * 50, "#a9caff");
    line(x, y, -a * r * r * 26, -b * r * r * 26, orange);
    dot(x, y);
  } else if (k == 17) {
    let x = 400 + 240 * a;
    path((t) => [20 + t * (x - 20), 180 + 20 * Math.sin(40 * Math.PI * t)]);
    line(x, 180, -a * r * r * 55, 0, orange);
    dot(x, 180);
  } else if (k == 21) {
    let s = (t) => 70 * Math.sin(4 * Math.PI * r * t - phase);
    path((t) => [800 * t, 90 - s(t)]);
    path((t) => [800 * t, 310 - Math.abs(s(t))], orange);
  } else {
    let wave = (t) => [
      800 * t,
      180 -
        120 *
          (k == 8
            ? Math.sin(n * Math.PI * t) * a
            : Math.sin(4 * Math.PI * r * t - phase)),
    ];
    path(wave);
    if (k == 8) {
      for (let j = 0; j <= n; j++) dot(...wave(j / n));
    } else dot(...wave(0.5));
  }
  frame = requestAnimationFrame((t) => motion(k, t));
}

function graph() {
  let a = +$("slider").value;
  $("out").textContent = fmt(f(a));
  $("val").textContent = a;
  let g = $("plot").getContext("2d"),
    z = Array.from({ length: 20 }, (_, j) => f(j + 1)),
    lo = Math.min(...z),
    hi = Math.max(...z),
    X = (x) => 120 + 34 * (x - 1),
    Y = (y) => 275 - (240 * (y - lo)) / (hi - lo);
  g.clearRect(0, 0, 800, 340);
  g.font = "23px system-ui";
  g.fillStyle = "#cef4e9";
  for (let j = 0; j <= 4; j++) {
    let v = lo + ((hi - lo) * j) / 4;
    g.fillText(+v.toPrecision(3), 4, Y(v) + 7);
    g.fillStyle = "#ffffff25";
    g.fillRect(120, Y(v), 650, 2);
    g.fillStyle = "#cef4e9";
  }
  for (let j of [1, 5, 10, 15, 20]) g.fillText(j, X(j) - 9, 320);
  g.beginPath();
  z.forEach((v, j) => g.lineTo(X(j + 1), Y(v)));
  g.strokeStyle = "#7fded7";
  g.lineWidth = 4;
  g.stroke();
  g.fillStyle = "#ffa66b";
  g.fillRect(X(a) - 1, Y(f(a)), 2, 275 - Y(f(a)));
  g.beginPath();
  g.arc(X(a), Y(f(a)), 10, 0, 7);
  g.fill();
}
