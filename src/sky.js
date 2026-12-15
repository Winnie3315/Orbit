// Render once per viewport size. Each visible pixel on the planet is a point on a lit sphere.
(() => {
  const canvas = document.getElementById("sky");
  let seed = 1942;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const field = Float32Array.from({ length: 65536 }, rand);
  function noise(x, y) {
    const a = Math.floor(x),
      b = Math.floor(y),
      p = x - a,
      q = y - b;
    const i = (a + 256 * b) & 65535;
    return (
      (1 - q) * ((1 - p) * field[i] + p * field[(i + 1) & 65535]) +
      q * ((1 - p) * field[(i + 256) & 65535] + p * field[(i + 257) & 65535])
    );
  }
  function paint() {
    const mobile = innerWidth < 730,
      home = !document.documentElement.classList.contains("space") && document.body.classList.contains("home");
    const w = innerWidth,
      h = mobile ? 600 : 720,
      d = Math.min(1.65, devicePixelRatio, 2000 / w);
    const key = [w, h, home].join();
    if (key === canvas.dataset.key) return;
    canvas.dataset.key = key;
    canvas.width = w * d;
    canvas.height = h * d;
    canvas.style.height = h + "px";
    const g = canvas.getContext("2d");
    g.scale(d, d);
    const r = mobile ? Math.max(w * 0.77, 285) : Math.min(w * 0.36, 580);
    const cx = mobile ? w * 0.98 : w * 0.805,
      cy = mobile ? 100 + r : 72 + r;
    const img = g.createImageData(canvas.width, canvas.height),
      pixels = img.data;
    for (let j = 0, t = 0; j < canvas.height; j++) {
      const y = j / d,
        dy = (y - cy) / r;
      for (let i = 0; i < canvas.width; i++, t += 4) {
        const x = i / d,
          dx = (x - cx) / r,
          dist = Math.sqrt(dx * dx + dy * dy),
          edge = (dist - 1) * r;
        const lit = Math.max(0, -0.65 * dx - 0.76 * dy);
        const cloud =
          noise(x / 135, y / 135) * 0.55 +
          noise(x / 52, y / 52) * 0.32 +
          noise(x / 20, y / 20) * 0.13;
        const gas =
          (0.22 + cloud) * Math.exp(-Math.abs(y - h * 0.54 + x * 0.21) / 122);
        let red = 4 + gas * 12,
          green = 8 + gas * 23,
          blue = 17 + gas * 48;
        if (home && edge <= 0) {
          const z = Math.sqrt(1 - dist * dist);
          const u = dx * 2.7 + z * 0.44,
            v = dy * 2.3 + z * 0.92;
          let n = 0,
            amp = 0.55,
            scale = 2;
          for (let o = 0; o < 8; o++) {
            n += amp * noise(u * scale + 19, v * scale + 17);
            scale *= 2.12;
            amp *= 0.62;
          }
          const surface = Math.max(0, lit - z * 0.76) ** 1.5;
          const ice = Math.pow(Math.max(0, n - 0.51), 2) * 3.1;
          const city =
            Math.max(0, noise(x / 1.6, y / 1.6) - 0.73) *
            Math.max(0, noise(u * 21, v * 21) - 0.56) *
            Math.max(0, n - 0.65) *
            24500 *
            (1 - surface);
          red = 4 + surface * (14 + ice * 210) + city;
          green = 9 + surface * (65 + ice * 202) + city * 0.62;
          blue = 20 + surface * (146 + ice * 175) + city * 0.28;
        }
        if (home && Math.abs(edge) < 260) {
          const glow =
            lit ** 3 *
            (Math.exp(-Math.abs(edge) / 16) * 0.85 +
              Math.exp(-Math.abs(edge) / 2.5) * 1.5 +
              0.22 * Math.exp(-Math.abs(edge) / 67));
          red += glow * 89;
          green += glow * 168;
          blue += glow * 253;
        }
        pixels[t] = red;
        pixels[t + 1] = green;
        pixels[t + 2] = blue;
        pixels[t + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    for (let n = 0; n < w * 1.35; n++) {
      const x = rand() * w,
        y = rand() * h;
      if (home && Math.hypot(x - cx, y - cy) < r) continue;
      const intensity = rand() ** 4;
      g.fillStyle = "rgba(216,232,255," + (0.19 + 0.8 * intensity) + ")";
      g.beginPath();
      g.arc(x, y, 0.25 + intensity * 0.81, 0, 7);
      g.fill();
      if (intensity > 0.96) {
        g.fillRect(x - 3, y, 6, 0.5);
        g.fillRect(x, y - 3, 0.5, 6);
      }
    }
    if (home) {
      const sx = cx - r * 0.53,
        sy = cy - r * 0.848;
      g.globalCompositeOperation = "lighter";
      for (const [size, color] of [
        [110, "#356fd1"],
        [34, "#ffa165"],
        [11, "#ffecc2"],
      ]) {
        const glow = g.createRadialGradient(sx, sy, 0, sx, sy, size);
        glow.addColorStop(0, color);
        glow.addColorStop(1, "transparent");
        g.fillStyle = glow;
        g.fillRect(sx - size, sy - size, size * 2, size * 2);
      }
      const orbit = (t) => [
        cx + r * 1.38 * Math.cos(t) * 0.9 + r * 0.43 * Math.sin(t) * 0.44,
        cy -
          r * 1.38 * Math.cos(t) * 0.44 +
          r * 0.43 * Math.sin(t) * 0.9 -
          r * 0.45,
      ];
      g.beginPath();
      for (let t = 0.04; t < 3.64; t += 0.005) g.lineTo(...orbit(t));
      g.strokeStyle = "#b3cbff65";
      g.lineWidth = 0.85;
      g.stroke();
      let [x, y] = orbit(1.49);
      g.beginPath();
      g.arc(x, y, 4, 0, 7);
      g.fillStyle = "#fff";
      g.fill();
      g.beginPath();
      g.arc(x, y, 10, 0, 7);
      g.stroke();
    }
  }
  let timer;
  window.addEventListener("resize", () => {
    clearTimeout(timer);
    timer = setTimeout(paint, 150);
  });
  window.paintSky = paint;
})();
