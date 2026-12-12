// Portada (D-072): el hemiciclo de figuritas está vivo. Parpadean y se mecen (CSS), miran
// hacia el dedo o el cursor, y al tocar una explica qué tipo de diputación es. El
// interruptor «Solo distritos» hace que las 20 plurinominales se levanten y salgan
// caminando por el pasillo del centro; «Con plurinominales» las regresa a su lugar.
// Las posiciones están en el HTML; aquí solo se mueven con CSSOM (propiedad `translate`).

const fig = document.querySelector("[data-plaza]");
const svg = fig?.querySelector(".plaza");

if (fig && svg) {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const seats = [...svg.querySelectorAll(".seat")].map((el) => {
    const x = Number(el.getAttribute("x")), y = Number(el.getAttribute("y"));
    const w = Number(el.getAttribute("width")), h = Number(el.getAttribute("height"));
    return { el, pr: el.classList.contains("role-pr"), cx: x + w / 2, cy: y + h / 2, feet: [x + w / 2, y + h], off: [0, 0], run: 0 };
  });
  // El pasillo queda abajo al centro, debajo de los pies de la última fila (y = 162.5).
  const AISLE = [160, 165], EXIT = [160, 212];

  const TEXT = {
    con: "La Cámara de Diputados tiene 500 lugares. Cada figurita son 10 diputaciones.",
    sin: "Sin plurinominales quedarían solo las 300 de distrito. Las 200 plurinominales se reparten según los votos de cada partido.",
    district: "De distrito: son 300, una por cada distrito del país. Las figuritas de afuera.",
    pr: "Plurinominales: son 200 y se reparten entre los partidos según sus votos, por listas en cinco regiones. Las figuritas de adentro.",
  };
  const estado = fig.querySelector("[data-plaza-estado]");
  const nota = fig.querySelector("[data-plaza-nota]");

  // Cada figurita parpadea y se mece a su propio ritmo (retrasos fijos, no aleatorios).
  seats.forEach((s, i) => s.el.style.setProperty("animation-delay", `${-((i * 0.73) % 5.2).toFixed(2)}s, ${-((i * 0.41) % 3.8).toFixed(2)}s`));

  const place = (s) => {
    s.el.style.setProperty("translate", `${s.off[0].toFixed(2)}px ${s.off[1].toFixed(2)}px`);
    // Se desvanece al bajar del pasillo hacia la salida.
    const y = s.feet[1] + s.off[1];
    const fade = y <= AISLE[1] ? 1 : Math.max(0, 1 - (y - AISLE[1]) / (EXIT[1] - AISLE[1]));
    s.el.style.setProperty("opacity", s.pr && fade < 1 ? fade.toFixed(2) : "");
  };
  const rel = (p, s) => [p[0] - s.feet[0], p[1] - s.feet[1]];

  // Camina por una lista de puntos (desplazamientos) a velocidad constante.
  function walk(s, points, delay) {
    const token = ++s.run;
    const path = [s.off.slice(), ...points];
    const lens = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
    const total = lens.reduce((a, b) => a + b, 0);
    if (still.matches || total < 0.5) { s.off = points.at(-1).slice(); place(s); return; }
    const speed = 95; // unidades del viewBox por segundo
    let t0 = null;
    const step = (now) => {
      if (token !== s.run) return;
      if (t0 === null) t0 = now + delay;
      const d = Math.max(0, (now - t0) / 1000) * speed;
      if (d > 0) s.el.classList.add("is-walking");
      let left = Math.min(d, total), i = 0;
      while (i < lens.length - 1 && left > lens[i]) { left -= lens[i]; i += 1; }
      const k = lens[i] ? left / lens[i] : 1;
      s.off = [path[i][0] + (path[i + 1][0] - path[i][0]) * k, path[i][1] + (path[i + 1][1] - path[i][1]) * k];
      place(s);
      if (d < total) requestAnimationFrame(step);
      else s.el.classList.remove("is-walking");
    };
    requestAnimationFrame(step);
  }

  let mode = "con";
  function setMode(next) {
    if (next === mode) return;
    mode = next;
    fig.querySelectorAll("[data-camara]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.camara === mode)));
    estado.textContent = TEXT[mode];
    nota.textContent = "";
    const pr = seats.filter((s) => s.pr);
    const dist = (s) => Math.hypot(s.cx - AISLE[0], s.cy - AISLE[1]);
    if (mode === "sin") {
      pr.sort((a, b) => dist(a) - dist(b)).forEach((s, i) => walk(s, [rel(AISLE, s), rel(EXIT, s)], i * 90));
    } else {
      pr.sort((a, b) => dist(b) - dist(a)).forEach((s, i) => {
        if (s.off[1] < rel(AISLE, s)[1] - 0.5) { walk(s, [[0, 0]], i * 90); return; }
        s.off = rel(EXIT, s); place(s);
        walk(s, [rel(AISLE, s), [0, 0]], i * 90);
      });
    }
  }
  fig.querySelectorAll("[data-camara]").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.camara)));

  // Resaltar un tipo de diputación.
  function setRol(rol) {
    const now = svg.dataset.rol === rol ? "" : rol;
    if (now) svg.dataset.rol = now; else delete svg.dataset.rol;
    fig.querySelectorAll("button[data-rol]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.rol === now)));
    nota.textContent = now ? TEXT[now] : "";
  }
  fig.querySelectorAll("button[data-rol]").forEach((b) => b.addEventListener("click", () => setRol(b.dataset.rol)));

  // Tocar una figurita: brinca y dice qué es.
  const hop = (el, cls = "is-hop", ms = 180) => { el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };
  let picked = null;
  svg.addEventListener("click", (e) => {
    const el = e.target.closest?.(".seat");
    const s = seats.find((x) => x.el === el);
    if (!s || (s.pr && mode === "sin")) return;
    picked?.classList.remove("is-picked");
    picked = el;
    el.classList.add("is-picked");
    setTimeout(() => el.classList.remove("is-picked"), 900);
    nota.textContent = TEXT[s.pr ? "pr" : "district"];
  });

  // Mirar hacia el cursor o el dedo.
  const toSvg = (x, y) => {
    const m = svg.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(x, y).matrixTransform(m.inverse());
    return [p.x, p.y];
  };
  let pending = null;
  const look = (pt) => {
    for (const s of seats) {
      const dx = pt ? pt[0] - (s.cx + s.off[0]) : 0, dy = pt ? pt[1] - (s.cy + s.off[1]) : 0;
      const n = Math.hypot(dx, dy) || 1;
      const r = pt ? Math.min(1.1, n / 12) : 0;
      s.el.style.setProperty("--lx", ((dx / n) * r).toFixed(2));
      s.el.style.setProperty("--ly", ((dy / n) * r * 0.8).toFixed(2));
    }
  };
  fig.addEventListener("pointermove", (e) => {
    if (still.matches || pending) return;
    pending = requestAnimationFrame(() => { pending = null; look(toSvg(e.clientX, e.clientY)); });
  });
  fig.addEventListener("pointerleave", () => look(null));

  // Saludo al llegar: una ola de brincos de izquierda a derecha.
  if (!still.matches) {
    [...seats].sort((a, b) => a.cx - b.cx).forEach((s, i) => setTimeout(() => hop(s.el), 500 + i * 22));
  }
}
