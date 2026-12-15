function show(j) {
  cancelAnimationFrame(frame);
  i = S.i = j;
  save();
  let [n, t, x, y, e] = D[i],
    k = parseInt(n),
    [title, en] = n.split(" · ");
  f = models[i];
  clock = 0;
  phase = 0;
  paused = false;
  freeze = false;
  last = 0;
  $("page").innerHTML =
    `<small>9702　/　${k < 12 ? "AS" : k < 26 ? "A LEVEL" : "PRACTICAL"}　/　${C[k]}</small><h1>${title}</h1><p>${en}</p><div class=row><button onclick="byTopic('book',${k})">Все задачи (${Q.filter((o) => o.k === k).length})</button><button onclick="byTopic('sheet',${k})">Формулы раздела</button><button onclick="practiceMode('series',${k})">Серии</button><button onclick="practiceMode('papers',${k})">Cambridge</button></div>
<article><h2>Как это работает</h2><p>${t}</p><div class=eq>${ink(lessonTex[j])}</div><details><summary>Разберём на числах</summary>Подставь 6 в выражение выше. Получится ${fmt(f(6))} (${y}). Если взять 12, результат будет ${fmt(f(12))}. Попробуй объяснить, почему он так меняется.</details></article>
${k == 2 ? flight() : [7, 8, 12, 17, 21].includes(k) ? demo(k) : ""}
<section class=lab><small>МОДЕЛЬ　/　${y}</small><output id=out></output><canvas id=plot width=800 height=340></canvas><label>${x}　<b id=val></b><input id=slider type=range min=1 max=20 value=6 oninput="graph()"></label><small>Сначала предскажи результат для 12, затем передвинь ползунок.</small></section>
<article><div class=row><h2>Разминка</h2><button class=push onclick="variant()">Сменить числа</button></div><p>Используй условия урока. Вводи число в указанных единицах, оставляй хотя бы 4 значащие цифры. Допуск 0,5%.</p><div id=tasks></div><button class=go onclick="byTopic('book',${k})">Перейти в задачник</button></article>
<article><h2>Объясни своими словами</h2><p>${oral[k][0]}</p><textarea id=note rows=3 placeholder="Мой ход мысли…" oninput="S.notes[i]=this.value;save()"></textarea><details><summary>Сверить с объяснением</summary>${oral[k][1]} <br><small>Общий вопрос раздела ${k}</small></details>
<label class=row><input type=checkbox id=know onchange="S.done[i]=this.checked;save()"> <b>Тему знаю</b></label>Ставь галочку, когда можешь объяснить связь, решить новый вариант без подсказки и назвать ограничения модели.</article>
<div class=row>${i ? "<button onclick=\"jump('learn/'+(i-1))\">Назад</button>" : ""}<button class="go push" onclick="${i < D.length - 1 ? "jump('learn/'+(i+1))" : "jump('home')"}">${i < D.length - 1 ? "Следующий урок" : "К карте курса"}</button></div>
`;
  $("know").checked = !!S.done[i];
  $("note").value = S.notes[i] || "";
  graph();
  tasks();
  if (k == 2) animate();
  else if ($("motion")) motion(k);
  scrollTo(0, 0);
}
