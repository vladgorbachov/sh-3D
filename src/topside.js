"use strict";

let topsideGroup;
let structuresGroup;
let propulsionGroup;

const TOPSIDE_FACE_MAT = {
  color: 0x8b9a6b, metalness: 0.15, roughness: 0.8,
  transparent: true, opacity: 0.78, side: THREE.DoubleSide
};
const HELIDECK_MAT = { color: 0xe0fbfc };
const HOLD_COAMING_MAT = { color: 0x6b8e7f };
const MOONPOOL_MAT = { color: 0x2a9d8f };
const FALL_PIPE_MAT = {
  color: 0x4a6fa5, metalness: 0.1, roughness: 0.85,
  transparent: true, opacity: 0.75, side: THREE.DoubleSide
};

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

/**
 * Interpolate accommodation half-beam between deck levels.
 * @param {number} zMid
 * @param {number} zBot
 * @param {number} zTop
 * @param {number} beamLow
 * @param {number} beamTop
 * @returns {number}
 */
function halfBeamAt(zMid, zBot, zTop, beamLow, beamTop) {
  const t = (zMid - zBot) / (zTop - zBot);
  return (beamLow / 2) + t * ((beamTop / 2) - (beamLow / 2));
}

function buildAccommodationOld(group) {
  const acc = TOPSIDE.accommodation.old;
  const mat = topsideMaterial();
  const zBot = DECKS.main;
  const zTop = DECKS.navigation;
  const levels = [
    { z0: DECKS.main, z1: DECKS.b },
    { z0: DECKS.b, z1: DECKS.c },
    { z0: DECKS.c, z1: DECKS.bridge },
    { z0: DECKS.bridge, z1: DECKS.navigation }
  ];

  for (const lvl of levels) {
    const zMid = (lvl.z0 + lvl.z1) / 2;
    const halfBeam = halfBeamAt(zMid, zBot, zTop, acc.beam_low, acc.beam_top);
    addBox(
      group, acc.x0, acc.x1, -halfBeam, halfBeam, lvl.z0, lvl.z1, mat
    );
  }
}

/**
 * Bridge wings extending outboard from the accommodation block at bridge deck.
 * @param {THREE.Group} group
 */
function buildBridgeWings(group) {
  const acc = TOPSIDE.accommodation.old;
  const wings = acc.bridge_wings;
  const mat = topsideMaterial();
  const zBot = DECKS.main;
  const zTop = DECKS.navigation;
  const halfBlock = halfBeamAt(wings.z, zBot, zTop, acc.beam_low, acc.beam_top);
  const slabZ = wings.z;
  const slabTop = slabZ + acc.beam_top / 20;

  addBox(
    group, wings.x0, wings.x1, -wings.y_out, -halfBlock, slabZ, slabTop, mat
  );
  addBox(
    group, wings.x0, wings.x1, halfBlock, wings.y_out, slabZ, slabTop, mat
  );

  const railMat = new THREE.LineBasicMaterial(HELIDECK_MAT);
  for (const y of [-wings.y_out, wings.y_out]) {
    group.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(wings.x0, y, slabTop),
        new THREE.Vector3(wings.x1, y, slabTop)
      ]),
      railMat
    ));
    for (const x of [wings.x0, wings.x1]) {
      group.add(new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(x, y, slabZ),
          new THREE.Vector3(x, y, slabTop)
        ]),
        railMat
      ));
    }
  }
}

/**
 * Vertical mast on the centreline from base_z to top_z.
 * @param {THREE.Group} group
 * @param {{ x: number, base_z: number, top_z: number }} mast
 * @param {number} halfFoot - square footprint half-width (metres)
 * @param {THREE.Material} mat
 */
function buildMastAt(group, mast, halfFoot, mat) {
  addBox(
    group,
    mast.x - halfFoot, mast.x + halfFoot,
    -halfFoot, halfFoot,
    mast.base_z, mast.top_z,
    mat
  );
}

/**
 * Main and forecastle masts from TOPSIDE.masts.
 * @param {THREE.Group} group
 */
function buildMasts(group) {
  const mat = topsideMaterial();
  const halfFoot = TOPSIDE.accommodation.old.beam_top / 20;
  buildMastAt(group, TOPSIDE.masts.main, halfFoot, mat);
  buildMastAt(group, TOPSIDE.masts.forecastle, halfFoot, mat);
}

function buildAccommodationNew(group) {
  const acc = TOPSIDE.accommodation.new;
  const deckZ = TOPSIDE.main_deck_z;
  const mat = topsideMaterial();
  const halfBeam = acc.beam / 2;

  addBox(
    group, acc.x0, acc.x1, -halfBeam, halfBeam, deckZ, acc.top_z, mat
  );

  if (acc.helideck) {
    const padZ = acc.top_z;
    const outlinePts = [
      new THREE.Vector3(acc.x0, -halfBeam, padZ),
      new THREE.Vector3(acc.x1, -halfBeam, padZ),
      new THREE.Vector3(acc.x1, halfBeam, padZ),
      new THREE.Vector3(acc.x0, halfBeam, padZ),
      new THREE.Vector3(acc.x0, -halfBeam, padZ)
    ];
    group.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(outlinePts),
      new THREE.LineBasicMaterial(HELIDECK_MAT)
    ));
    const cx = (acc.x0 + acc.x1) / 2;
    const r = Math.min(acc.x1 - acc.x0, acc.beam) / 2;
    const circlePts = [];
    for (let i = 0; i <= 24; i++) {
      const ang = (i / 24) * Math.PI * 2;
      circlePts.push(new THREE.Vector3(
        cx + r * Math.cos(ang), r * Math.sin(ang), padZ
      ));
    }
    group.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(circlePts),
      new THREE.LineBasicMaterial(HELIDECK_MAT)
    ));
    addLabel("Winch only", new THREE.Vector3(cx, 0, padZ + 0.5), 0xe0fbfc, group);
  }

  for (const funnel of acc.funnels) {
    const len = funnel.top_z - acc.top_z;
    if (len <= 0) continue;
    const cyl = new THREE.Mesh(
      new THREE.CylinderGeometry(funnel.d / 2, funnel.d / 2, len, 10),
      mat
    );
    cyl.rotation.x = Math.PI / 2;
    cyl.position.set(funnel.x, funnel.y, acc.top_z + len / 2);
    group.add(cyl);
  }
}

function buildFpTower(group) {
  const tower = TOPSIDE.fp_tower;
  const mat = topsideMaterial();
  addBox(
    group,
    tower.x0, tower.x1, -tower.y_half, tower.y_half,
    tower.base_z, tower.top_z, mat
  );
}

/**
 * Rectangular moonpool opening marker on the main deck.
 * @param {THREE.Group} group
 */
function buildMoonpool(group) {
  const mp = TOPSIDE.moonpool;
  const [sx, sy] = mp.size;
  const hx = sx / 2;
  const hy = sy / 2;
  const z = mp.deck_z;
  const pts = [
    new THREE.Vector3(mp.x - hx, mp.y - hy, z),
    new THREE.Vector3(mp.x + hx, mp.y - hy, z),
    new THREE.Vector3(mp.x + hx, mp.y + hy, z),
    new THREE.Vector3(mp.x - hx, mp.y + hy, z),
    new THREE.Vector3(mp.x - hx, mp.y - hy, z)
  ];
  group.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial(MOONPOOL_MAT)
  ));
}

/**
 * Vertical fall-pipe cylinder through the moonpool.
 * @param {THREE.Group} group
 */
function buildFallPipe(group) {
  const pipe = TOPSIDE.fall_pipe;
  const len = pipe.top_z - pipe.bottom_z;
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(pipe.diameter / 2, pipe.diameter / 2, len, 12),
    new THREE.MeshStandardMaterial(FALL_PIPE_MAT)
  );
  mesh.rotation.x = Math.PI / 2;
  mesh.position.set(pipe.x, pipe.y, (pipe.top_z + pipe.bottom_z) / 2);
  group.add(mesh);
}

/**
 * Rectangular coaming ring around a hold opening.
 * @param {THREE.Group} group
 * @param {{ id: number, x0: number, x1: number }} hold
 */
function buildHoldCoaming(group, hold) {
  const deckZ = TOPSIDE.main_deck_z;
  const topZ = TOPSIDE.hold_coaming_z;
  const hy = TOPSIDE.hold_y_half;
  const holdGroup = new THREE.Group();
  holdGroup.name = `hold_${hold.id}`;

  const outlinePts = [
    new THREE.Vector3(hold.x0, -hy, deckZ),
    new THREE.Vector3(hold.x1, -hy, deckZ),
    new THREE.Vector3(hold.x1, hy, deckZ),
    new THREE.Vector3(hold.x0, hy, deckZ),
    new THREE.Vector3(hold.x0, -hy, deckZ)
  ];
  holdGroup.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(outlinePts),
    new THREE.LineBasicMaterial(HOLD_COAMING_MAT)
  ));

  const topOutline = outlinePts.map((p) => new THREE.Vector3(p.x, p.y, topZ));
  topOutline.push(topOutline[0].clone());
  holdGroup.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(topOutline),
    new THREE.LineBasicMaterial(HOLD_COAMING_MAT)
  ));

  const corners = [
    [hold.x0, -hy], [hold.x1, -hy], [hold.x1, hy], [hold.x0, hy]
  ];
  for (const [cx, cy] of corners) {
    holdGroup.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(cx, cy, deckZ),
        new THREE.Vector3(cx, cy, topZ)
      ]),
      new THREE.LineBasicMaterial(HOLD_COAMING_MAT)
    ));
  }

  group.add(holdGroup);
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

function buildExcavators(group) {
  const mat = topsideMaterial();
  const towerCx = (TOPSIDE.fp_tower.x0 + TOPSIDE.fp_tower.x1) / 2;

  for (const ex of TOPSIDE.excavators) {
    const pedestalTop = ex.pedestal_z + ex.pedestal_h;
    const halfFoot = ex.pedestal_h / 2;
    const boomR = ex.pedestal_h / 6;

    addBox(
      group,
      ex.x - halfFoot, ex.x + halfFoot,
      ex.y - halfFoot, ex.y + halfFoot,
      ex.pedestal_z, pedestalTop, mat
    );

    const pivot = new THREE.Vector3(ex.x, ex.y, ex.pivot_z);
    const tip = new THREE.Vector3(towerCx, ex.y, ex.reach_top_z);
    const mid = new THREE.Vector3().addVectors(pivot, tip).multiplyScalar(0.5);

    addBoomSegment(group, pivot, mid, boomR, mat);
    addBoomSegment(group, mid, tip, boomR, mat);
  }
}

function buildAftStructures(group) {
  const mat = topsideMaterial();
  const aft = TOPSIDE.aft;

  for (const pc of aft.pipe_cases) {
    const [dx, dz, dy] = pc.size;
    addBox(
      group,
      pc.x, pc.x + dx,
      pc.y, pc.y + dy,
      pc.base_z, pc.base_z + dz,
      mat
    );
  }

  const crane = aft.heila_crane;
  const pedestalTop = crane.pedestal_z + crane.pedestal_h;
  const halfFoot = crane.pedestal_h / 2;

  addBox(
    group,
    crane.x - halfFoot, crane.x + halfFoot,
    crane.y - halfFoot, crane.y + halfFoot,
    crane.pedestal_z, pedestalTop, mat
  );

  const boomBase = new THREE.Vector3(crane.x, crane.y, pedestalTop);
  const boomTip = new THREE.Vector3(crane.x, crane.y, crane.boom_reach_z);
  addBoomSegment(group, boomBase, boomTip, crane.pedestal_h / 6, mat);
}

function buildStructures(parent) {
  structuresGroup = new THREE.Group();
  structuresGroup.name = "structures";
  buildAccommodationOld(structuresGroup);
  buildBridgeWings(structuresGroup);
  buildAccommodationNew(structuresGroup);
  buildMasts(structuresGroup);
  buildFpTower(structuresGroup);
  buildMoonpool(structuresGroup);
  buildFallPipe(structuresGroup);
  for (const hold of TOPSIDE.holds) {
    buildHoldCoaming(structuresGroup, hold);
  }
  buildExcavators(structuresGroup);
  buildAftStructures(structuresGroup);
  parent.add(structuresGroup);
}

function buildTopside() {
  topsideGroup = new THREE.Group();
  topsideGroup.name = "topside";
  buildStructures(topsideGroup);

  propulsionGroup = new THREE.Group();
  propulsionGroup.name = "propulsion";
  buildPropulsion(propulsionGroup);
  topsideGroup.add(propulsionGroup);

  scene.add(topsideGroup);
}
