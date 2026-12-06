// Hoja de mapa del Observatorio: mapa por sección, buscador, ficha, leyenda y tabla.
//
// Una página de hoja solo declara <body data-sheet="<id>"> y carga este módulo; los
// datos salen de data/<id>.json (formato en docs/data-schema.md). MapLibre y PMTiles
// llegan como globales desde /vendor.

import {
  buildBlocs, candidacyName, contestTurnout, defaultBloc, dms, fmt, get, pct, ramp, ranked,
  sanitize, sectionColor, sum, turnout,
} from "./core.mjs";

const { maplibregl, pmtiles } = window;
const ROOT = new URL("../../", import.meta.url);
const url = (p) => new URL(p, ROOT).href;
const $ = (s, el = document) => el.querySelector(s);
const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const theme = () => ({ paper: css("--paper"), tie: css("--tie"), ink2: css("--ink-2") });
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const SHEET = document.body.dataset.sheet;
if (!/^[a-z0-9-]+$/.test(SHEET || "")) throw new Error("Página sin data-sheet válido");

let D, blocs, sectionList, contestList, munList, map;
const state = { mode: "winner", bloc: null, selected: null, contest: null };
const MUNICIPAL = () => D.meta.contest_kind === "municipality";

// Colores, anchos y posiciones se aplican por CSSOM a partir de atributos data-*, nunca
// con atributos de estilo en el marcado: así la CSP no necesita permitir estilos en línea.
const PAINTED = "[data-bg],[data-w],[data-px],[data-x],[data-y]";
function paint(root) {
  const nodes = root.matches && root.matches(PAINTED) ? [root] : [];
  for (const el of [...nodes, ...root.querySelectorAll(PAINTED)]) {
    const ds = el.dataset;
    if (ds.bg) el.style.background = ds.bg;
    if (ds.w) el.style.width = ds.w + "%";
    if (ds.px) el.style.width = ds.px + "px";
    if (ds.x) el.style.left = ds.x + "px";
    if (ds.y) el.style.top = ds.y + "px";
  }
}
new MutationObserver((records) => {
  for (const r of records) for (const n of r.addedNodes) if (n.nodeType === 1) paint(n);
}).observe(document.body, { childList: true, subtree: true });

// ================================================================== mapa

function patternImage(kind) {
  const size = kind === "hatch" ? 12 : 8, ratio = 2, c = document.createElement("canvas");
  c.width = c.height = size * ratio;
  const g = c.getContext("2d");
  g.scale(ratio, ratio);
  const line = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  if (kind === "hatch") {
    // Dos tonos, papel y tinta, idénticos para todos los partidos, con paso de 6 px:
    // se lee como trama y deja ver al menos dos tercios del color del ganador.
    for (let o = -size * 2; o <= size * 3; o += 6) {
      g.strokeStyle = css("--paper"); g.lineWidth = 0.9; line(o, size * 2, o + size * 2, 0);
      g.strokeStyle = css("--ink"); g.lineWidth = 0.6; line(o + 0.9, size * 2, o + size * 2 + 0.9, 0);
    }
  } else if (kind === "dots") {
    g.fillStyle = css("--paper"); g.fillRect(0, 0, size, size);
    g.fillStyle = css("--ink");
    for (const [x, y] of [[2, 2], [6, 6]]) { g.beginPath(); g.arc(x, y, 0.9, 0, 2 * Math.PI); g.fill(); }
  } else {
    g.strokeStyle = css("--rule"); g.lineWidth = 0.8;
    for (let o = -size; o <= size * 2; o += 4) { line(o, size, o + size, 0); line(o, 0, o + size, size); }
  }
  return { width: c.width, height: c.height, data: g.getImageData(0, 0, c.width, c.height).data };
}

const empty = ["==", ["get", "section"], ""];

function baseStyle() {
  return {
    version: 8,
    glyphs: url("assets/glyphs/") + "{fontstack}/{range}.pbf",
    sources: {
      osm: { type: "vector", url: "pmtiles://" + url("tiles/osm-jalisco.pmtiles"),
             attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' },
      sec: { type: "vector", url: "pmtiles://" + url(D.meta.sections_tiles),
             attribution: "INE, Marco Geográfico Seccional jun 2024 (reconstruido)" },
      mun: { type: "vector", url: "pmtiles://" + url("tiles/municipios.pmtiles") },
      labels: { type: "geojson", data: url("data/municipios-etiquetas.geojson") },
    },
    layers: [
      { id: "bg", type: "background", paint: { "background-color": css("--paper-2") } },
      { id: "earth", type: "fill", source: "osm", "source-layer": "earth", paint: { "fill-color": css("--earth") } },
      { id: "water", type: "fill", source: "osm", "source-layer": "water", paint: { "fill-color": css("--water") } },
      { id: "sec-fill", type: "fill", source: "sec", "source-layer": "sections",
        paint: { "fill-color": css("--paper"), "fill-opacity": 0.86 } },
      { id: "sec-nodata", type: "fill", source: "sec", "source-layer": "sections",
        filter: ["in", ["get", "section"], ["literal", []]], paint: { "fill-pattern": "cross" } },
      { id: "sec-partial", type: "fill", source: "sec", "source-layer": "sections",
        filter: ["in", ["get", "section"], ["literal", []]], paint: { "fill-pattern": "hatch", "fill-opacity": 0.6 } },
      { id: "sec-tie", type: "fill", source: "sec", "source-layer": "sections",
        filter: ["in", ["get", "section"], ["literal", []]], paint: { "fill-pattern": "dots" } },
      { id: "roads", type: "line", source: "osm", "source-layer": "roads", minzoom: 10,
        filter: ["in", ["get", "kind"], ["literal", ["highway", "major_road", "medium_road", "minor_road"]]],
        paint: { "line-color": css("--paper"),
                 "line-opacity": ["interpolate", ["linear"], ["zoom"], 10, 0.35, 14, 0.6],
                 "line-width": ["interpolate", ["linear"], ["zoom"], 10, 0.4, 14, ["match", ["get", "kind"], "highway", 3, "major_road", 2, 1]] } },
      { id: "sec-line", type: "line", source: "sec", "source-layer": "sections", minzoom: 8.5,
        paint: { "line-color": css("--ink"), "line-opacity": ["interpolate", ["linear"], ["zoom"], 8.5, 0.08, 13, 0.32],
                 "line-width": ["interpolate", ["linear"], ["zoom"], 9, 0.2, 14, 0.7] } },
      { id: "sec-block", type: "line", source: "sec", "source-layer": "sections",
        filter: ["==", ["get", "kind"], "block"],
        paint: { "line-color": css("--ink"), "line-opacity": 0.6,
                 "line-width": ["interpolate", ["linear"], ["zoom"], 8, 0.4, 11, 0.6, 15, 1.5],
                 "line-gap-width": ["interpolate", ["linear"], ["zoom"], 8, 0.5, 11, 0.8, 15, 1.6] } },
      { id: "sec-anom", type: "line", source: "sec", "source-layer": "sections",
        filter: ["==", ["get", "kind"], "anomalous"],
        paint: { "line-color": css("--ink-2"), "line-width": 1.4, "line-dasharray": [2, 1.5] } },
      { id: "mun-line", type: "line", source: "mun", "source-layer": "municipalities",
        paint: { "line-color": css("--ink"), "line-width": ["interpolate", ["linear"], ["zoom"], 6, 0.5, 12, 1.6], "line-opacity": 0.85 } },
      { id: "contest-sel", type: "line", source: "sec", "source-layer": "sections", filter: empty,
        paint: { "line-color": css("--annot"), "line-width": 1.2, "line-opacity": 0.8 } },
      { id: "mun-sel", type: "line", source: "mun", "source-layer": "municipalities",
        filter: ["==", ["get", "municipality_id"], ""], paint: { "line-color": css("--annot"), "line-width": 2.5 } },
      { id: "sel-halo", type: "line", source: "sec", "source-layer": "sections", filter: empty,
        paint: { "line-color": css("--paper"), "line-width": 7, "line-opacity": 0.9 } },
      { id: "sel-line", type: "line", source: "sec", "source-layer": "sections", filter: empty,
        paint: { "line-color": css("--annot"), "line-width": 3.5 } },
      { id: "sec-num", type: "symbol", source: "sec", "source-layer": "sections", minzoom: 13.2,
        layout: { "text-field": ["to-string", ["to-number", ["get", "section"]]], "text-font": ["Noto Sans Medium"],
                  "text-size": 11, "text-allow-overlap": false },
        paint: { "text-color": css("--ink"), "text-halo-color": css("--paper"), "text-halo-width": 1.4 } },
      { id: "mun-label", type: "symbol", source: "labels", minzoom: 7.4, maxzoom: 13,
        layout: { "text-field": ["get", "name"], "text-font": ["Noto Sans Medium"],
                  "text-size": ["interpolate", ["linear"], ["zoom"], 7.4, 10, 11, 14], "text-transform": "uppercase",
                  "text-letter-spacing": 0.06, "text-max-width": 8 },
        paint: { "text-color": css("--ink"), "text-halo-color": css("--paper"), "text-halo-width": 1.6 } },
    ],
  };
}

const JALISCO = [[-105.7, 18.92], [-101.51, 22.75]];
const ZMG = [[-103.52, 20.47], [-103.18, 20.82]];

function initMap() {
  const protocol = new pmtiles.Protocol();
  maplibregl.addProtocol("pmtiles", protocol.tile);
  map = new maplibregl.Map({
    container: "map",
    style: baseStyle(),
    bounds: innerWidth < 900 ? ZMG : JALISCO,
    fitBoundsOptions: { padding: 12 },
    maxBounds: [[-107.5, 17.8], [-99.6, 23.8]],
    minZoom: 5.5,
    maxZoom: 16.5,
    attributionControl: { compact: true },
    dragRotate: false,
    pitchWithRotate: false,
  });
  map.touchZoomRotate.disableRotation();
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
  map.on("styleimagemissing", (e) => {
    if (e.id === "hatch" || e.id === "cross" || e.id === "dots") map.addImage(e.id, patternImage(e.id), { pixelRatio: 2 });
  });
  map.on("load", () => {
    $("#map-status").textContent = "";
    applyMode();
    applyStatusLayers();
    drawTicks();
    readHash();
    addEventListener("hashchange", readHash);
  });
  map.on("move", drawTicks);
  map.on("resize", drawTicks);
  map.on("error", (e) => {
    console.error("[mapa]", e.error || e);
    if (String(e.error && e.error.message).includes("Failed to fetch")) $("#map-status").textContent = "No se pudo cargar una parte del mapa.";
  });
  map.on("click", "sec-fill", (e) => {
    const f = e.features && e.features[0];
    if (f) selectSection(f.properties.section, { fly: false });
  });
  map.on("mouseenter", "sec-fill", () => (map.getCanvas().style.cursor = "pointer"));
  map.on("mouseleave", "sec-fill", () => (map.getCanvas().style.cursor = ""));
}

function applyStatusLayers() {
  const partial = [], nodata = [];
  for (const [num, s] of sectionList) {
    if (s.st === "partial") partial.push(num);
    else if (s.st === "no_data") nodata.push(num);
  }
  map.setFilter("sec-partial", ["in", ["get", "section"], ["literal", partial]]);
  map.setFilter("sec-nodata", ["in", ["get", "section"], ["literal", nodata]]);
}

function colorExpression() {
  const t = theme(), pairs = [];
  for (const [num, s] of sectionList) {
    const c = sectionColor(D, s, state.mode, state.bloc, blocs, t);
    if (c) pairs.push(num, c);
  }
  return ["match", ["get", "section"], ...pairs, t.paper];
}

// ================================================================== modo y leyenda

function applyMode() {
  if (!map || !map.isStyleLoaded()) return;
  map.setPaintProperty("sec-fill", "fill-color", colorExpression());
  map.setPaintProperty("sec-fill", "fill-opacity", state.mode === "winner" ? 0.86 : 0.92);
  const ties = state.mode === "winner"
    ? sectionList.filter(([, s]) => s.st !== "no_data" && s.w === "TIE").map(([n]) => n) : [];
  map.setFilter("sec-tie", ["in", ["get", "section"], ["literal", ties]]);
  renderLegend();
}

function renderKeyStrip(items) {
  $("#key-strip").innerHTML = items.map(([bg, label]) => `<span><span class="sw" data-bg="${bg}"></span>${label}</span>`).join("")
    + `<span><span class="sw sw-partial"></span>Parcial</span><span><span class="sw sw-nodata"></span>Sin dato</span>`;
}

function renderLegend() {
  const el = $("#legend"), t = theme();
  if (state.mode === "winner") {
    const counts = new Map();
    let ties = 0;
    for (const [, s] of sectionList) {
      if (s.st === "no_data" || s.w == null) continue;
      if (s.w === "TIE") { ties++; continue; }
      const k = D.leads[s.w];
      counts.set(k, (counts.get(k) || 0) + 1);
    }
    const won = blocs.filter((b) => counts.get(b.key)).sort((a, b) => counts.get(b.key) - counts.get(a.key));
    const rows = won.map((b) => `<li><span class="sw" data-bg="${b.color}"></span><span>${b.label}</span><span class="n">${fmt(counts.get(b.key))}</span></li>`);
    if (ties) rows.push(`<li><span class="sw sw-tie"></span><span>Empate</span><span class="n">${ties}</span></li>`);
    renderKeyStrip(won.filter((b) => counts.get(b.key) >= 100).map((b) => [b.color, b.short]));
    el.innerHTML = `<ul class="legend-list">${rows.join("")}</ul>
      <p class="legend-note">Número de secciones ganadas. Una coalición se pinta con el color del partido que más votos propios obtuvo en el estado.</p>`;
  } else if (state.mode === "share") {
    const b = blocs.find((x) => x.key === state.bloc), r = ramp(t.paper, b.color);
    renderKeyStrip([[r[1], b.short + " 10%"], [r[6], "60%+"]]);
    el.innerHTML = `<p class="legend-note legend-lead">${b.label}: porcentaje de los votos a candidaturas.</p>
      <div class="ramp">${r.map((c) => `<span data-bg="${c}"></span>`).join("")}</div>
      <div class="ramp-labels"><span>0</span><span>10</span><span>20</span><span>30</span><span>40</span><span>50</span><span>60+ %</span></div>
      <p class="legend-note">Misma escala para todas las candidaturas. Gris: no estaba en la boleta.</p>`;
  } else {
    const r = ramp(t.paper, t.ink2);
    renderKeyStrip([[r[0], "Participación <40%"], [r[6], "70%+"]]);
    el.innerHTML = `<p class="legend-note legend-lead">Votos emitidos entre la lista nominal de las casillas con dato.</p>
      <div class="ramp">${r.map((c) => `<span data-bg="${c}"></span>`).join("")}</div>
      <div class="ramp-labels"><span>&lt;40</span><span>50</span><span>55</span><span>60</span><span>65</span><span>70+ %</span></div>`;
  }
}

function initControls() {
  const sel = $("#bloc");
  sel.innerHTML = blocs.map((b) => `<option value="${b.key}">${b.label}</option>`).join("");
  state.bloc = defaultBloc(D, blocs);
  sel.value = state.bloc;
  sel.addEventListener("change", () => { state.bloc = sel.value; applyMode(); });
  document.querySelectorAll('input[name="mode"]').forEach((r) =>
    r.addEventListener("change", () => {
      state.mode = r.value;
      $("#share-pick").hidden = state.mode !== "share";
      applyMode();
    }));
}

// ================================================================== marco con coordenadas

function niceStep(span, target) {
  const steps = [5, 2, 1, 0.5, 0.25, 1 / 6, 0.1, 1 / 12, 1 / 30, 1 / 60];
  for (const s of steps) if (span / s >= target) return s;
  return steps[steps.length - 1];
}

function drawTicks() {
  if (!map) return;
  const c = map.getContainer(), w = c.clientWidth, h = c.clientHeight, b = map.getBounds();
  const lonStep = niceStep(b.getEast() - b.getWest(), Math.max(3, Math.floor(w / 170)));
  const latStep = niceStep(b.getNorth() - b.getSouth(), Math.max(3, Math.floor(h / 170)));
  const midLat = (b.getNorth() + b.getSouth()) / 2, midLon = (b.getEast() + b.getWest()) / 2;
  const lonItems = [], latItems = [];
  for (let x = Math.ceil(b.getWest() / lonStep) * lonStep; x <= b.getEast(); x += lonStep) {
    const px = map.project([x, midLat]).x;
    if (px > 24 && px < w - 24) lonItems.push(`<span class="tick" data-x="${px.toFixed(1)}">${dms(x, "E", "O")}</span>`);
  }
  for (let y = Math.ceil(b.getSouth() / latStep) * latStep; y <= b.getNorth(); y += latStep) {
    const py = map.project([midLon, y]).y;
    if (py > 24 && py < h - 24) latItems.push(`<span class="tick" data-y="${py.toFixed(1)}">${dms(y, "N", "S")}</span>`);
  }
  for (const s of [".ticks-top", ".ticks-bottom"]) $(s).innerHTML = lonItems.join("");
  for (const s of [".ticks-left", ".ticks-right"]) $(s).innerHTML = latItems.join("");
  drawScale(h);
}

function drawScale(h) {
  const y = h - 30, m = map.unproject([20, y]).distanceTo(map.unproject([120, y]));
  if (!m) return;
  const perPx = m / 100;
  const nice = [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];
  const len = nice.reduce((p, n) => (n <= perPx * 110 ? n : p), nice[0]);
  $("#scalebar").innerHTML = `<span>${len >= 1000 ? len / 1000 + " km" : len + " m"}</span><div class="bar" data-px="${(len / perPx).toFixed(0)}"></div>`;
}

// ================================================================== ficha

function bars(candidacies, votes, winner) {
  const total = sum(votes);
  return `<ul class="bars">${ranked(candidacies, votes).map(([ci, v]) => {
    const share = total ? v / total : 0;
    return `<li class="${ci === winner ? "win" : ""}"><span class="name">${candidacyName(D, ci)}</span>
      <span class="v">${fmt(v)}</span><span class="p">${pct(share)}</span>
      <span class="track"><span class="fill" data-w="${(share * 100).toFixed(1)}" data-bg="${D.colors[ci]}"></span></span></li>`;
  }).join("")}</ul>`;
}

function verdict(candidacies, votes, w) {
  if (w == null) return "";
  const total = sum(votes), [first, ranked2] = ranked(candidacies, votes);
  const second = ranked2 && ranked2[1] > 0 ? ranked2 : null;
  if (w === "TIE") return `<p class="verdict"><b>Empate</b> entre ${candidacyName(D, first[0])} y ${candidacyName(D, second[0])}, con ${fmt(first[1])} votos cada una.</p>`;
  const gap = second ? (first[1] - second[1]) / total : null;
  return `<p class="verdict">Ganó <b>${candidacyName(D, first[0])}</b> con ${pct(first[1] / total)} de los votos a candidaturas${
    second ? `, ${(gap * 100).toFixed(1)} puntos sobre ${candidacyName(D, second[0])}` : ""}.</p>`;
}

function sectionNotices(num, s) {
  const out = [];
  if (s.st === "no_data") {
    const why = s.ca === s.c ? "Todas sus casillas fueron anuladas por un tribunal; esos votos no cuentan."
      : "La fuente publica todas sus casillas sin votos a candidaturas, o casi sin votos frente a lo que esas mismas casillas tuvieron en otra elección del mismo día. No sabemos si el cómputo oficial las contó.";
    out.push(`<div class="notice nodata"><strong>Sin dato en la fuente.</strong> ${why}</div>`);
  } else if (s.st === "partial") {
    const parts = [];
    if (s.cz) parts.push(`${s.cz} ${s.cz === 1 ? "casilla aparece" : "casillas aparecen"} sin votos o casi sin votos en la fuente`);
    if (s.ca) parts.push(`${s.ca} ${s.ca === 1 ? "casilla fue anulada" : "casillas fueron anuladas"} por un tribunal`);
    out.push(`<div class="notice partial"><strong>Parcial: ${s.cd} de ${s.c} casillas con dato.</strong> ${parts.join("; ")}. Las cifras de abajo son solo de las casillas con dato.</div>`);
  }
  if (s.k === "block") {
    const ms = (D.blocks[num] || []).map((x) => +x).join(", ");
    out.push(`<div class="notice block"><strong>Bloque.</strong> Reúne las secciones ${ms} de la jornada. El INE las dividió después de la elección y nada en el dato permite separarlas: sus votos se suman.</div>`);
  } else if (s.k === "rebuilt") {
    out.push(`<div class="notice block"><strong>Sección reconstruida.</strong> El INE la dividió después de la elección; su polígono une las secciones nuevas que ocupan su territorio.</div>`);
  }
  return out.join("");
}

function cardFoot(extra) {
  return `<p class="card-foot">Fuente: ${D.meta.source}, consultado el ${longDate(D.meta.source_retrieved)}. ${extra}<br>
    Cita: Observatorio electoral de Jalisco, por Álvaro López Sánchez (elcerebrohabla), con datos del INE.</p>`;
}

function longDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  const months = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  return `${d} de ${months[m - 1]} de ${y}`;
}

function renderSection(num) {
  const s = D.sections[num], g = D.contests[s.g], m = D.municipalities[s.m];
  const raw = s.raw.length ? `<details class="raw"><summary>Votos por columna de la boleta</summary>
      <table>${s.raw.map(([ri, v]) => `<tr><td>${D.raw_columns[ri].replaceAll("_", " · ")}</td><td>${fmt(v)}</td></tr>`).join("")}</table></details>` : "";
  const where = MUNICIPAL() ? m.name : `${m.name} · ${g.name}`;
  $("#card").innerHTML = `
    <div class="folio"><h2 class="num" id="card-title" tabindex="-1"><span class="visually-hidden">Sección </span>${+num}</h2>
      <span class="where"><strong>${where}</strong>Sección electoral</span></div>
    <button type="button" class="card-close" data-close>Volver a Jalisco</button>
    ${sectionNotices(num, s)}
    ${s.st !== "no_data" ? verdict(g.candidacies, s.v, s.w) + bars(g.candidacies, s.v, s.w) : ""}
    ${s.st !== "no_data" ? `<dl class="facts">
      <dt>Votos a candidaturas</dt><dd>${fmt(sum(s.v))}</dd>
      <dt>Votos nulos</dt><dd>${fmt(s.n)}</dd>
      <dt>Votos totales</dt><dd>${fmt(s.t)}</dd>
      <dt>Lista nominal</dt><dd>${fmt(s.ln)}</dd>
      <dt>Participación</dt><dd>${pct(turnout(s))}</dd>
      <dt>Casillas con dato</dt><dd>${s.cd} de ${s.c}</dd></dl>` : ""}
    ${raw}
    ${cardFoot(`Sección ${+num} en el <a href="${url(`data/${SHEET}-secciones.csv`)}" download>CSV por sección</a>.`)}`;
  $("#card [data-close]").addEventListener("click", clearSelection);
}

function renderContest(gid) {
  const g = D.contests[gid];
  const gaps = g.casillas_source_zero + g.casillas_annulled;
  const secs = sectionList.filter(([, s]) => s.g === gid);
  const partial = secs.filter(([, s]) => s.st === "partial").length;
  const nod = secs.filter(([, s]) => s.st === "no_data").length;
  $("#card").innerHTML = `
    <div class="folio"><h2 class="num num-name" id="card-title" tabindex="-1">${g.name}</h2>
      <span class="where"><strong>${fmt(secs.length)}</strong>secciones</span></div>
    <button type="button" class="card-close" data-close>Volver a Jalisco</button>
    ${gaps ? `<div class="notice partial"><strong>${fmt(gaps)} de ${fmt(g.casillas)} casillas sin dato.</strong> ${g.casillas_source_zero ? `${g.casillas_source_zero} aparecen sin votos o casi sin votos en la fuente. ` : ""}${g.casillas_annulled ? `${g.casillas_annulled} anuladas por un tribunal. ` : ""}${partial || nod ? `En el mapa: ${partial} secciones parciales y ${nod} sin dato.` : ""}</div>` : ""}
    ${verdict(g.candidacies, g.votes, g.winner)}
    ${bars(g.candidacies, g.votes, g.winner)}
    <dl class="facts">
      <dt>Votos totales</dt><dd>${fmt(g.total_votes)}</dd>
      <dt>Votos nulos</dt><dd>${fmt(g.null_votes)}</dd>
      <dt>Casillas</dt><dd>${fmt(g.casillas)}</dd></dl>
    <dl class="facts">
      <dt>Votos en casillas con dato</dt><dd>${fmt(g.turnout_votes)}</dd>
      <dt>Lista nominal de esas casillas</dt><dd>${fmt(g.turnout_nominal)}</dd>
      <dt>Participación</dt><dd>${pct(contestTurnout(g))}</dd></dl>
    ${cardFoot("Resultado según la fuente, con casillas especiales y voto anticipado y sin las casillas anuladas o sin dato; puede diferir del cómputo oficial. La participación usa solo las casillas ordinarias con dato.")}`;
  $("#card [data-close]").addEventListener("click", clearSelection);
}

function renderState() {
  const n = { complete: 0, partial: 0, no_data: 0 };
  for (const [, s] of sectionList) n[s.st]++;
  const gap = D.meta.official_total_votes - D.meta.source_total_votes;
  $("#card").innerHTML = `<div class="state-summary">
    <h2 id="card-title" tabindex="-1">Jalisco</h2>
    <p>Toca una sección del mapa o busca su número para ver su resultado.</p>
    <dl class="facts">
      <dt>Secciones con todas sus casillas</dt><dd>${fmt(n.complete)}</dd>
      <dt>Secciones parciales</dt><dd>${fmt(n.partial)}</dd>
      <dt>Secciones sin dato en la fuente</dt><dd>${fmt(n.no_data)}</dd>
      <dt>Votos en la fuente</dt><dd>${fmt(D.meta.source_total_votes)}</dd>
      <dt>Votos en el cómputo oficial</dt><dd>${fmt(D.meta.official_total_votes)}</dd></dl>
    <p class="card-foot">La fuente del INE publica ${fmt(Math.abs(gap))} votos ${gap >= 0 ? "menos" : "más"} que el cómputo oficial (${D.meta.official_total_source}).</p></div>`;
}

// ================================================================== selección

function setFilters(section, contest) {
  const sf = ["==", ["get", "section"], section || ""];
  map.setFilter("sel-line", sf);
  map.setFilter("sel-halo", sf);
  if (MUNICIPAL()) {
    map.setFilter("mun-sel", ["==", ["get", "municipality_id"], contest || ""]);
  } else {
    const list = contest ? sectionList.filter(([, s]) => s.g === contest).map(([n]) => n) : [];
    map.setFilter("contest-sel", ["in", ["get", "section"], ["literal", list]]);
  }
}

function fit(b, padding, maxZoom) {
  map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding, maxZoom, duration: reduced() ? 0 : 900 });
}

function selectSection(num, { fly = true } = {}) {
  const s = get(D.sections, num);
  if (!s) return;
  state.selected = num; state.contest = null;
  setFilters(num, null);
  renderSection(num);
  if (fly) fit(s.b, 80, 15);
  history.replaceState(null, "", "#seccion=" + +num);
  if (innerWidth < 900 && !fly) $("#card").scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
}

function selectContest(gid, { fly = true } = {}) {
  const g = get(D.contests, gid);
  if (!g) return;
  state.contest = gid; state.selected = null;
  setFilters(null, gid);
  renderContest(gid);
  if (fly) fit(g.b, 40);
  history.replaceState(null, "", "#contienda=" + +gid);
}

function selectMunicipality(mid) {
  // En hojas municipales el municipio es la contienda; en las demás solo se encuadra.
  if (MUNICIPAL() && get(D.contests, mid)) return selectContest(mid);
  const m = get(D.municipalities, mid);
  if (m) fit(m.b, 40);
}

function clearSelection() {
  state.selected = state.contest = null;
  setFilters(null, null);
  renderState();
  $("#card-title").focus({ preventScroll: true });
  history.replaceState(null, "", location.pathname + location.search);
}

function readHash() {
  // Solo números: cualquier otra cosa en el enlace se ignora.
  const p = new URLSearchParams(location.hash.slice(1));
  const num = (k, w) => (/^\d{1,4}$/.test(p.get(k) || "") ? p.get(k).padStart(w, "0") : null);
  const width = Object.keys(D.contests)[0].length;
  if (num("seccion", 4)) selectSection(num("seccion", 4));
  else if (num("contienda", width)) selectContest(num("contienda", width));
  else if (num("municipio", 3)) selectMunicipality(num("municipio", 3));
}

// ================================================================== buscador

const norm = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
const decode = (html) => new DOMParser().parseFromString(html, "text/html").documentElement.textContent;

function initSearch() {
  const q = $("#q"), list = $("#q-results");
  let items = [], active = -1;
  const close = () => { list.hidden = true; q.setAttribute("aria-expanded", "false"); active = -1; };
  const choose = (it) => {
    close();
    q.value = decode(it.label);
    if (it.type === "s") selectSection(it.id);
    else if (it.type === "g") selectContest(it.id);
    else selectMunicipality(it.id);
  };
  const render = () => {
    list.innerHTML = items.length
      ? items.map((it, k) => `<li role="option" id="opt-${k}" aria-selected="${k === active}" data-k="${k}"><span>${it.label}</span><span class="kind">${it.kind}</span></li>`).join("")
      : `<li class="empty" role="option" aria-disabled="true">Sin coincidencias. Prueba con el número de sección o el nombre del municipio.</li>`;
    list.hidden = false;
    q.setAttribute("aria-expanded", "true");
    if (active >= 0) q.setAttribute("aria-activedescendant", "opt-" + active);
    else q.removeAttribute("aria-activedescendant");
  };
  q.addEventListener("input", () => {
    const t = q.value.trim();
    active = -1;
    if (!t) return close();
    if (/^\d+$/.test(t)) {
      const exact = t.padStart(4, "0");
      items = sectionList
        .filter(([num]) => num === exact || String(+num).startsWith(t))
        .sort((a, b) => (a[0] === exact ? -1 : b[0] === exact ? 1 : +a[0] - +b[0]))
        .slice(0, 8)
        .map(([num, s]) => ({ type: "s", id: num, label: `Sección ${+num}`, kind: D.municipalities[s.m].name }));
    } else {
      const n = norm(t);
      const muns = munList.filter(([, m]) => norm(m.name).includes(n))
        .map(([mid, m]) => ({ type: "m", id: mid, label: m.name, kind: "Municipio" }));
      const cons = MUNICIPAL() ? [] : contestList.filter(([, g]) => norm(g.name).includes(n))
        .map(([gid, g]) => ({ type: "g", id: gid, label: g.name, kind: D.meta.contest_label }));
      items = [...cons, ...muns].slice(0, 8);
    }
    render();
  });
  q.addEventListener("keydown", (e) => {
    if (list.hidden) return;
    if (e.key === "ArrowDown") { active = Math.min(items.length - 1, active + 1); render(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { active = Math.max(0, active - 1); render(); e.preventDefault(); }
    else if (e.key === "Enter") { const it = items[Math.max(0, active)]; if (it) choose(it); e.preventDefault(); }
    else if (e.key === "Escape") close();
  });
  list.addEventListener("mousedown", (e) => {
    const li = e.target.closest("li[data-k]");
    if (li) { e.preventDefault(); choose(items[+li.dataset.k]); }
  });
  q.addEventListener("blur", () => setTimeout(close, 120));
}

// ================================================================== tabla por contienda

function initTable() {
  $("#contest-col").textContent = D.meta.contest_label;
  const rows = contestList.map(([gid, g]) => {
    // El ganador es el que publica el pipeline (g.winner), igual que en la ficha.
    const [first, second] = ranked(g.candidacies, g.votes);
    const total = sum(g.votes);
    const tie = g.winner === "TIE", none = g.winner == null;
    const hasRunner = second && second[1] > 0 && !tie;
    return {
      gid, name: g.name,
      w: tie || none ? null : g.winner,
      winner: tie ? "Empate" : none ? "—" : candidacyName(D, g.winner),
      wv: first ? first[1] : 0,
      r: hasRunner ? second[0] : null,
      runner: hasRunner ? candidacyName(D, second[0]) : "—",
      margin: hasRunner && total ? (first[1] - second[1]) / total : null,
      turnout: contestTurnout(g),
      gaps: g.casillas_source_zero + g.casillas_annulled,
    };
  });
  const tbody = $("#contest-table tbody");
  const sw = (ci) => `<span class="sw" data-bg="${D.colors[ci]}"></span>`;
  const draw = () => {
    tbody.innerHTML = rows.map((r) => `<tr data-gid="${r.gid}">
      <th scope="row"><button type="button" class="row-link">${r.name}</button></th>
      <td>${r.w != null ? `<span class="cand">${sw(r.w)}${r.winner}</span>` : r.winner}</td>
      <td class="num">${fmt(r.wv)}</td>
      <td>${r.r != null ? `<span class="cand">${sw(r.r)}${r.runner}</span>` : "—"}</td>
      <td class="num">${r.margin == null ? "—" : (r.margin * 100).toFixed(1) + " pts"}</td>
      <td class="num">${pct(r.turnout)}</td>
      <td class="num">${r.gaps || ""}</td></tr>`).join("");
  };
  let key = "name", dir = 1;
  const sort = () => rows.sort((a, b) => {
    const x = a[key], y = b[key];
    return (typeof x === "string" ? x.localeCompare(y, "es") : (x ?? -1) - (y ?? -1)) * dir;
  });
  document.querySelectorAll("#contest-table th button").forEach((btn) => btn.addEventListener("click", () => {
    const k = btn.dataset.sort;
    dir = key === k ? -dir : (["name", "winner", "runner"].includes(k) ? 1 : -1);
    key = k;
    document.querySelectorAll("#contest-table th").forEach((th) => th.removeAttribute("aria-sort"));
    btn.parentElement.setAttribute("aria-sort", dir > 0 ? "ascending" : "descending");
    sort(); draw();
  }));
  const go = (tr) => { selectContest(tr.dataset.gid); $("#sheet").scrollIntoView({ behavior: reduced() ? "auto" : "smooth" }); };
  tbody.addEventListener("click", (e) => { const tr = e.target.closest("tr"); if (tr) go(tr); });
  sort(); draw();
  $('#contest-table th button[data-sort="name"]').parentElement.setAttribute("aria-sort", "ascending");
}

// ================================================================== arranque

function measureHead() {
  const h = $(".sheet-head").getBoundingClientRect().height;
  document.documentElement.style.setProperty("--head-h", Math.round(h) + "px");
}

async function start() {
  measureHead();
  try {
    const r = await fetch(url(`data/${SHEET}.json`));
    if (!r.ok) throw new Error("HTTP " + r.status);
    D = sanitize(await r.json());
  } catch (err) {
    console.error("[datos]", err);
    $("#map-status").textContent = "No se pudieron cargar los datos. Recarga la página.";
    return;
  }
  blocs = buildBlocs(D);
  sectionList = Object.entries(D.sections);
  const byName = (a, b) => a[1].name.localeCompare(b[1].name, "es", { numeric: true });
  contestList = Object.entries(D.contests).sort(byName);
  munList = Object.entries(D.municipalities).sort(byName);
  new ResizeObserver(() => { measureHead(); if (map) map.resize(); }).observe($(".sheet-head"));
  initControls();
  initSearch();
  initTable();
  renderState();
  initMap();
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    map.setStyle(baseStyle());
    map.once("style.load", () => {
      applyMode(); applyStatusLayers();
      if (state.selected) selectSection(state.selected, { fly: false });
      else if (state.contest) selectContest(state.contest, { fly: false });
    });
  });
}

start();
