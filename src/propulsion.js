"use strict";

const PROPULSION_FACE_MAT = {
  color: 0x4a5c6a, metalness: 0.35, roughness: 0.7,
  transparent: true, opacity: 0.85, side: THREE.DoubleSide
};

const BLADE_RADIAL_STEPS = 10;
const BLADE_CHORD_STEPS = 8;
const RUDDER_Z_STEPS = 12;
const RUDDER_FOIL_STEPS = 10;

/**
 * Y positions mirrored at +-shaft_y for paired underwater units.
 * @param {number} count
 * @param {number} shaftY
 * @returns {number[]}
 */
function mirroredShaftY(count, shaftY) {
  const positions = [];
  for (let i = 0; i < count; i++) {
    const sign = i % 2 === 0 ? -1 : 1;
    positions.push(sign * shaftY);
  }
  return positions;
}

/**
 * @param {number} a
 * @param {number} b
 * @param {number} t
 * @returns {number}
 */
function lerp(a, b, t) {
  return a + t * (b - a);
}

/**
 * @param {number} deg
 * @returns {number}
 */
function degToRad(deg) {
  return (deg * Math.PI) / 180;
}

function propulsionMaterial() {
  return new THREE.MeshStandardMaterial(PROPULSION_FACE_MAT);
}

/**
 * Normalised symmetric foil thickness (0 at LE/TE, max near quarter-chord).
 * @param {number} c - chord fraction 0..1
 * @returns {number}
 */
function foilThicknessNorm(c) {
  return 0.2969 * Math.sqrt(c)
    - 0.1260 * c
    - 0.3516 * c * c
    + 0.2843 * c * c * c
    - 0.1015 * c * c * c * c;
}

/**
 * Cylinder with its axis along +X.
 * @param {THREE.Group} group
 * @param {number} x0
 * @param {number} x1
 * @param {number} y
 * @param {number} z
 * @param {number} diameter
 * @param {THREE.Material} mat
 */
function addCylinderAlongX(group, x0, x1, y, z, diameter, mat) {
  const len = x1 - x0;
  if (len <= 0) return;
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(diameter / 2, diameter / 2, len, 16),
    mat
  );
  mesh.rotation.z = Math.PI / 2;
  mesh.position.set((x0 + x1) / 2, y, z);
  group.add(mesh);
}

/**
 * Cylinder with its axis along +Z.
 * @param {THREE.Group} group
 * @param {number} x
 * @param {number} y
 * @param {number} z0
 * @param {number} z1
 * @param {number} diameter
 * @param {THREE.Material} mat
 */
function addCylinderAlongZ(group, x, y, z0, z1, diameter, mat) {
  const len = z1 - z0;
  if (len <= 0) return;
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(diameter / 2, diameter / 2, len, 16),
    mat
  );
  mesh.position.set(x, y, (z0 + z1) / 2);
  group.add(mesh);
}

/**
 * Triangulate a regular grid of vertices (rows x cols).
 * @param {number} rows
 * @param {number} cols
 * @returns {number[]}
 */
function gridIndices(rows, cols) {
  const idx = [];
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = r * cols + c;
      const b = a + 1;
      const d = a + cols;
      const e = d + 1;
      idx.push(a, d, b, b, d, e);
    }
  }
  return idx;
}

/**
 * CPP boss cylinder plus rounded aft cap.
 * @param {THREE.Group} group
 * @param {number} x
 * @param {number} y
 * @param {number} z
 * @param {object} prop
 * @param {THREE.Material} mat
 */
function buildPropellerBoss(group, x, y, z, prop, mat) {
  const hubR = prop.hub_d / 2;
  const hubX0 = x - prop.hub_len / 2;
  const hubX1 = x + prop.hub_len / 2;
  addCylinderAlongX(group, hubX0, hubX1, y, z, prop.hub_d, mat);

  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(hubR, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    mat
  );
  cap.rotation.z = Math.PI / 2;
  cap.rotation.y = Math.PI;
  cap.position.set(hubX0, y, z);
  cap.scale.set(prop.hub_cap_len / hubR, 1, 1);
  group.add(cap);
}

/**
 * Single curved, skewed, raked, twisted propeller blade (local +Y radial).
 * @param {object} prop
 * @returns {THREE.BufferGeometry}
 */
function buildBladeGeometry(prop) {
  const hubR = prop.hub_d / 2;
  const tipR = prop.diameter / 2;
  const span = tipR - hubR;
  if (span <= 0) return new THREE.BufferGeometry();

  const skewTan = Math.tan(degToRad(prop.skew_deg));
  const rakeTan = Math.tan(degToRad(prop.rake_deg));
  const pitch = prop.pitch_ratio * prop.diameter;
  const thickScale = prop.hub_d / prop.diameter;

  const rows = BLADE_RADIAL_STEPS + 1;
  const cols = (BLADE_CHORD_STEPS + 1) * 2;
  const positions = new Float32Array(rows * cols * 3);

  let vi = 0;
  for (let ri = 0; ri <= BLADE_RADIAL_STEPS; ri++) {
    const t = ri / BLADE_RADIAL_STEPS;
    const r = hubR + t * span;
    const chord = lerp(prop.root_chord, prop.tip_chord, t);
    const twist = Math.atan2(pitch, 2 * Math.PI * r);
    const skew = r * skewTan;
    const rake = r * rakeTan;
    const maxThick = chord * thickScale;

    for (let ci = 0; ci <= BLADE_CHORD_STEPS; ci++) {
      const c = ci / BLADE_CHORD_STEPS;
      const yt = maxThick * foilThicknessNorm(c);
      const chordPos = (c - 0.5) * chord;

      for (const sign of [-1, 1]) {
        const localY = r + sign * yt * Math.cos(twist);
        const localZ = chordPos * Math.cos(twist) + skew + sign * yt * Math.sin(twist);
        const localX = rake + chordPos * Math.sin(twist) * 0.5;
        positions[vi++] = localX;
        positions[vi++] = localY;
        positions[vi++] = localZ;
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setIndex(gridIndices(rows, cols));
  geo.computeVertexNormals();
  return geo;
}

/**
 * CPP propeller with boss, cap and lofted blades on one shaft line.
 * @param {THREE.Group} group
 * @param {number} y
 * @param {THREE.Material} mat
 */
function buildPropellerAt(group, y, mat) {
  const prop = PROPULSION.propellers;
  const z = PROPULSION.shaft_z;
  const propGroup = new THREE.Group();
  propGroup.position.set(prop.x, y, z);

  buildPropellerBoss(propGroup, 0, 0, 0, prop, mat);

  const bladeGeo = buildBladeGeometry(prop);
  for (let i = 0; i < prop.blades; i++) {
    const blade = new THREE.Mesh(bladeGeo, mat);
    blade.rotation.x = (i / prop.blades) * Math.PI * 2;
    propGroup.add(blade);
  }

  group.add(propGroup);
}

/**
 * Foil-section spade rudder lofted from root to tip chord.
 * @param {object} rud
 * @param {number} y
 * @returns {THREE.BufferGeometry}
 */
function buildRudderFoilGeometry(rud, y) {
  const height = rud.top_z - rud.bottom_z;
  if (height <= 0) return new THREE.BufferGeometry();

  const rows = RUDDER_Z_STEPS + 1;
  const cols = (RUDDER_FOIL_STEPS + 1) * 2;
  const positions = new Float32Array(rows * cols * 3);

  let vi = 0;
  for (let zi = 0; zi <= RUDDER_Z_STEPS; zi++) {
    const tz = zi / RUDDER_Z_STEPS;
    const z = rud.bottom_z + tz * height;
    const chord = lerp(rud.tip_chord, rud.root_chord, tz);
    const xLe = rud.x;

    for (let fi = 0; fi <= RUDDER_FOIL_STEPS; fi++) {
      const fc = fi / RUDDER_FOIL_STEPS;
      const x = xLe + fc * chord;
      const yt = rud.max_thickness * foilThicknessNorm(fc);

      for (const sign of [-1, 1]) {
        positions[vi++] = x;
        positions[vi++] = y + sign * yt;
        positions[vi++] = z;
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setIndex(gridIndices(rows, cols));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Spade rudder with foil loft and stock cylinder.
 * @param {THREE.Group} group
 * @param {number} y
 * @param {THREE.Material} mat
 */
function buildRudderAt(group, y, mat) {
  const rud = PROPULSION.rudders;
  group.add(new THREE.Mesh(buildRudderFoilGeometry(rud, y), mat));

  const stockX = rud.x + rud.root_chord / 4;
  addCylinderAlongZ(group, stockX, y, rud.top_z, rud.stock_top_z, rud.stock_d, mat);
}

/**
 * Stern tube cylinder with forward fairing cone.
 * @param {THREE.Group} group
 * @param {number} y
 * @param {THREE.Material} mat
 */
function buildSternTubeAt(group, y, mat) {
  const tube = PROPULSION.stern_tubes;
  const z = PROPULSION.shaft_z;
  const radius = tube.diameter / 2;

  addCylinderAlongX(group, tube.x_aft, tube.x_fwd, y, z, tube.diameter, mat);

  if (tube.fairing_cone) {
    const fairingLen = tube.diameter;
    const cone = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 2, radius, fairingLen, 16),
      mat
    );
    cone.rotation.z = Math.PI / 2;
    cone.position.set(tube.x_fwd + fairingLen / 2, y, z);
    group.add(cone);
  }
}

/**
 * Centreline skeg fin between the shaft lines.
 * @param {THREE.Group} group
 * @param {THREE.Material} mat
 */
function buildSkeg(group, mat) {
  const skeg = PROPULSION.skeg;
  const hy = skeg.thickness / 2;
  const w = skeg.x_fwd - skeg.x_aft;
  const h = skeg.top_z - skeg.bottom_z;
  if (w <= 0 || h <= 0) return;

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, skeg.thickness, h),
    mat
  );
  mesh.position.set(
    (skeg.x_aft + skeg.x_fwd) / 2,
    skeg.y,
    (skeg.bottom_z + skeg.top_z) / 2
  );
  group.add(mesh);
}

/**
 * Build underwater stern propulsion into the propulsion group.
 * @param {THREE.Group} group
 */
function buildPropulsion(group) {
  const mat = propulsionMaterial();
  const shaftY = PROPULSION.shaft_y;

  for (const y of mirroredShaftY(PROPULSION.propellers.count, shaftY)) {
    buildPropellerAt(group, y, mat);
  }
  for (const y of mirroredShaftY(PROPULSION.rudders.count, shaftY)) {
    buildRudderAt(group, y, mat);
  }
  for (const y of mirroredShaftY(PROPULSION.stern_tubes.count, shaftY)) {
    buildSternTubeAt(group, y, mat);
  }
  buildSkeg(group, mat);
}
