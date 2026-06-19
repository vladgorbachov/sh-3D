"use strict";

let topsideGroup;
let structuresGroup;
let propulsionGroup;

const TOPSIDE_FACE_MAT = {
  color: 0x8b9a6b, metalness: 0.15, roughness: 0.8,
  transparent: true, opacity: 0.78, side: THREE.DoubleSide
};
const TOPSIDE_EDGE_MAT = { color: 0xa8b88a };
const PROPULSION_MAT = {
  color: 0x6c757d, metalness: 0.35, roughness: 0.65, side: THREE.DoubleSide
};
const MOONPOOL_MAT = { color: 0x2a9d8f };

/**
 * Place an axis-aligned box by world min/max corners.
 * @param {THREE.Group} group
 * @param {number} x0
 * @param {number} x1
 * @param {number} y0
 * @param {number} y1
 * @param {number} z0
 * @param {number} z1
 * @param {THREE.Material} mat
 * @returns {THREE.Mesh|undefined}
 */
function addBox(group, x0, x1, y0, y1, z0, z1, mat) {
  const w = x1 - x0;
  const h = y1 - y0;
  const d = z1 - z0;
  if (w <= 0 || h <= 0 || d <= 0) return undefined;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  group.add(mesh);
  return mesh;
}

function topsideMaterial() {
  return new THREE.MeshStandardMaterial(TOPSIDE_FACE_MAT);
}

function propulsionMaterial() {
  return new THREE.MeshStandardMaterial(PROPULSION_MAT);
}

function addEdges(group, mesh) {
  if (!mesh) return;
  group.add(new THREE.LineSegments(
    new THREE.EdgesGeometry(mesh.geometry),
    new THREE.LineBasicMaterial(TOPSIDE_EDGE_MAT)
  ));
}

/**
 * Interpolate house half-beam between main deck and wheelhouse top.
 * @param {number} zMid
 * @param {number} zBot
 * @param {number} zTop
 * @param {number} beamA
 * @param {number} beamTop
 * @returns {number}
 */
function houseHalfBeamAt(zMid, zBot, zTop, beamA, beamTop) {
  const t = (zMid - zBot) / (zTop - zBot);
  return (beamA / 2) + t * ((beamTop / 2) - (beamA / 2));
}

function buildHouse(group) {
  const h = TOPSIDE.house;
  const mainDeck = HULL.decks.upper_deck;
  const mat = topsideMaterial();
  const levels = [
    { z0: mainDeck, z1: h.deck_z.a },
    { z0: h.deck_z.a, z1: h.deck_z.b },
    { z0: h.deck_z.b, z1: h.deck_z.c },
    { z0: h.deck_z.c, z1: h.deck_z.nav_bridge },
    { z0: h.deck_z.nav_bridge, z1: h.deck_z.top }
  ];

  for (const lvl of levels) {
    const zMid = (lvl.z0 + lvl.z1) / 2;
    const halfBeam = houseHalfBeamAt(
      zMid, mainDeck, h.deck_z.top, h.beam_a, h.beam_wheelhouse
    );
    addEdges(group, addBox(group, h.x0, h.x1, -halfBeam, halfBeam, lvl.z0, lvl.z1, mat));
  }

  const mastX = (h.x0 + h.x1) / 2;
  const mastR = 0.4;
  addEdges(group, addBox(
    group, mastX - mastR, mastX + mastR, -mastR, mastR,
    h.deck_z.top, h.mast_top_z, mat
  ));
}

function buildSduTower(group) {
  const sdu = TOPSIDE.sdu_tower;
  const mp = TOPSIDE.moonpool;
  const mainDeck = HULL.decks.upper_deck;
  const [dx, dy] = sdu.footprint;
  const hx = dx / 2;
  const hy = dy / 2;
  const x = sdu.x;
  const mat = topsideMaterial();
  const pillarT = 0.35;

  const corners = [
    [x - hx, -hy], [x - hx, hy], [x + hx, -hy], [x + hx, hy]
  ];
  for (const [cx, cy] of corners) {
    addEdges(group, addBox(
      group, cx - pillarT / 2, cx + pillarT / 2,
      cy - pillarT / 2, cy + pillarT / 2,
      sdu.base_z, sdu.top_z, mat
    ));
  }

  const frameGeo = new THREE.BoxGeometry(dx, dy, sdu.top_z - sdu.base_z);
  const frame = new THREE.LineSegments(
    new THREE.EdgesGeometry(frameGeo),
    new THREE.LineBasicMaterial(TOPSIDE_EDGE_MAT)
  );
  frame.position.set(x, 0, (sdu.base_z + sdu.top_z) / 2);
  group.add(frame);

  const funnelH = sdu.base_z - mainDeck;
  const funnel = new THREE.Mesh(
    new THREE.ConeGeometry(Math.min(dx, dy) * 0.35, funnelH, 8),
    mat
  );
  funnel.rotation.x = Math.PI;
  funnel.position.set(x, 0, sdu.base_z - funnelH / 2);
  group.add(funnel);

  const [mx, my] = mp.size;
  const outlinePts = [
    new THREE.Vector3(mp.x - mx / 2, -my / 2, mainDeck),
    new THREE.Vector3(mp.x + mx / 2, -my / 2, mainDeck),
    new THREE.Vector3(mp.x + mx / 2, my / 2, mainDeck),
    new THREE.Vector3(mp.x - mx / 2, my / 2, mainDeck),
    new THREE.Vector3(mp.x - mx / 2, -my / 2, mainDeck)
  ];
  group.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(outlinePts),
    new THREE.LineBasicMaterial(MOONPOOL_MAT)
  ));
}

function buildExcavators(group) {
  const mat = topsideMaterial();
  const pedestalR = 1.2;
  const boomR = 0.45;
  const sduX = TOPSIDE.sdu_tower.x;

  for (const ex of TOPSIDE.excavators) {
    // TODO: TOPSIDE excavators lack Y (athwartships) position — placed on CL until data supplied.
    const y = 0;

    addEdges(group, addBox(
      group,
      ex.x - pedestalR, ex.x + pedestalR,
      y - pedestalR, y + pedestalR,
      ex.pedestal_z, ex.pivot_z, mat
    ));

    const pivot = new THREE.Vector3(ex.x, y, ex.pivot_z);
    const tip = new THREE.Vector3(sduX, y, ex.reach_top_z);
    const mid = new THREE.Vector3().addVectors(pivot, tip).multiplyScalar(0.5);

    addBoomSegment(group, pivot, mid, boomR, mat);
    addBoomSegment(group, mid, tip, boomR * 0.85, mat);
  }
}

/**
 * Cylinder between two points (boom segment).
 * @param {THREE.Group} group
 * @param {THREE.Vector3} a
 * @param {THREE.Vector3} b
 * @param {number} radius
 * @param {THREE.Material} mat
 */
function addBoomSegment(group, a, b, radius, mat) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  if (len <= 0) return;
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 6), mat);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.normalize()
  );
  group.add(mesh);
}

function buildHoppers(group) {
  const hop = TOPSIDE.hoppers;
  const mainDeck = HULL.decks.upper_deck;
  const mat = topsideMaterial();

  addEdges(group, addBox(
    group, hop.x0, hop.x1, hop.y_inner, hop.y_outer, mainDeck, hop.top_z, mat
  ));
  addEdges(group, addBox(
    group, hop.x0, hop.x1, -hop.y_outer, -hop.y_inner, mainDeck, hop.top_z, mat
  ));
}

function buildMainProps(group) {
  const mat = propulsionMaterial();
  for (const p of TOPSIDE.propulsion.main_props) {
    const r = p.diameter / 2;
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r, 10), mat);
    mesh.rotation.z = Math.PI / 2;
    mesh.position.set(p.x, p.y, p.z);
    group.add(mesh);
  }
}

function buildAzimuthPods(group) {
  const mat = new THREE.LineBasicMaterial({ color: PROPULSION_MAT.color });
  for (const pod of TOPSIDE.propulsion.azimuth) {
    // TODO: azimuth pod radius/length not in TOPSIDE — marker from pod.z to baseline only.
    const pts = [
      new THREE.Vector3(pod.x, pod.y, pod.z),
      new THREE.Vector3(pod.x, pod.y, 0)
    ];
    group.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      mat
    ));
  }
}

function buildBowThruster(group) {
  const bt = TOPSIDE.propulsion.bow_thruster;
  const mat = propulsionMaterial();
  const r = bt.diameter / 2;
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(r, r, bt.diameter, 8),
    mat
  );
  mesh.rotation.x = Math.PI / 2;
  mesh.position.set(bt.x, bt.y, bt.z);
  group.add(mesh);
}

function buildPropulsion(parent) {
  propulsionGroup = new THREE.Group();
  propulsionGroup.name = "propulsion";
  buildMainProps(propulsionGroup);
  buildAzimuthPods(propulsionGroup);
  buildBowThruster(propulsionGroup);
  parent.add(propulsionGroup);
}

function buildStructures(parent) {
  structuresGroup = new THREE.Group();
  structuresGroup.name = "structures";
  buildHouse(structuresGroup);
  buildSduTower(structuresGroup);
  buildExcavators(structuresGroup);
  buildHoppers(structuresGroup);
  parent.add(structuresGroup);
}

function buildTopside() {
  topsideGroup = new THREE.Group();
  topsideGroup.name = "topside";
  buildStructures(topsideGroup);
  buildPropulsion(topsideGroup);
  scene.add(topsideGroup);
}
