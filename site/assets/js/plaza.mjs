// Portada (D-073): «Del voto a la Cámara». Una fila de figuritas vota en la casilla, la
// mesa cuenta los votos, y luego llegan caminando las 30 figuritas de distrito y las 20
// plurinominales a la Cámara. Las figuritas parpadean, se mecen y miran hacia el dedo o el
// cursor; al tocar una de la Cámara, dice qué tipo de diputación es. Las posiciones finales
// están en el HTML (sin JavaScript se ve la Cámara completa); aquí solo se mueven con
// CSSOM (propiedad `translate`) y los textos van con textContent.

const fig = document.querySelector("[data-plaza]");
const svg = fig?.querySelector(".plaza");

if (fig && svg) {
  const NS = "http://www.w3.org/2000/svg";
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const sleep = (ms) => new Promise((r) => setTimeout(r, still.matches ? 0 : ms));
  const num = (el, a) => Number(el.getAttribute(a));

  // Piso, mampara y urna: los lee del SVG para no repetir números.
  const floor = num(svg.querySelector(".piso"), "y1");
  const mamp = svg.querySelector(".mampara"), urna = svg.querySelector(".urna");
  const nivel = svg.querySelector(".urna-nivel"), acta = svg.querySelector(".acta"), casilla = svg.querySelector(".casilla");
  const boletas = svg.querySelector(".boletas");
  const MAMPARA_X = num(mamp, "x") + num(mamp, "width") / 2;
  const URNA_X = num(urna, "x") + num(urna, "width") / 2, URNA_TOP = num(urna, "y");

  const actor = (el) => {
    const x = num(el, "x"), y = num(el, "y"), w = num(el, "width"), h = num(el, "height");
    return { el, cx: x + w / 2, cy: y + h / 2, feet: [x + w / 2, y + h], off: [0, 0], run: 0 };
  };
  const seats = [...svg.querySelectorAll(".seat")].map((el) => ({ ...actor(el), pr: el.classList.contains("role-pr"), seated: true }));
  const voters = [...svg.querySelectorAll(".votante")].map(actor);
  const everyone = [...seats, ...voters];

  const place = (a) => a.el.style.setProperty("translate", `${a.off[0].toFixed(2)}px ${a.off[1].toFixed(2)}px`);
  const rel = (a, p) => [p[0] - a.feet[0], p[1] - a.feet[1]];
  const show = (a, on) => a.el.style.setProperty("opacity", on ? "" : "0");

  // Camina por una lista de puntos (desplazamientos) a velocidad constante. `fade` hace que
  // se desvanezca en el último tramo (salir de la escena).
  function walk(a, points, { speed = 90, delay = 0, fade = false } = {}) {
    const token = ++a.run;
    const path = [a.off.slice(), ...points];
    const lens = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
    const total = lens.reduce((x, y) => x + y, 0);
    if (still.matches || total < 0.5) {
      a.off = points.at(-1).slice(); place(a);
      if (fade) show(a, false);
      return Promise.resolve();
    }
    return new Promise((done) => {
      let t0 = null;
      const step = (now) => {
        if (token !== a.run) return done();
        if (t0 === null) t0 = now + delay;
        const d = Math.max(0, (now - t0) / 1000) * speed;
        if (d > 0) a.el.classList.add("is-walking");
        let left = Math.min(d, total), i = 0;
        while (i < lens.length - 1 && left > lens[i]) { left -= lens[i]; i += 1; }
        const k = lens[i] ? left / lens[i] : 1;
        a.off = [path[i][0] + (path[i + 1][0] - path[i][0]) * k, path[i][1] + (path[i + 1][1] - path[i][1]) * k];
        place(a);
        if (fade && i === lens.length - 1) a.el.style.setProperty("opacity", (1 - k).toFixed(2));
        if (d < total) requestAnimationFrame(step);
        else { a.el.classList.remove("is-walking"); done(); }
      };
      requestAnimationFrame(step);
    });
  }

  // --------------------------------------------------------------- textos y pasos
  const $ = (s) => fig.querySelector(s);
  const paso = $("[data-plaza-paso]"), estado = $("[data-plaza-estado]"), nota = $("[data-plaza-nota]");
  const acciones = $("[data-plaza-acciones]"), sigue = $("[data-plaza-sigue]"), todos = $("[data-plaza-todos]");
  const roles = $("[data-plaza-roles]");
  const STEPS = {
    votar: { paso: "1 de 4 · La casilla", text: "El 6 de junio se vota en la casilla de tu sección. Toca «Votar» para que pase la siguiente persona.", btn: "Votar" },
    contar: { paso: "2 de 4 · El conteo", text: "Al cerrar, la misma mesa de casilla cuenta los votos ahí y llena un acta por cada elección.", btn: "Contar los votos" },
    distrito: { paso: "3 de 4 · Los distritos", text: "El consejo de cada distrito suma las actas de sus casillas. En cada uno de los 300 distritos gana una candidatura.", btn: "Llegan las de distrito" },
    pluri: { paso: "4 de 4 · Las plurinominales", text: "Las 200 plurinominales se reparten entre los partidos según sus votos en todo el país, por listas en cinco regiones.", btn: "Llegan las plurinominales" },
    fin: { paso: "Así queda la Cámara", text: "La Cámara de Diputados: 500 lugares, 300 de distrito (afuera) y 200 plurinominales (adentro). Cada figurita son 10 diputaciones.", btn: "Ver otra vez" },
  };
  const DISTRICT = "De distrito: son 300, una por cada distrito del país. Las figuritas de afuera.";
  const PR = "Plurinominales: son 200 y se reparten entre los partidos según sus votos, por listas en cinco regiones. Las figuritas de adentro.";

  let step = "votar";
  function showStep(s) {
    step = s;
    const S = STEPS[s];
    paso.textContent = S.paso;
    estado.textContent = S.text;
    sigue.textContent = S.btn;
    todos.hidden = s !== "votar";
    roles.hidden = s !== "fin";
    nota.textContent = "";
    if (s !== "fin") { delete svg.dataset.rol; roles.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", "false")); }
  }
  const busy = (on) => { sigue.disabled = on; todos.disabled = on; };

  // --------------------------------------------------------------- escena inicial
  const queueX = voters.map((v) => v.feet[0]);
  let level = 0, next = 0;
  const setLevel = (n) => { level = n; nivel.setAttribute("height", String(n)); nivel.setAttribute("y", String(floor - 3 - n)); };
  const seatEntry = (s) => (s.pr ? [160, floor + 14] : [s.cx < 160 ? -14 : 334, floor]);

  function reset() {
    for (const s of seats) { s.run += 1; s.seated = false; s.off = rel(s, seatEntry(s)); place(s); show(s, false); s.el.classList.remove("is-walking"); }
    voters.forEach((v) => { v.run += 1; v.off = [0, 0]; place(v); show(v, true); v.el.classList.remove("is-walking"); });
    next = 0;
    setLevel(0);
    acta.classList.remove("is-on");
    casilla.classList.remove("is-done");
    boletas.replaceChildren();
    showStep("votar");
    busy(false);
  }

  // Una persona vota: mampara, urna, cae la boleta y sale. Resuelve al caer la boleta.
  async function vote(v, i) {
    await walk(v, [rel(v, [MAMPARA_X, floor])], { speed: 80 });
    await sleep(450);
    await walk(v, [rel(v, [URNA_X - 14, floor])], { speed: 80 });
    const b = document.createElementNS(NS, "rect");
    b.setAttribute("class", "boleta");
    b.setAttribute("x", String(URNA_X - 4)); b.setAttribute("y", String(URNA_TOP - 16));
    b.setAttribute("width", "8"); b.setAttribute("height", "5"); b.setAttribute("rx", "1");
    boletas.append(b);
    await sleep(30);
    b.style.setProperty("translate", "0px 14px");
    b.style.setProperty("opacity", "0");
    await sleep(380);
    b.remove();
    setLevel(Math.min(14, level + 2.3));
    walk(v, [rel(v, [334, floor])], { speed: 80, fade: true });
    // La fila avanza un lugar.
    voters.slice(i + 1).forEach((w, j) => walk(w, [rel(w, [queueX[i + 1 + j - 1] ?? w.feet[0], floor])], { speed: 60, delay: 120 + j * 60 }));
  }

  async function count() {
    acta.classList.add("is-on");
    for (let n = level; n > 0; n -= 1) { setLevel(Math.max(0, n - 1)); await sleep(70); }
    await sleep(700);
    acta.classList.remove("is-on");
    casilla.classList.add("is-done");
  }

  async function arrive(pr) {
    const group = seats.filter((s) => s.pr === pr);
    const d = (s) => Math.hypot(s.cx - seatEntry(s)[0], s.cy - seatEntry(s)[1]);
    group.sort((a, b) => d(a) - d(b));
    await Promise.all(group.map((s, i) => {
      const via = pr ? [rel(s, [160, 168])] : [rel(s, [s.feet[0], floor])];
      return sleep(i * (pr ? 90 : 60)).then(() => { show(s, true); return walk(s, [...via, [0, 0]], { speed: 150 }); }).then(() => { s.seated = true; });
    }));
  }

  async function advance(all = false) {
    busy(true);
    if (step === "votar") {
      if (all) {
        const left = voters.slice(next);
        await Promise.all(left.map((v, j) => sleep(j * 900).then(() => vote(v, next + j))));
        next = voters.length;
      } else {
        await vote(voters[next], next);
        next += 1;
      }
      if (next >= voters.length) { await sleep(900); showStep("contar"); }
    } else if (step === "contar") {
      await count(); showStep("distrito");
    } else if (step === "distrito") {
      await arrive(false); showStep("pluri");
    } else if (step === "pluri") {
      await arrive(true); showStep("fin");
    } else {
      reset();
    }
    busy(false);
  }
  sigue.addEventListener("click", () => advance(false));
  todos.addEventListener("click", () => advance(true));

  // --------------------------------------------------------------- tocar y resaltar
  function setRol(rol) {
    const now = svg.dataset.rol === rol ? "" : rol;
    if (now) svg.dataset.rol = now; else delete svg.dataset.rol;
    roles.querySelectorAll("button[data-rol]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.rol === now)));
    nota.textContent = now ? (now === "pr" ? PR : DISTRICT) : "";
  }
  roles.querySelectorAll("button[data-rol]").forEach((b) => b.addEventListener("click", () => setRol(b.dataset.rol)));

  svg.addEventListener("click", (e) => {
    const s = seats.find((x) => x.el === e.target.closest?.(".seat"));
    if (!s || !s.seated) return;
    s.el.classList.add("is-picked");
    setTimeout(() => s.el.classList.remove("is-picked"), 900);
    nota.textContent = s.pr ? PR : DISTRICT;
  });

  // --------------------------------------------------------------- mirar al cursor
  const toSvg = (x, y) => {
    const m = svg.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(x, y).matrixTransform(m.inverse());
    return [p.x, p.y];
  };
  const look = (pt) => {
    for (const a of everyone) {
      const dx = pt ? pt[0] - (a.cx + a.off[0]) : 0, dy = pt ? pt[1] - (a.cy + a.off[1]) : 0;
      const n = Math.hypot(dx, dy) || 1, r = pt ? Math.min(1.1, n / 12) : 0;
      a.el.style.setProperty("--lx", ((dx / n) * r).toFixed(2));
      a.el.style.setProperty("--ly", ((dy / n) * r * 0.8).toFixed(2));
    }
  };
  let pending = null;
  fig.addEventListener("pointermove", (e) => {
    if (still.matches || pending) return;
    pending = requestAnimationFrame(() => { pending = null; look(toSvg(e.clientX, e.clientY)); });
  });
  fig.addEventListener("pointerleave", () => look(null));

  // Cada figurita parpadea y se mece a su propio ritmo (retrasos fijos, no aleatorios). Gira
  // sobre sus pies: en un <use> con x/y, la caja de relleno no sirve de pivote, así que el
  // origen se da en coordenadas del viewBox.
  everyone.forEach((a, i) => {
    a.el.style.setProperty("animation-delay", `${-((i * 0.73) % 5.2).toFixed(2)}s, ${-((i * 0.41) % 3.8).toFixed(2)}s`);
    a.el.style.setProperty("transform-box", "view-box");
    a.el.style.setProperty("transform-origin", `${a.feet[0]}px ${a.feet[1]}px`);
  });

  paso.hidden = false;
  acciones.hidden = false;
  reset();
}
