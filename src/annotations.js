"use strict";

let waterlineGroup;
let deckPlanesGroup;
let gridGroup;

const PLANE_MARGIN = 6; // metres beyond hull footprint for reference planes

/**
 * Max half-beam from HULL polyline (for plane span and marker extent).
 * @returns {number}
 */
function hullMaxHalfBeam() {
  return HULL.halfBeam.reduce((m, row) => Math.max(m, row[1]), 0);
}

// --- Waterline plane (summer draft) ----------------------------------------
function buildWaterline() {
  waterlineGroup = new THREE.Group();
  const loa = HULL.principal.loa;
  const beam = HULL.principal.beam;
  const draft = HULL.principal.draft;
  const m = PLANE_MARGIN;
  const geo = new THREE.PlaneGeometry(loa + 2 * m, beam + 2 * m);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x2a9d8f, transparent: true, opacity: 0.18, side: THREE.DoubleSide
  });
  const plane = new THREE.Mesh(geo, mat);
  plane.position.set(loa / 2, 0, draft);
  waterlineGroup.add(plane);
  addRectOutline(draft, 0x2a9d8f, null, waterlineGroup);
  scene.add(waterlineGroup);
}

// --- Deck reference planes from DECKS ---------------------------------------
function buildDeckPlanes() {
  deckPlanesGroup = new THREE.Group();
  const loa = HULL.principal.loa;
  const hullHalfB = hullMaxHalfBeam();
  const acc = TOPSIDE.accommodation.old;

  addDeckPlaneRect(
    DECKS.lower_floor, 0, loa, hullHalfB, 0x3d5a6a, "lower_floor"
  );
  addDeckPlaneRect(
    DECKS.second_deck, 0, loa, hullHalfB, 0x4a6fa5, "second_deck"
  );
  addDeckPlaneRect(DECKS.main, 0, loa, hullHalfB, 0xe0fbfc, "main");

  const accDeckLevels = [
    { z: DECKS.b, color: 0x5c7cfa, name: "b" },
    { z: DECKS.c, color: 0x6b8e7f, name: "c" },
    { z: DECKS.bridge, color: 0x8b9a6b, name: "bridge" },
    { z: DECKS.navigation, color: 0xa8b88a, name: "navigation" }
  ];
  for (const lvl of accDeckLevels) {
    const halfB = accHalfBeamAt(lvl.z, acc);
    addDeckPlaneRect(lvl.z, acc.x0, acc.x1, halfB, lvl.color, lvl.name);
  }

  scene.add(deckPlanesGroup);
}

/**
 * Interpolate accommodation half-beam between main and navigation decks.
 * @param {number} z
 * @param {{ beam_low: number, beam_top: number }} acc
 * @returns {number}
 */
function accHalfBeamAt(z, acc) {
  const zBot = DECKS.main;
  const zTop = DECKS.navigation;
  const t = (z - zBot) / (zTop - zBot);
  return (acc.beam_low / 2) + t * ((acc.beam_top / 2) - (acc.beam_low / 2));
}

/**
 * Semi-transparent deck plane with rectangular outline.
 * @param {number} z
 * @param {number} x0
 * @param {number} x1
 * @param {number} halfBeam
 * @param {number} color
 * @param {string} name
 */
function addDeckPlaneRect(z, x0, x1, halfBeam, color, name) {
  const w = x1 - x0;
  const h = halfBeam * 2;
  if (w <= 0 || h <= 0) return;

  const mat = new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0.12, side: THREE.DoubleSide
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  plane.position.set((x0 + x1) / 2, 0, z);
  plane.name = name;
  deckPlanesGroup.add(plane);

  const pts = [
    new THREE.Vector3(x0, -halfBeam, z),
    new THREE.Vector3(x1, -halfBeam, z),
    new THREE.Vector3(x1, halfBeam, z),
    new THREE.Vector3(x0, halfBeam, z),
    new THREE.Vector3(x0, -halfBeam, z)
  ];
  deckPlanesGroup.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color })
  ));
}

// Rectangle outline at a given Z, spanning the hull footprint
function addRectOutline(z, color, name, parent) {
  const b = hullMaxHalfBeam();
  const loa = HULL.principal.loa;
  const pts = [
    new THREE.Vector3(0, -b, z), new THREE.Vector3(loa, -b, z),
    new THREE.Vector3(loa, b, z), new THREE.Vector3(0, b, z),
    new THREE.Vector3(0, -b, z)
  ];
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: color })
  );
  if (name) line.name = name;
  (parent || scene).add(line);
  return line;
}

/**
 * Deck perimeter outline following half-beam taper at a given Z (for main deck).
 * @param {number} z
 * @param {number} color
 * @param {string|null} name
 * @param {THREE.Object3D} [parent]
 */
function addDeckFootprintOutline(z, color, name, parent) {
  const loa = HULL.principal.loa;
  const pts = [];
  for (let x = 0; x <= loa; x += 1) {
    pts.push(new THREE.Vector3(x, -interp1D(HULL.halfBeam, x), z));
  }
  for (let x = loa; x >= 0; x -= 1) {
    pts.push(new THREE.Vector3(x, interp1D(HULL.halfBeam, x), z));
  }
  pts.push(pts[0].clone());
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: color })
  );
  if (name) line.name = name;
  (parent || scene).add(line);
  return line;
}

// --- AP / FP perpendicular markers -----------------------------------------
function buildPerpendiculars() {
  const b = hullMaxHalfBeam();
  const depth = HULL.principal.depth;
  addVerticalMarker(0, 0xf4a261, "AP", b, depth);
  addVerticalMarker(HULL.principal.lpp, 0xf4a261, "FP", b, depth);
  addLabel("AP\nx=0", new THREE.Vector3(0, b + 4, 0), 0xf4a261);
  addLabel("FP\nx=153.2", new THREE.Vector3(HULL.principal.lpp, b + 4, 0), 0xf4a261);
  addLabel("BOW\nx=162.0", new THREE.Vector3(HULL.principal.loa, 0, depth + 6), 0xe0fbfc);
}

function addVerticalMarker(x, color, name, halfBeam, depth) {
  const pts = [
    new THREE.Vector3(x, -halfBeam, 0),
    new THREE.Vector3(x, -halfBeam, depth + 4)
  ];
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineDashedMaterial({ color: color, dashSize: 1.5, gapSize: 1.0 })
  );
  line.computeLineDistances();
  line.name = name;
  scene.add(line);
}

// --- Metric grid on baseplane (Z = 0) --------------------------------------
function buildGrid() {
  gridGroup = new THREE.Group();
  const xMin = -10, xMax = 180, yMin = -26, yMax = 26, step = 10;
  const mat = new THREE.LineBasicMaterial({ color: 0x21303f });
  const pts = [];
  for (let x = xMin; x <= xMax; x += step) {
    pts.push(new THREE.Vector3(x, yMin, 0), new THREE.Vector3(x, yMax, 0));
  }
  for (let y = yMin; y <= yMax; y += step) {
    pts.push(new THREE.Vector3(xMin, y, 0), new THREE.Vector3(xMax, y, 0));
  }
  gridGroup.add(new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(pts), mat
  ));

  // X station labels every 20 m along CL
  for (let x = 0; x <= 160; x += 20) {
    addLabel(String(x), new THREE.Vector3(x, yMin - 3, 0), 0x6b7a8d, gridGroup);
  }
  scene.add(gridGroup);
}

// --- Axes from origin -------------------------------------------------------
function buildAxes() {
  axisLine(new THREE.Vector3(0, 0, 0), new THREE.Vector3(175, 0, 0), 0xe63946); // X red
  axisLine(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 24, 0), 0x52b788);  // Y green
  axisLine(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 14), 0x4895ef);  // Z blue
  addLabel("X (length, +fwd)", new THREE.Vector3(178, 0, 0), 0xe63946);
  addLabel("Y (beam, +SB)", new THREE.Vector3(0, 27, 0), 0x52b788);
  addLabel("Z (height, +up)", new THREE.Vector3(0, 0, 16), 0x4895ef);
}

function axisLine(a, b, color) {
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([a, b]),
    new THREE.LineBasicMaterial({ color: color })
  );
  scene.add(line);
}

// --- Text sprite labels -----------------------------------------------------
function addLabel(text, pos, color, parent) {
  const lines = text.split("\n");
  const pad = 8, fontPx = 48, lineH = 56;
  const cnv = document.createElement("canvas");
  const ctx = cnv.getContext("2d");
  ctx.font = `bold ${fontPx}px Arial`;
  let w = 0;
  for (const l of lines) w = Math.max(w, ctx.measureText(l).width);
  cnv.width = Math.ceil(w + pad * 2);
  cnv.height = Math.ceil(lineH * lines.length + pad * 2);
  ctx.font = `bold ${fontPx}px Arial`;
  ctx.fillStyle = "#" + color.toString(16).padStart(6, "0");
  ctx.textBaseline = "top";
  lines.forEach((l, i) => ctx.fillText(l, pad, pad + i * lineH));

  const tex = new THREE.CanvasTexture(cnv);
  tex.minFilter = THREE.LinearFilter;
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
  const scale = 0.06; // metres per canvas pixel
  spr.scale.set(cnv.width * scale, cnv.height * scale, 1);
  spr.position.copy(pos);
  (parent || scene).add(spr);
  return spr;
}
