"use strict";

const HULL_STATION_STEP = 0.5; // metres between loft stations (finer for rounded sections)

let hullMesh;
let bulbMesh;
const rulerTargets = [];   // meshes the ruler can pick
let hullCorners = [];      // snap points for the ruler

const HULL_FACE_MAT = {
  color: 0x3d5a80, metalness: 0.1, roughness: 0.85,
  transparent: true, opacity: 0.30, side: THREE.DoubleSide
};
const HULL_EDGE_MAT = { color: 0x98c1d9 };
const BULB_FACE_MAT = {
  color: 0x4a6fa5, metalness: 0.1, roughness: 0.85,
  transparent: true, opacity: 0.35, side: THREE.DoubleSide
};

/**
 * Linear interpolation on a sorted [x, value] polyline.
 * @param {number[][]} table
 * @param {number} x
 * @returns {number}
 */
function interp1D(table, x) {
  if (x <= table[0][0]) return table[0][1];
  const last = table[table.length - 1];
  if (x >= last[0]) return last[1];
  for (let i = 0; i < table.length - 1; i++) {
    const x0 = table[i][0];
    const y0 = table[i][1];
    const x1 = table[i + 1][0];
    const y1 = table[i + 1][1];
    if (x <= x1) {
      const t = (x - x0) / (x1 - x0);
      return y0 + t * (y1 - y0);
    }
  }
  return last[1];
}

/**
 * Sample loft stations along [0, loa].
 * @returns {{ x: number, hb: number, keelZ: number, deckZ: number }[]}
 */
function buildStations() {
  const loa = HULL.principal.loa;
  const stations = [];
  for (let x = 0; x <= loa; x += HULL_STATION_STEP) {
    stations.push({
      x,
      hb: interp1D(HULL.halfBeam, x),
      keelZ: interp1D(HULL.keel, x),
      deckZ: interp1D(HULL.sheer, x)
    });
  }
  const tail = stations[stations.length - 1];
  if (tail.x < loa) {
    stations.push({
      x: loa,
      hb: interp1D(HULL.halfBeam, loa),
      keelZ: interp1D(HULL.keel, loa),
      deckZ: interp1D(HULL.sheer, loa)
    });
  }
  return stations;
}

/**
 * Starboard-half profile with a fixed point count for every station.
 * @param {number} hb
 * @param {number} keelZ
 * @param {number} deckZ
 * @returns {number[][]}
 */
function buildStbdHalfProfile(hb, keelZ, deckZ) {
  const { bilge_radius: R, deck_edge_radius: Rd, arc_segments: nArc } = HULL.section;
  const pts = [];

  pts.push([0, keelZ]);
  pts.push([hb > R ? hb - R : 0, keelZ]);

  let cx;
  let cz;
  let radius;
  if (hb > R) {
    cx = hb - R;
    cz = keelZ + R;
    radius = R;
  } else {
    cx = 0;
    cz = keelZ + hb;
    radius = hb;
  }
  for (let i = 0; i <= nArc; i++) {
    const t = i / nArc;
    const ang = -Math.PI / 2 + t * (Math.PI / 2);
    pts.push([cx + radius * Math.cos(ang), cz + radius * Math.sin(ang)]);
  }

  pts.push([hb, deckZ - Rd]);

  for (let i = 0; i <= nArc; i++) {
    const t = i / nArc;
    const ang = t * (Math.PI / 2);
    pts.push([hb - Rd + Rd * Math.cos(ang), deckZ - Rd + Rd * Math.sin(ang)]);
  }

  pts.push([0, deckZ]);
  return pts;
}

/**
 * Closed (Y,Z) section loop mirrored to port; converted to world X station.
 * @param {{ x: number, hb: number, keelZ: number, deckZ: number }} st
 * @returns {THREE.Vector3[]}
 */
function buildSectionProfile(st) {
  const stbd = buildStbdHalfProfile(st.hb, st.keelZ, st.deckZ);
  const loop = stbd.slice();
  for (let i = stbd.length - 2; i >= 1; i--) {
    loop.push([-stbd[i][0], stbd[i][1]]);
  }
  return loop.map(([y, z]) => new THREE.Vector3(st.x, y, z));
}

/**
 * Fan-triangulate a cap polygon; outward normal along +X when isBow, else -X.
 * @param {number[]} indices
 * @param {number} base
 * @param {THREE.Vector3[]} ring
 * @param {boolean} isBow
 */
function triangulateCap(indices, base, ring, isBow) {
  const n = ring.length;
  if (n < 3) return;
  const center = new THREE.Vector3();
  ring.forEach((v) => center.add(v));
  center.divideScalar(n);
  const ci = base + n;
  for (let j = 0; j < n; j++) {
    const j1 = (j + 1) % n;
    if (isBow) {
      indices.push(ci, base + j, base + j1);
    } else {
      indices.push(ci, base + j1, base + j);
    }
  }
}

/**
 * Loft a closed hull shell between rounded transverse sections.
 * @param {{ x: number, hb: number, keelZ: number, deckZ: number }[]} stations
 * @returns {THREE.BufferGeometry}
 */
function buildLoftHullGeometry(stations) {
  const profiles = stations.map((st) => buildSectionProfile(st));
  const nSt = profiles.length;
  const nPts = profiles[0].length;
  for (let i = 1; i < nSt; i++) {
    if (profiles[i].length !== nPts) {
      throw new Error(`Section vertex count mismatch at station ${i}`);
    }
  }

  const positions = [];
  const indices = [];

  for (let i = 0; i < nSt; i++) {
    profiles[i].forEach((v) => positions.push(v.x, v.y, v.z));
  }

  for (let i = 0; i < nSt - 1; i++) {
    const row0 = i * nPts;
    const row1 = (i + 1) * nPts;
    for (let j = 0; j < nPts; j++) {
      const j1 = (j + 1) % nPts;
      const a = row0 + j;
      const b = row0 + j1;
      const c = row1 + j1;
      const d = row1 + j;
      indices.push(a, b, c);
      indices.push(a, c, d);
    }
  }

  const sternBase = 0;
  const bowBase = (nSt - 1) * nPts;
  const sternCenter = profiles[0].reduce(
    (acc, v) => acc.add(v.clone()), new THREE.Vector3()
  ).divideScalar(nPts);
  const bowCenter = profiles[nSt - 1].reduce(
    (acc, v) => acc.add(v.clone()), new THREE.Vector3()
  ).divideScalar(nPts);
  positions.push(sternCenter.x, sternCenter.y, sternCenter.z);
  positions.push(bowCenter.x, bowCenter.y, bowCenter.z);

  triangulateCap(indices, sternBase, profiles[0], false);
  triangulateCap(indices, bowBase, profiles[nSt - 1], true);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Optional schematic bulbous bow (separate mesh, low-poly lower hemisphere).
 * @returns {THREE.Mesh}
 */
function buildBulbMesh() {
  const b = HULL.bulb;
  const geo = new THREE.SphereGeometry(
    b.radius, 10, 8,
    0, Math.PI * 2,
    Math.PI / 2, Math.PI / 2
  );
  geo.scale(b.length / (2 * b.radius), 1, 1);
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial(BULB_FACE_MAT));
  mesh.position.set(b.x, 0, b.z);
  mesh.name = "bulbousBow";
  return mesh;
}

/**
 * Snap targets from section profiles and documented L/B/D extremes.
 * @param {{ x: number, hb: number, keelZ: number, deckZ: number }[]} stations
 * @returns {THREE.Vector3[]}
 */
function buildHullSnapPoints(stations) {
  const seen = new Set();
  const points = [];

  function add(v) {
    const key = `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`;
    if (seen.has(key)) return;
    seen.add(key);
    points.push(v.clone());
  }

  for (const st of stations) {
    buildSectionProfile(st).forEach(add);
  }

  const loa = HULL.principal.loa;
  const maxHb = HULL.halfBeam.reduce((m, row) => Math.max(m, row[1]), 0);
  const midSt = stations.reduce(
    (best, st) => (st.hb > best.hb ? st : best),
    stations[0]
  );
  const { bilge_radius: R, deck_edge_radius: Rd } = HULL.section;
  const sideY = maxHb;
  const bottomZ = 0;
  const deckZ = HULL.decks.upper_deck;

  add(new THREE.Vector3(0, 0, interp1D(HULL.keel, 0)));
  add(new THREE.Vector3(loa, 0, interp1D(HULL.keel, loa)));
  add(new THREE.Vector3(0, 0, deckZ));
  add(new THREE.Vector3(loa, 0, deckZ));
  add(new THREE.Vector3(midSt.x, -sideY, bottomZ));
  add(new THREE.Vector3(midSt.x, sideY, bottomZ));
  add(new THREE.Vector3(midSt.x, -sideY, deckZ));
  add(new THREE.Vector3(midSt.x, sideY, deckZ));
  add(new THREE.Vector3(midSt.x, -(sideY - R), bottomZ));
  add(new THREE.Vector3(midSt.x, sideY - R, bottomZ));
  add(new THREE.Vector3(midSt.x, -sideY, deckZ - Rd));
  add(new THREE.Vector3(midSt.x, sideY, deckZ - Rd));
  add(new THREE.Vector3(midSt.x, 0, bottomZ));
  add(new THREE.Vector3(midSt.x, 0, deckZ));
  add(new THREE.Vector3(0, 0, bottomZ));
  add(new THREE.Vector3(loa, 0, bottomZ));

  return points;
}

function addHullEdges(geo) {
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo),
    new THREE.LineBasicMaterial(HULL_EDGE_MAT)
  );
  scene.add(edges);
}

// --- Stage-1 lofted hull from HULL data ------------------------------------
function buildHull() {
  const stations = buildStations();
  const geo = buildLoftHullGeometry(stations);

  hullMesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial(HULL_FACE_MAT));
  scene.add(hullMesh);
  addHullEdges(geo);

  rulerTargets.push(hullMesh);

  bulbMesh = buildBulbMesh();
  scene.add(bulbMesh);
  addHullEdges(bulbMesh.geometry);
  rulerTargets.push(bulbMesh);

  hullCorners = buildHullSnapPoints(stations);

  addDeckFootprintOutline(HULL.decks.upper_deck, 0xe0fbfc, "deckOutline");
}
