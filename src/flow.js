// PMT pages often contain only a searchable running header. Detect ink on the
// rendered sheet before OCR so recognition can never erase an entire diagram.
const paperFlow = (() => {
  let engine;
  const cache = new Map();
  const cdn = "https://cdn.jsdelivr.net/npm/";
  function worker() {
    return (engine ??= (async () => {
      if (!window.Tesseract)
        await new Promise((resolve, reject) => {
          const tag = document.createElement("script");
          tag.src = cdn + "tesseract.js@6.0.1/dist/tesseract.min.js";
          tag.onload = resolve;
          tag.onerror = reject;
          document.head.append(tag);
        });
      const w = await Tesseract.createWorker("eng", 1, {
        workerPath: cdn + "tesseract.js@6.0.1/dist/worker.min.js",
        corePath: cdn + "tesseract.js-core@6.0.0",
        langPath: cdn + "@tesseract.js-data/eng@1.0.0/4.0.0_best_int",
        errorHandler: (e) => console.warn("OCR", e),
      });
      await w.setParameters({
        tessedit_pageseg_mode: "6",
        preserve_interword_spaces: "1",
      });
      return w;
    })().catch((e) => {
      engine = null;
      throw e;
    }));
  }
  function scan(canvas) {
    const { width: w, height: h } = canvas;
    const data = canvas.getContext("2d").getImageData(0, 0, w, h).data;
    const bands = [];
    for (let y = 0; y < h; y++) {
      let l = w,
        r = 0,
        count = 0;
      for (let x = 0, j = y * w * 4; x < w; x++, j += 4)
        if (data[j] < 188) {
          l = Math.min(x, l);
          r = x;
          count++;
        }
      if (count < 2) continue;
      const b = bands.at(-1);
      if (!b || y - b.end > 3) bands.push({ start: y, end: y, l, r });
      else {
        b.end = y;
        b.l = Math.min(l, b.l);
        b.r = Math.max(r, b.r);
      }
    }
    if (
      bands.length > 1 &&
      bands[0].end < h * 0.034 &&
      bands[1].start > h * 0.04
    )
      bands.shift();
    return bands.filter(({ start, end, l, r }) => {
      if (
        (end < h * 0.072 || start > h * 0.935) &&
        l > w * 0.45 &&
        r < w * 0.55 &&
        r - l < w * 0.06
      )
        return false;
      if (end - start > h * 0.0045 || r - l < w * 0.27) return true;
      let runs = 0,
        on = false,
        ink = 0;
      for (let x = l; x <= r; x++) {
        let dark = false;
        for (let y = start; y <= end; y++)
          if (data[4 * (y * w + x)] < 188) {
            dark = true;
            break;
          }
        if (dark && !on) runs++;
        if (dark) ink++;
        on = dark;
      }
      return !(runs > 24 && ink / (r - l) < 0.7);
    });
  }
  function fragment(canvas, bands) {
    const x = Math.max(0, Math.min(...bands.map((b) => b.l)) - 7),
      y = Math.max(0, bands[0].start - 3);
    const piece = document.createElement("canvas");
    piece.width =
      Math.min(canvas.width, Math.max(...bands.map((b) => b.r)) + 8) - x;
    piece.height = Math.min(canvas.height, bands.at(-1).end + 4) - y;
    piece.getContext("2d").drawImage(canvas, -x, -y);
    piece.style.width = Math.min(100, piece.width / 16) + "%";
    piece.style.minWidth = "min(100%," + piece.width * 0.72 + "px)";
    return piece;
  }
  function build(canvas, bands, lines, zoom) {
    const root = document.createElement("div");
    root.className = "paperFlow";
    root.lang = "en";
    root.style.fontSize = 17 + (zoom - 1) * 6 + "px";
    let pictures = [],
      paragraph;
    function flush() {
      if (!pictures.length) return;
      const frame = document.createElement("div");
      frame.className = "scanPart";
      const piece = fragment(canvas, pictures);
      frame.append(piece);
      root.append(frame);
      if (zoom > 1)
        piece.style.minWidth =
          Math.min(100 * zoom, ((piece.width * 0.72) / 330) * 100 * zoom) + "%";
      pictures = [];
    }
    for (let i = 0; i < bands.length; i++) {
      const b = bands[i],
        gap = b.start - (bands[i - 1]?.end ?? 0);
      const matches = lines.filter(
        ({ bbox: t }) =>
          Math.min(t.y1, b.end) - Math.max(t.y0, b.start) >
          Math.max(4, (b.end - b.start) * 0.52),
      );
      const line = matches[0],
        t = line?.bbox;
      const text = line?.text.trim() || "";
      // Keep equations, columns, small labels and uncertain lines as source pixels.
      if (/^\[\d+\]$/.test(text) && matches.length === 1 && b.r - b.l < 70) {
        flush();
        const mark = document.createElement("span");
        mark.className = "scoreTag";
        mark.textContent = text;
        root.append(mark);
        paragraph = null;
        continue;
      }
      const safe =
        !/^(where )?[a-zA-Z] (is|represents|denotes)\b/i.test(text) &&
        matches.length === 1 &&
        line.confidence >= 87 &&
        b.end - b.start < 44 &&
        Math.abs(t.y0 - b.start) < 7 &&
        Math.abs(t.y1 - b.end) < 7 &&
        Math.abs(t.x0 - b.l) < 10 &&
        Math.abs(t.x1 - b.r) < 10 &&
        /[a-z]{3}/i.test(text) &&
        text.length >= 15 &&
        !/[=^<>|~{}]|\s{6,}|\d[.,]\d/.test(text) &&
        !line.words.some(
          (w) => w.confidence < 65 || (/\d/.test(w.text) && w.confidence < 90),
        );
      if (!safe) {
        paragraph = null;
        if (gap > 46) flush();
        pictures.push(b);
        continue;
      }
      flush();
      if (!paragraph || gap > 17 || /^\s*(?:\d+\s|\([a-z]+\))/.test(text)) {
        paragraph = document.createElement("p");
        root.append(paragraph);
      }
      paragraph.append(
        (paragraph.textContent ? " " : "") + text.replace(/\s+/g, " "),
      );
    }
    flush();
    return root;
  }
  async function render(canvas, box, zoom, current, show, key) {
    const bands = scan(canvas);
    if (!bands.length) {
      box.textContent = M(
        "На странице нет условия. Перейди дальше.",
        "No question on this page. Continue to the next page.",
      );
      return;
    }
    box.replaceChildren(build(canvas, bands, [], zoom));
    show("Распознаю текст…", "Reading text…");
    try {
      let lines = cache.get(key);
      if (!lines) {
        const w = await worker();
        if (!current()) return;
        const result = await w.recognize(canvas, {}, { blocks: true });
        if (!current()) return;
        lines = result.data.blocks
          .flatMap((b) => b.paragraphs.flatMap((p) => p.lines))
          .map(({ bbox, text, confidence, words }) => ({
            bbox,
            text,
            confidence,
            words: words.map(({ text, confidence }) => ({ text, confidence })),
          }));
        if (cache.size >= 8) cache.delete(cache.keys().next().value);
        cache.set(key, lines);
      }
      const flow = build(canvas, bands, lines, zoom);
      if (flow.querySelector("p")) {
        box.replaceChildren(flow);
        show("Распознано · сверь с PDF", "OCR text · check against PDF");
        return;
      }
    } catch (e) {
      console.warn("Compact scan", e);
    }
    if (current()) show("Компактный скан", "Compact scan");
  }
  return {
    render,
    stop() {
      const old = engine;
      engine = null;
      old?.then((w) => w.terminate()).catch(() => {});
    },
  };
})();
