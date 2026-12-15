const version = "orbita-11.0";
const files = [
  "./",
  "manifest.webmanifest",
  "src/style.css",
  "src/notebook.css",
  "vendor/katex.css",
  "vendor/katex.min.js",
  "data/notation.js",
  "src/notebook.js",
  "src/graphs.js",
  "data/maths.json",
  "data/math-topics.js",
  "src/maths.js",
  "data/series.js",
  "data/papers.json",
  "src/planet.js",
  "src/menu.js",
  "src/flow.js",
  "src/reader.js",
  "src/help.js",
  "data/kim.js",
  "src/ege.js",
  "data/ege.json",
  "data/ege-drills.js",
  "data/parameters.js",
  "data/marks.json",
  "src/exams.js",
  "src/type.css",
  ...["app", "sky", "labs", "lesson", "practice", "catalog", "models"].map(
    (f) => "src/" + f + ".js",
  ),
  ...["kinematics", "problems", "formulas", "course", "lessons"].map(
    (f) => "data/" + f + ".json",
  ),
];
const home = self.registration.scope;
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      await cache.addAll(
        files.map(
          (path) => new Request(new URL(path, home), { cache: "reload" }),
        ),
      );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith("orbita-") && key !== version)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(home)) return;
  const key = request.mode === "navigate" ? home : request;
  event.respondWith(
    (async () => {
      const cache = await caches.open(version);
      try {
        const fresh = await fetch(request);
        if (
          fresh.ok &&
          files.some(
            (file) =>
              new URL(file, home).href ===
              (typeof key === "string" ? key : key.url),
          )
        )
          await cache.put(key, fresh.clone()).catch(() => {});
        return fresh.ok ? fresh : (await cache.match(key)) || fresh;
      } catch {
        return (await cache.match(key)) || Response.error();
      }
    })(),
  );
});
