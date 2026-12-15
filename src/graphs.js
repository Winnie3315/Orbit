const curves = [
  [
    "Синус",
    "Sine",
    "\\sin x",
    Math.sin,
    "t",
    "Нули через π, период 2π. В нуле график идёт вверх.",
    "Zeros every π, period 2π. Rising at zero.",
  ],
  [
    "Косинус",
    "Cosine",
    "\\cos x",
    Math.cos,
    "t",
    "В нуле максимум 1. Это синус со сдвигом влево на π/2.",
    "Maximum 1 at zero. A sine wave shifted left by π/2.",
  ],
  [
    "Тангенс",
    "Tangent",
    "\\tan x",
    Math.tan,
    "t",
    "Период π. При нулевом косинусе тангенс не определён.",
    "Period π. Undefined where cosine is zero.",
  ],
  [
    "Прямая",
    "Linear",
    "x",
    (x) => x,
    "f",
    "При равных шагах по x прирост y постоянный.",
    "Equal steps in x give equal changes in y.",
  ],
  [
    "Парабола",
    "Quadratic",
    "x^2",
    (x) => x * x,
    "q",
    "Противоположные аргументы дают одинаковые значения.",
    "Opposite inputs have equal outputs.",
  ],
  [
    "Модуль",
    "Absolute value",
    "|x|",
    Math.abs,
    "a",
    "Модуль измеряет расстояние до нуля.",
    "Absolute value measures distance from zero.",
  ],
  [
    "Гипербола",
    "Reciprocal",
    "\\frac{1}{x}",
    (x) => 1 / x,
    "f",
    "При x = 0 делить нельзя. Обе оси служат асимптотами.",
    "Undefined at zero. Both axes are asymptotes.",
  ],
  [
    "Корень",
    "Square root",
    "\\sqrt{x}",
    Math.sqrt,
    "f",
    "В действительных числах аргумент неотрицателен.",
    "Real inputs must be non-negative.",
  ],
  [
    "Экспонента",
    "Exponential",
    "e^x",
    Math.exp,
    "e",
    "В нуле значение 1. Наклон в каждой точке равен значению функции.",
    "At zero the value is 1. The slope equals the function value.",
  ],
  [
    "Логарифм",
    "Logarithm",
    "\\ln x",
    Math.log,
    "l",
    "Определён при x > 0. Пересекает ось x в единице.",
    "Defined for positive inputs. Crosses the x-axis at 1.",
  ],
  [
    "Кубическая",
    "Cubic",
    "x^3",
    (x) => x ** 3,
    "d",
    "В нуле меняется направление изгиба, касательная горизонтальна.",
    "The origin is a stationary point of inflection.",
  ],
];
function graphLink(index = 0) {
  return `<a class="graphLink" href="#graphs/${index}"><strong>${M("Графики функций", "Function graphs")}</strong><span>sin · cos · tan · x²　→</span></a>`;
}
function graphPage(index) {
  if (!curves[index]) index = 0;
  const [ru, en, expr, fn, topic, desc, about] = curves[index];
  $("page").innerHTML =
    `<a href="#math">← Mathematics　/　9709</a><h1>${M(ru, en)}</h1>
 <select id=curvePick aria-label="Функция">${curves.map(([r, e], i) => `<option value=${i} ${index === i ? "selected" : ""}>${M(r, e)}</option>`).join("")}</select>
 <article class=chart>${ink("f(x)=" + expr)}<p>${M(desc, about)}</p><canvas id=chart width=880 height=540></canvas>
 ${ink("y=A f(x-h)+b")}<div id=coords></div>
 ${["A", "h", "b"].map((v, i) => `<label>${v} <output id=o${i}></output><input aria-label="${v}" id=g${i} type=range min=-3 max=3 step=.1 value=${i ? 0 : 1}></label>`).join("")}
 <button id=resetPlot>${M("Сбросить", "Reset")}</button></article><a class=mitem href="#mtopic/${topic}">${mName(mathTopics.find((t) => t[0] === topic))} →</a>`;
  $("curvePick").onchange = (e) => jump("graphs/" + e.target.value);
  const c = $("chart"),
    ctx = c.getContext("2d"),
    trig = index < 3,
    unit = trig ? Math.PI : 1,
    sx = trig ? 128 / Math.PI : 84,
    sy = 64;
  let point = 1;
  function draw() {
    const [A, h, b] = [0, 1, 2].map((i) => {
      let v = +$("g" + i).value;
      $("o" + i).textContent = fmt(v);
      return v;
    });
    ctx.clearRect(0, 0, 880, 540);
    ctx.font = "25px system-ui";
    ctx.fillStyle = "#9eb9c6";
    for (let i = -5; i <= 5; i++) {
      const x = 440 + sx * unit * i,
        y = 270 - i * sy;
      ctx.strokeStyle = i ? "#234149" : "#78959e";
      ctx.lineWidth = i ? 1 : 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 540);
      ctx.moveTo(0, y);
      ctx.lineTo(880, y);
      ctx.stroke();
      ctx.fillText(
        trig && i ? (i == -1 ? "−" : i == 1 ? "" : i) + "π" : String(i),
        x + 5,
        300,
      );
      if (i) ctx.fillText(i, 450, y - 5);
    }
    const val = (x) => {
      const t = x - h;
      return index === 2 && Math.abs(Math.cos(t)) < 1e-9 ? NaN : A * fn(t) + b;
    };
    ctx.beginPath();
    ctx.strokeStyle = "#67ebcb";
    ctx.lineWidth = 5;
    let prev;
    for (let j = 0; j < 880; j++) {
      const y = 270 - sy * val((j - 440) / sx);
      if (Number.isFinite(y) && Math.abs(y) < 1500) {
        if (Math.abs(y - prev) < 450) ctx.lineTo(j, y);
        else ctx.moveTo(j, y);
      }
      prev = y;
    }
    ctx.stroke();
    const y = val(point);
    if (Number.isFinite(y)) {
      ctx.fillStyle = "#ffba70";
      ctx.beginPath();
      ctx.arc(440 + point * sx, 270 - y * sy, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    $("coords").textContent =
      "x = " + fmt(point) + "　 y = " + (Number.isFinite(y) ? fmt(y) : "—");
  }
  c.onpointermove = c.onpointerdown = (e) => {
    const rect = c.getBoundingClientRect();
    point =
      Math.round(
        ((((e.clientX - rect.left) / rect.width) * 880 - 440) / sx) * 100,
      ) / 100;
    draw();
  };
  for (let j = 0; j < 3; j++) $("g" + j).oninput = draw;
  $("resetPlot").onclick = () => {
    for (let j = 0; j < 3; j++) $("g" + j).value = j ? 0 : 1;
    point = 1;
    draw();
  };
  draw();
}
const functionSky = (() => {
  const canvas = document.createElement("canvas");
  canvas.id = "functionSky";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const ctx = canvas.getContext("2d");
  let pending = false;
  function update() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      if (!mathMode) return;
      const w = innerWidth,
        h = innerHeight,
        ratio = Math.min(devicePixelRatio, 2),
        y = motionEnabled() ? scrollY : 0;
      if (
        canvas.width !== Math.round(w * ratio) ||
        canvas.height !== Math.round(h * ratio)
      ) {
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const mobile = w < 730,
        home = document.body.classList.contains("home"),
        scale = mobile ? 32 : 46;
      const cx = mobile ? w * 0.5 : w * 0.74,
        cy =
          (home
            ? mobile
              ? 114 + Math.min(w * 0.3, 145)
              : 136 + Math.min(w * 0.17, 228)
            : h * 0.35) - Math.min(y * 0.32, 90);
      ctx.globalAlpha = home ? Math.max(0.19, 1 - y / 370) : 0.18;
      ctx.lineWidth = 1;
      for (let i = -45; i <= 45; i++) {
        ctx.strokeStyle = i ? "#224b4f70" : "#619c9c90";
        ctx.beginPath();
        ctx.moveTo(cx + i * scale, 0);
        ctx.lineTo(cx + i * scale, h);
        ctx.moveTo(0, cy + i * scale);
        ctx.lineTo(w, cy + i * scale);
        ctx.stroke();
      }
      const shift = y / 140;
      const wave = (t, i) =>
        cy -
        scale *
          ((mobile ? 1.9 : 2.35) *
            Math.sin(t * (0.86 + 0.23 * Math.sin(shift)) + shift + i) +
            0.32 * Math.sin(2 * t + shift * 1.8 + i));
      for (let k = 12; k >= 0; k--) {
        ctx.strokeStyle =
          k === 0 ? "#73ffdb" : k === 12 ? "#f8af82" : "#44b5c42d";
        ctx.lineWidth = k % 12 === 0 ? 2 : 1;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 2)
          ctx.lineTo(x, wave((x - cx) / scale, x * 0 + (k * Math.PI) / 24));
        ctx.stroke();
      }
      for (let i = -6; i <= 6; i++) {
        const x = cx + i * scale;
        ctx.fillStyle = "#a8c8c8";
        ctx.font = "11px monospace";
        if (i % 2 === 0) ctx.fillText(i, x + 4, cy + 14);
        if (i === 1 || i === -2) {
          const v = wave(i, 0);
          ctx.fillStyle = "#bbffeb";
          ctx.beginPath();
          ctx.arc(x, v, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
  }
  addEventListener("resize", update);
  addEventListener("scroll", update, { passive: true });
  motionChoice.addEventListener("change", update);
  return update;
})();
