"use strict";

const HULL_STATION_STEP = 1.0; // metres between loft stations
const STEM_HALF_BEAM_EPS = 0.05; // metres: section collapses to centreline stem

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
 * Four corners of a transverse section (port bottom, stbd bottom, stbd deck, port deck).
 * Collapses to the centreline stem when half-beam is near zero.
 * @param {{ x: number, hb: number, keelZ: number, deckZ: number }} st
 * @returns {THREE.Vector3[]}
 */
function stationVerts(st) {
  const { x, hb, keelZ, deckZ } = st;
  if (hb <= STEM_HALF_BEAM_EPS) {
    const keel = new THREE.Vector3(x, 0, keelZ);
    const deck = new THREE.Vector3(x, 0, deckZ);
    return [keel, keel, deck, deck];
  }
  return [
    new THREE.Vector3(x, -hb, keelZ),
    new THREE.Vector3(x, hb, keelZ),
    new THREE.Vector3(x, hb, deckZ),
    new THREE.Vector3(x, -hb, deckZ)
  ];
}

/**
 * Loft a closed hull shell between transverse sections.
 * @param {{ x: number, hb: number, keelZ: number, deckZ: number }[]} stations
 * @returns {THREE.BufferGeometry}
 */
function buildLoftHullGeometry(stations) {
  const positions = [];
  const indices = [];
  const vertsPerStation = 4;

  for (let i = 0; i < stations.length; i++) {
    stationVerts(stations[i]).forEach((v) => {
      positions.push(v.x, v.y, v.z);
    });
  }

  function vi(station, corner) {
    return station * vertsPerStation + corner;
  }

  for (let i = 0; i < stations.length - 1; i++) {
    const i0 = i;
    const i1 = i + 1;
    // Bottom (keel surface)
    indices.push(vi(i0, 0), vi(i1, 1), vi(i1, 0));
    indices.push(vi(i0, 0), vi(i0, 1), vi(i1, 1));
    // Deck (flat top)
    indices.push(vi(i0, 3), vi(i0, 2), vi(i1, 2));
    indices.push(vi(i0, 3), vi(i1, 2), vi(i1, 3));
    // Port side
    indices.push(vi(i0, 0), vi(i0, 3), vi(i1, 3));
    indices.push(vi(i0, 0), vi(i1, 3), vi(i1, 0));
    // Starboard side
    indices.push(vi(i0, 1), vi(i1, 1), vi(i1, 2));
    indices.push(vi(i0, 1), vi(i1, 2), vi(i0, 2));
  }

  // Stern cap (x = 0)
  indices.push(vi(0, 0), vi(0, 3), vi(0, 2));
  indices.push(vi(0, 0), vi(0, 2), vi(0, 1));

  // Bow cap (x = loa)
  const last = stations.length - 1;
  indices.push(vi(last, 0), vi(last, 1), vi(last, 2));
  indices.push(vi(last, 0), vi(last, 2), vi(last, 3));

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
 * Snap targets: section corners plus overall L/B/D extremes from HULL data.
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
    stationVerts(st).forEach(add);
  }

  const loa = HULL.principal.loa;
  const maxHb = HULL.halfBeam.reduce((m, row) => Math.max(m, row[1]), 0);
  const midSt = stations.reduce(
    (best, st) => (st.hb > best.hb ? st : best),
    stations[0]
  );

  add(new THREE.Vector3(0, 0, interp1D(HULL.keel, 0)));
  add(new THREE.Vector3(loa, 0, interp1D(HULL.keel, loa)));
  add(new THREE.Vector3(0, 0, HULL.decks.upper_deck));
  add(new THREE.Vector3(loa, 0, HULL.decks.upper_deck));
  add(new THREE.Vector3(midSt.x, -maxHb, 0));
  add(new THREE.Vector3(midSt.x, maxHb, 0));
  add(new THREE.Vector3(midSt.x, -maxHb, HULL.decks.upper_deck));
  add(new THREE.Vector3(midSt.x, maxHb, HULL.decks.upper_deck));
  add(new THREE.Vector3(midSt.x, 0, 0));
  add(new THREE.Vector3(midSt.x, 0, HULL.decks.upper_deck));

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
