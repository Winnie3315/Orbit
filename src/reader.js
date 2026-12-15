const pdfBase = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/";
let closeReader;
function reader(pack, initial) {
  const history = ((S.papers ??= {})[pack.key] ??= {});
  const page = $("page");
  page.innerHTML = `<div class=row><button id=backList>← Архив задач</button><small>${pack.label || "9702 / " + pack.key}</small></div>
 <div class=modes><button id=qp>Задания</button><button id=ms>Оценивание</button></div>
 <div class=controls><button id=prev aria-label="Назад">‹</button><select id=folio aria-label="Страница"></select><button id=next aria-label="Вперёд">›</button><button id=minus aria-label="Уменьшить">−</button><button id=plus aria-label="Увеличить">+</button></div>
 <div class="readModes"><button id=reflow>Текст</button><button id=sheetMode>PDF</button><small id=ocrState role=status></small></div>
 <div id=loading role=status></div><div id=paperView tabindex=0></div>
 <section id=guide></section><div class=row><button id=advance>Дальше</button><a id=original target=_blank rel=noopener>Оригинал PDF</a></div>
 <label>Заметки<textarea id=scratch rows=4></textarea></label>
 <div class=row><label><input id=complete type=checkbox> Завершено</label><label><input id=again type=checkbox> Повторить</label></div>`;
  $("backList").onclick = () => jump(pack.back || "papers");
  $("scratch").value = history.notes || "";
  $("scratch").oninput = (e) => {
    history.notes = e.target.value;
    save();
  };
  for (const [id, key] of [
    ["complete", "done"],
    ["again", "retry"],
  ]) {
    $(id).checked = !!history[key];
    $(id).onchange = (e) => {
      history[key] = e.target.checked;
      save();
    };
  }
  let kind,
    num,
    zoom = 1,
    serial = 0,
    rendering;
  const jobs = {},
    box = $("paperView");
  const field = () => (kind === "qp" ? "page" : "markPage");
  let flow = true;
  function mode(value) {
    flow = value;
    zoom = 1;
    paint();
  }
  $("reflow").onclick = () => mode(true);
  $("sheetMode").onclick = () => mode(false);
  async function paint() {
    $("reflow").setAttribute("aria-pressed", flow);
    $("sheetMode").setAttribute("aria-pressed", !flow);
    $("ocrState").textContent = "";
    const ticket = ++serial;
    rendering?.cancel();
    box.replaceChildren();
    $("loading").textContent = "Загрузка страницы…";
    $("prev").disabled = num <= 1;
    $("next").disabled = $("advance").disabled = num >= pack[kind].pages;
    $("minus").disabled = zoom <= 1;
    $("plus").disabled = zoom >= 3;
    $("folio").value = num;
    $("original").href = pack[kind].url + "#page=" + num;
    const g = kind === "qp" ? pageGuide(pack, num) : null;
    guide(
      pack,
      g,
      async () => {
        const pdf = await import(pdfBase + "pdf.min.mjs");
        if (ticket !== serial) throw Error("stale");
        pdf.GlobalWorkerOptions.workerSrc = pdfBase + "pdf.worker.min.mjs";
        return (jobs.ms ??= pdf.getDocument({
          url: pack.ms.url,
          isEvalSupported: false,
        })).promise;
      },
      (n) => {
        history.markPage = n;
        choose("ms");
        $("ms").scrollIntoView();
      },
    );
    if (flow && g?.example) {
      $("loading").textContent = "";
      box.innerHTML = identityExample();
      box.firstChild.style.fontSize = 16 + 4 * (zoom - 1) + "px";
      return;
    }
    try {
      const pdf = await import(pdfBase + "pdf.min.mjs");
      if (ticket !== serial) return;
      pdf.GlobalWorkerOptions.workerSrc = pdfBase + "pdf.worker.min.mjs";
      const job = (jobs[kind] ??= pdf.getDocument({
        url: pack[kind].url,
        isEvalSupported: false,
      }));
      const doc = await job.promise;
      if (ticket !== serial) return;
      const sheet = await doc.getPage(num);
      if (ticket !== serial) return;
      const width = box.clientWidth * zoom;
      const viewport = sheet.getViewport({
        scale:
          (flow
            ? 1600
            : Math.min(2350, width * Math.min(2.5, devicePixelRatio + 0.5))) /
          sheet.getViewport({ scale: 1 }).width,
      });
      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      canvas.style.width = zoom * 100 + "%";
      rendering = sheet.render({
        canvasContext: canvas.getContext("2d"),
        viewport,
      });
      await rendering.promise;
      if (ticket !== serial) return;
      $("loading").textContent = "";
      if (flow) {
        paperFlow
          .render(
            canvas,
            box,
            zoom,
            () => ticket === serial,
            (ru, en) => {
              $("ocrState").textContent =
                document.documentElement.lang === "en" ? en : ru;
            },
            pack.key + "/" + kind + "/" + num,
          )
          .catch(() => {
            if (ticket === serial) box.replaceChildren(canvas);
          });
      } else box.replaceChildren(canvas);
      box.scrollLeft = 0;
    } catch (e) {
      console.warn("PDF", e);
      if (ticket !== serial) return;
      jobs[kind]?.destroy();
      delete jobs[kind];
      $("loading").innerHTML =
        "<p>Не удалось открыть страницу. Проверь соединение или открой оригинал.</p><button id=retryPDF>Повторить</button>";
      $("retryPDF").onclick = paint;
    }
  }
  function turn(n) {
    num = Math.max(1, Math.min(pack[kind].pages, Math.trunc(n) || 1));
    history[field()] = num;
    save();
    paint();
    if (box.getBoundingClientRect().top < 0)
      $("folio").parentNode.scrollIntoView();
  }
  function choose(k) {
    kind = k;
    for (const id of ["qp", "ms"])
      $(id).classList.toggle("picked", id === kind);
    $("folio").innerHTML = Array.from(
      { length: pack[k].pages },
      (_, i) => `<option value="${i + 1}">${i + 1} / ${pack[k].pages}</option>`,
    ).join("");
    turn(history[field()] || (k === "qp" ? pack.start : pack.mark) || 2);
  }
  $("qp").onclick = () => choose("qp");
  $("ms").onclick = () => choose("ms");
  $("folio").onchange = (e) => turn(+e.target.value);
  $("prev").onclick = () => turn(num - 1);
  $("advance").onclick = $("next").onclick = () => turn(num + 1);
  $("minus").onclick = () => {
    zoom -= 0.5;
    paint();
  };
  $("plus").onclick = () => {
    zoom += 0.5;
    paint();
  };
  closeReader = () => {
    serial++;
    paperFlow.stop();
    rendering?.cancel();
    Object.values(jobs).forEach((j) => j.destroy());
    closeReader = null;
  };
  choose(initial);
}
