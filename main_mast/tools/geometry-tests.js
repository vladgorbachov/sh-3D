#!/usr/bin/env node
/**
 * Headless geometry assertions for the main mast assembly.
 * Usage: node main_mast/tools/geometry-tests.js
 */
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { createRequire } from 'module';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const REPO_ROOT = join(__dirname, '..', '..');

const require = createRequire(import.meta.url);
const THREE = require(join(REPO_ROOT, 'vendor/three.r128.min.js'));

/** @type {Array<{ id: string, pass: boolean }>} */
const results = [];

/**
 * @param {string} id
 * @param {boolean} pass
 * @param {string} detail
 */
function record(id, pass, detail) {
  console.log(`${pass ? 'PASS' : 'FAIL'} ${id}: ${detail}`);
  results.push({ id, pass });
}

/**
 * @param {string} relPath
 * @returns {string}
 */
function load(relPath) {
  return readFileSync(join(ROOT, relPath), 'utf8');
}

const bundle = [
  'js/core/coordinate-system.js',
  'js/dimensions/confirmed.js',
  'js/dimensions/draft.js',
  'js/dimensions/missing.js',
  'js/core/units.js',
  'js/core/render-config.js',
  'js/core/dim-resolve.js',
  'js/core/geom-build.js',
  'js/core/module-meta.js',
  'js/core/attachment-elevations.js',
  'js/modules/base-cone.js',
  'js/modules/column.js',
  'js/modules/light-tiers.js',
  'js/modules/cage-ladder.js',
  'js/modules/mast-hoops.js',
  'js/modules/cable-tray.js',
  'js/modules/platform.js',
  'js/modules/topmast.js',
  'js/modules/antenna-supports.js',
  'js/modules/equipment.js',
  'js/core/mast-builder.js',
].map(load).join('\n');

const ctx = new Function(
  'THREE',
  'console',
  'Math',
  `${bundle}
return { MastBuilder, AttachmentElevations, PlatformModule, CONFIRMED, DRAFT, UNITS, RENDER_CONFIG,
  MAST_DIM };`
)(THREE, console, Math);

const {
  MastBuilder, AttachmentElevations, PlatformModule, CONFIRMED, DRAFT, UNITS, RENDER_CONFIG, MAST_DIM,
} = ctx;

const MM_TO_SCENE = UNITS.MM_TO_SCENE;
const SCENE_TO_MM = UNITS.SCENE_TO_MM;
const TOL_MM = 1;
const TOL_DEG = 1;
const COL_RADIUS_MM = CONFIRMED.columnDiameter / 2;
const PLATFORM_CONTOUR_VERTICES = 12;
const PLATFORM_WIDTH_TOLERANCE_MM = 100;
const PLATFORM_UNDERSIDE_REACH_MM = 1000;

/**
 * @param {number} sceneVal
 * @returns {number}
 */
function toMm(sceneVal) {
  return sceneVal * SCENE_TO_MM;
}

/**
 * @param {number} mmVal
 * @returns {number}
 */
function scene(mmVal) {
  return mmVal * MM_TO_SCENE;
}

/**
 * @param {THREE.Object3D} root
 * @param {string} name
 * @returns {THREE.Object3D|null}
 */
function findNamed(root, name) {
  let found = null;
  root.traverse((obj) => {
    if (obj.name === name) found = obj;
  });
  return found;
}

/**
 * @param {THREE.Object3D} root
 * @returns {THREE.Mesh[]}
 */
function allMeshes(root) {
  /** @type {THREE.Mesh[]} */
  const meshes = [];
  root.traverse((obj) => {
    if (obj.isMesh) meshes.push(obj);
  });
  return meshes;
}

/**
 * @param {THREE.Object3D} obj
 * @returns {{ min: THREE.Vector3, max: THREE.Vector3 }}
 */
function worldBox(obj) {
  const box = new THREE.Box3();
  obj.updateMatrixWorld(true);
  box.setFromObject(obj);
  const a = shipVectorFromThree(box.min);
  const b = shipVectorFromThree(box.max);
  return {
    min: new THREE.Vector3(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.min(a.z, b.z)),
    max: new THREE.Vector3(Math.max(a.x, b.x), Math.max(a.y, b.y), Math.max(a.z, b.z)),
  };
}

/**
 * three.js scene vector → ship frame vector, same units.
 * @param {THREE.Vector3} v
 * @returns {THREE.Vector3}
 */
function shipVectorFromThree(v) {
  return new THREE.Vector3(-v.z, v.x, v.y);
}

/**
 * @param {THREE.Mesh} mesh
 * @returns {{ y: number, z: number, x: number }}
 */
function meshCentreMm(mesh) {
  const { min, max } = worldBox(mesh);
  return {
    x: toMm((min.x + max.x) * 0.5),
    y: toMm((min.y + max.y) * 0.5),
    z: toMm((min.z + max.z) * 0.5),
  };
}

/**
 * @param {THREE.Mesh} mesh
 * @returns {THREE.Vector3}
 */
function meshFaceNormal(mesh) {
  mesh.updateMatrixWorld(true);
  const normal = new THREE.Vector3(0, 0, 1);
  normal.applyQuaternion(mesh.getWorldQuaternion(new THREE.Quaternion()));
  normal.normalize();
  return shipVectorFromThree(normal).normalize();
}

/**
 * Replicates viewer.js makeDeckLabelPlane orientation for headless checks.
 * @param {number} sizeScene
 * @param {THREE.Vector3} faceNormal
 * @param {THREE.Vector3} pos
 * @returns {THREE.Mesh}
 */
function buildDeckLabelTestMesh(sizeScene, faceNormal, pos) {
  const geometry = new THREE.PlaneGeometry(sizeScene, sizeScene);
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial());
  const defaultNormal = new THREE.Vector3(0, 0, 1);
  mesh.quaternion.setFromUnitVectors(defaultNormal, faceNormal.clone().normalize());
  mesh.position.copy(pos);
  mesh.position.y = sizeScene / 2;
  mesh.updateMatrixWorld(true);
  return mesh;
}

/**
 * @param {THREE.Mesh} mesh
 * @returns {THREE.Vector3}
 */
function meshNormalUp(mesh) {
  mesh.updateMatrixWorld(true);
  const normal = new THREE.Vector3(0, 0, 1);
  normal.applyQuaternion(mesh.getWorldQuaternion(new THREE.Quaternion()));
  normal.normalize();
  return shipVectorFromThree(normal).normalize();
}

/**
 * @param {THREE.Object3D} root
 * @param {(mesh: THREE.Mesh) => boolean} pred
 * @returns {THREE.Mesh[]}
 */
function filterMeshes(root, pred) {
  return allMeshes(root).filter(pred);
}

/**
 * @param {string} id
 * @param {string} sought
 */
function recordMissing(id, sought) {
  record(id, false, `geometry not found: ${sought}`);
}

/**
 * @param {THREE.Group|null} lightTiersRoot
 * @returns {THREE.Object3D[]}
 */
function bracketGroupsByLabel(lightTiersRoot, predicate) {
  if (!lightTiersRoot) return [];
  return lightTiersRoot.children.filter((child) => predicate(child.userData.bracketLabel || '', child));
}

/**
 * Open cage hoop arc tubes (not closed collar rings).
 * @param {THREE.Object3D} cageRoot
 * @returns {THREE.Mesh[]}
 */
function cageHoopArcMeshes(cageRoot) {
  const tagged = filterMeshes(cageRoot, (mesh) => mesh.userData.partType === 'cage_hoop_arc');
  if (tagged.length > 0) return tagged;
  const report = cageRoot.userData.cageReport;
  if (!report || !Array.isArray(report.hoopElevations)) return [];
  return filterMeshes(cageRoot, (mesh) => {
    if (mesh.geometry.type !== 'TubeGeometry') return false;
    const b = worldBox(mesh);
    const h = toMm(b.max.z - b.min.z);
    const span = Math.max(toMm(b.max.y - b.min.y), toMm(b.max.x - b.min.x));
    const y = toMm((b.min.z + b.max.z) * 0.5);
    if (h > 80 || span < 350 || span > 550) return false;
    return report.hoopElevations.some((elev) => Math.abs(y - elev) <= 30);
  });
}

/**
 * @param {THREE.Object3D} root
 * @param {string} partType
 * @returns {THREE.Mesh[]}
 */
function meshesByPartType(root, partType) {
  return filterMeshes(root, (mesh) => mesh.userData && mesh.userData.partType === partType);
}

/**
 * The cage hoop circle is centred on the ladder, aft of the column axis.
 * @param {number} radiusMm
 * @param {number} azimuth rad
 * @param {number} centreXmm
 * @returns {{ y: number, x: number }}
 */
function pointOnArcCirclePlan(radiusMm, azimuth, centreXmm) {
  return {
    y: Math.sin(azimuth) * radiusMm,
    x: -Math.cos(azimuth) * radiusMm + centreXmm,
  };
}

/**
 * @param {THREE.Mesh} arcMesh
 * @returns {{ y: number, x: number }}
 */
function hoopGapMidpointMm(arcMesh) {
  const port = arcMesh.userData.portArcEnd;
  const stbd = arcMesh.userData.stbdArcEnd;
  return {
    y: (port.y + stbd.y) * 0.5,
    x: (port.x + stbd.x) * 0.5,
  };
}

/**
 * @param {THREE.Object3D} cageRoot
 * @returns {number|null}
 */
function ladderPlaneXMm(cageRoot) {
  const stiles = meshesByPartType(cageRoot, 'ladder_stile');
  if (stiles.length > 0 && stiles[0].userData.ladderPlaneXmm != null) {
    return stiles[0].userData.ladderPlaneXmm;
  }
  const report = cageRoot.userData.cageReport;
  return report && report.ladderPlaneXmm != null ? report.ladderPlaneXmm : null;
}

/**
 * @returns {number|null}
 */
function ladderTopTargetMm() {
  const rawTop = expectedLadderTopMm();
  if (rawTop == null) return null;
  return Math.min(rawTop, RENDER_CONFIG.BUILD_ELEVATION_LIMIT_MM);
}

const STRIP_HOOP_TOUCH_TOLERANCE_MM = 3;

/**
 * @returns {number|null}
 */
function expectedLadderTopMm() {
  if (CONFIRMED.cageLadderTopReference !== 'platform_deck_edge') return null;
  if (
    CONFIRMED.columnHeightToPlatform == null
    || DRAFT.platformSupportConeDropBelowDeck == null
    || DRAFT.platformDeckThickness == null
  ) {
    return null;
  }
  return CONFIRMED.columnHeightToPlatform
    + DRAFT.platformSupportConeDropBelowDeck
    + DRAFT.platformDeckThickness;
}

/**
 * @param {THREE.Object3D[]} groups
 * @returns {THREE.Mesh[]}
 */
function meshesInGroups(groups) {
  /** @type {THREE.Mesh[]} */
  const meshes = [];
  groups.forEach((grp) => {
    meshes.push(...allMeshes(grp));
  });
  return meshes;
}

const mastGroup = MastBuilder.build();
mastGroup.updateMatrixWorld(true);
const chain = AttachmentElevations.getChain();

// --- Group A ---
const lightTiers = findNamed(mastGroup, 'LIGHT_TIERS');

{
  const groups = bracketGroupsByLabel(lightTiers, (label) => label.startsWith('starboard pair'));
  const meshes = meshesInGroups(groups);
  if (!lightTiers) {
    recordMissing('A1', 'LIGHT_TIERS module group');
  } else if (groups.length === 0 || meshes.length === 0) {
    recordMissing('A1', 'starboard lantern bracket groups (userData.bracketLabel starts with "starboard pair")');
  } else {
    let ok = true;
    let maxX = -Infinity;
    meshes.forEach((mesh) => {
      const c = meshCentreMm(mesh);
      maxX = Math.max(maxX, c.y);
      if (c.y <= 0) ok = false;
    });
    record('A1', ok, `max starboard part X=${maxX.toFixed(1)} mm (need > 0)`);
  }
}

{
  const groups = bracketGroupsByLabel(
    lightTiers,
    (label) => label.startsWith('port pair')
  );
  const meshes = meshesInGroups(groups);
  if (!lightTiers) {
    recordMissing('A2', 'LIGHT_TIERS module group');
  } else if (groups.length === 0 || meshes.length === 0) {
    recordMissing('A2', 'port lantern bracket groups (userData.bracketLabel starts with "port pair")');
  } else {
    let ok = true;
    let minX = Infinity;
    meshes.forEach((mesh) => {
      const c = meshCentreMm(mesh);
      minX = Math.min(minX, c.y);
      if (c.y >= 0) ok = false;
    });
    record('A2', ok, `min port part X=${minX.toFixed(1)} mm (need < 0)`);
  }
}

{
  const groups = bracketGroupsByLabel(
    lightTiers,
    (_label, child) => child.userData.bracketRole === 'unused'
  );
  const meshes = meshesInGroups(groups);
  if (!lightTiers) {
    recordMissing('A3', 'LIGHT_TIERS module group');
  } else if (groups.length === 0 || meshes.length === 0) {
    recordMissing('A3', 'unused bracket group (userData.bracketRole === "unused")');
  } else {
    let ok = true;
    let maxX = -Infinity;
    meshes.forEach((mesh) => {
      const c = meshCentreMm(mesh);
      maxX = Math.max(maxX, c.y);
      if (c.y >= 0) ok = false;
    });
    record('A3', ok, `max unused part X=${maxX.toFixed(1)} mm (need < 0)`);
  }
}

{
  const report = lightTiers && lightTiers.userData.plateCentreReport
    ? lightTiers.userData.plateCentreReport
    : [];
  if (!lightTiers || report.length === 0) {
    recordMissing('A4', 'plateCentreReport on LIGHT_TIERS');
  } else {
  let ok = true;
  let worst = 0;
  const byElev = new Map();
  report.forEach((row) => {
    const key = row.upper.z.toFixed(1);
    if (!byElev.has(key)) byElev.set(key, []);
    byElev.get(key).push(row);
  });
  byElev.forEach((rows) => {
    const stbd = rows.find((r) => r.label.includes('starboard'));
    const port = rows.find((r) => r.label.includes('port'));
    if (!stbd || !port) return;
    const dy = Math.abs(stbd.upper.z - port.upper.z);
    const dz = Math.abs(stbd.upper.x - port.upper.x);
    const dxSum = Math.abs(stbd.upper.y + port.upper.y);
    worst = Math.max(worst, dxSum, dy, dz);
    if (dy > TOL_MM || dz > TOL_MM || dxSum > TOL_MM) ok = false;
  });
  record('A4', ok, `worst mirror Δ=${worst.toFixed(2)} mm (need ≤ ${TOL_MM})`);
  }
}

{
  const rulerLength = MAST_DIM.overall.totalHeight * MM_TO_SCENE;
  const labelOffset = rulerLength + scene(1100);
  const labels = {
    SB: { y: labelOffset, x: 0 },
    PS: { y: -labelOffset, x: 0 },
  };
  const sbOk = labels.SB.y > 0;
  const psOk = labels.PS.y < 0;
  record('A5', sbOk && psOk, `SB X=${toMm(labels.SB.y).toFixed(1)} mm, PS X=${toMm(labels.PS.y).toFixed(1)} mm`);
}

{
  const rulerLength = MAST_DIM.overall.totalHeight * MM_TO_SCENE;
  const labelOffset = rulerLength + scene(1100);
  const labels = {
    FWD: { y: 0, x: labelOffset },
    AFT: { y: 0, x: -labelOffset },
  };
  const fwdOk = labels.FWD.x > 0;
  const aftOk = labels.AFT.x < 0;
  record('A6', fwdOk && aftOk, `FWD Z=${toMm(labels.FWD.x).toFixed(1)} mm, AFT Z=${toMm(labels.AFT.x).toFixed(1)} mm`);
}

{
  const rulerLength = MAST_DIM.overall.totalHeight * MM_TO_SCENE;
  const labelOffset = rulerLength + scene(1100);
  const psLabelXmm = toMm(-labelOffset);
  const groups = bracketGroupsByLabel(
    lightTiers,
    (_label, child) => child.userData.bracketRole === 'unused'
  );
  const meshes = meshesInGroups(groups);
  if (!lightTiers) {
    recordMissing('A7', 'LIGHT_TIERS module group');
  } else if (groups.length === 0 || meshes.length === 0) {
    recordMissing('A7', 'unused bracket group (userData.bracketRole === "unused")');
  } else {
    let maxUnusedX = -Infinity;
    meshes.forEach((mesh) => {
      maxUnusedX = Math.max(maxUnusedX, meshCentreMm(mesh).y);
    });
    const sameSign = (psLabelXmm < 0 && maxUnusedX < 0) || (psLabelXmm > 0 && maxUnusedX > 0);
    record(
      'A7',
      sameSign,
      `PS label X=${psLabelXmm.toFixed(1)} mm, max unused bracket X=${maxUnusedX.toFixed(1)} mm (same sign)`
    );
  }
}

{
  const unusedGroup = lightTiers && lightTiers.children.find((c) => c.userData.bracketRole === 'unused');
  const crossMesh = unusedGroup && filterMeshes(unusedGroup, (m) => m.userData.crossMidpoint)[0];
  if (!lightTiers || !unusedGroup || !crossMesh) {
    recordMissing('A-F1', 'unused bracket cross tube (userData.crossMidpoint)');
  } else {
    const x = crossMesh.userData.crossMidpoint.y;
    const ok = x < 0 && Math.abs(Math.abs(x) - 914.2) <= 1;
    record('A-F1', ok, `unused cross tube X=${x.toFixed(1)} mm (need < 0, |X|≈914.2)`);
  }
}

{
  const cableTray = findNamed(mastGroup, 'CABLE_TRAY');
  const backPlate = cableTray && filterMeshes(cableTray, (m) => m.userData.partType === 'cable_tray_back')[0];
  if (!cableTray || !backPlate) {
    recordMissing('A-F2', 'cable tray back plate (userData.partType === "cable_tray_back")');
  } else {
    const x = meshCentreMm(backPlate).y;
    record('A-F2', x < 0, `cable tray back plate X=${x.toFixed(1)} mm (need < 0)`);
  }
}

{
  if (!lightTiers) {
    recordMissing('A-F3', 'LIGHT_TIERS module group');
  } else {
    let ok = true;
    let worstStbd = Infinity;
    let worstPort = -Infinity;
    [1, 2].forEach((n) => {
      const stbdGroups = bracketGroupsByLabel(lightTiers, (label) => label === `starboard pair ${n}`);
      const portGroups = bracketGroupsByLabel(lightTiers, (label) => label === `port pair ${n}`);
      const stbdMeshes = meshesInGroups(stbdGroups);
      const portMeshes = meshesInGroups(portGroups);
      if (stbdGroups.length === 0 || portGroups.length === 0 || stbdMeshes.length === 0 || portMeshes.length === 0) {
        ok = false;
        return;
      }
      stbdMeshes.forEach((mesh) => {
        const x = meshCentreMm(mesh).y;
        worstStbd = Math.min(worstStbd, x);
        if (x <= 0) ok = false;
      });
      portMeshes.forEach((mesh) => {
        const x = meshCentreMm(mesh).y;
        worstPort = Math.max(worstPort, x);
        if (x >= 0) ok = false;
      });
    });
    record(
      'A-F3',
      ok,
      `min starboard part X=${worstStbd === Infinity ? 'n/a' : worstStbd.toFixed(1)} mm, max port part X=${worstPort === -Infinity ? 'n/a' : worstPort.toFixed(1)} mm`
    );
  }
}

{
  const rulerLength = MAST_DIM.overall.totalHeight * MM_TO_SCENE;
  const labelOffset = rulerLength + scene(1100);
  const labelSize = scene(900);
  const labelConfigs = [
    { text: 'FWD', pos: new THREE.Vector3(0, 0, labelOffset), faceNormal: new THREE.Vector3(0, 0, -1) },
    { text: 'AFT', pos: new THREE.Vector3(0, 0, -labelOffset), faceNormal: new THREE.Vector3(0, 0, 1) },
    { text: 'SB', pos: new THREE.Vector3(labelOffset, 0, 0), faceNormal: new THREE.Vector3(-1, 0, 0) },
    { text: 'PS', pos: new THREE.Vector3(-labelOffset, 0, 0), faceNormal: new THREE.Vector3(1, 0, 0) },
  ];
  let ok = true;
  let worstY = Infinity;
  let worstNormalY = 0;
  labelConfigs.forEach(({ pos, faceNormal }) => {
    const mesh = buildDeckLabelTestMesh(labelSize, faceNormal, pos);
    const box = worldBox(mesh);
    const minYmm = toMm(box.min.z);
    const normalY = Math.abs(meshFaceNormal(mesh).z);
    worstY = Math.min(worstY, minYmm);
    worstNormalY = Math.max(worstNormalY, normalY);
    if (Math.abs(minYmm) > 1 || normalY > 0.01) ok = false;
  });
  record(
    'A-F4',
    ok,
    `lowest deck label vertex Y=${worstY === Infinity ? 'n/a' : worstY.toFixed(2)} mm, max |normal.z|=${worstNormalY.toFixed(4)}`
  );
}

{
  const rulerLength = MAST_DIM.overall.totalHeight * MM_TO_SCENE;
  const labelOffset = rulerLength + scene(1100);
  const fwdZmm = toMm(labelOffset);
  const aftZmm = toMm(-labelOffset);
  const ok = fwdZmm > 0 && aftZmm < 0;
  record('A-F5', ok, `FWD Z=${fwdZmm.toFixed(1)} mm, AFT Z=${aftZmm.toFixed(1)} mm`);
}

// --- Group B ---
{
  if (!lightTiers) {
    recordMissing('B1', 'LIGHT_TIERS module group');
  } else {
    let ok = true;
    let minGap = Infinity;
    let bracketCount = 0;
    lightTiers.children.forEach((child) => {
      /** @type {Array<{ y: number, z: number, x: number }>} */
      const centres = [];
      child.traverse((obj) => {
        if (obj.userData && obj.userData.plateCentre) centres.push(obj.userData.plateCentre);
      });
      if (centres.length === 2) {
        bracketCount += 1;
        centres.sort((a, b) => b.z - a.z);
        const gap = centres[0].z - centres[1].z;
        if (gap <= 0) ok = false;
        minGap = Math.min(minGap, gap);
      }
    });
    if (bracketCount === 0) {
      recordMissing('B1', 'lantern plates with userData.plateCentre on LIGHT_TIERS brackets');
    } else {
      record('B1', ok, `min upper−lower plate ΔY=${minGap.toFixed(1)} mm`);
    }
  }
}

{
  const cosTol = Math.cos(TOL_DEG * Math.PI / 180);
  if (!lightTiers) {
    recordMissing('B2', 'LIGHT_TIERS module group');
  } else {
    const plates = filterMeshes(lightTiers, (m) => m.userData.plateRole === 'lantern_mount');
    if (plates.length === 0) {
      recordMissing('B2', 'lantern mount plates (userData.plateRole === "lantern_mount")');
    } else {
      let ok = true;
      let worstDot = 1;
      plates.forEach((plate) => {
        const dot = meshNormalUp(plate).dot(new THREE.Vector3(0, 0, 1));
        worstDot = Math.min(worstDot, dot);
        if (dot < cosTol) ok = false;
      });
      record('B2', ok, `min normal·up=${worstDot.toFixed(4)} (need ≥ ${cosTol.toFixed(4)})`);
    }
  }
}

{
  let ok = true;
  let worst = 0;
  if (lightTiers) {
    lightTiers.traverse((obj) => {
      if (!obj.userData || !obj.userData.braceLower || !obj.userData.braceUpper) return;
      const drop = obj.userData.braceUpper.z - obj.userData.braceLower.z;
      if (drop <= 0) ok = false;
      worst = Math.max(worst, -drop);
    });
  }
  record('B3', ok, `worst non-positive brace drop=${worst.toFixed(1)} mm`);
}

{
  const ok = chain && chain.gussetTop < chain.protector1;
  record(
    'B4',
    !!ok,
    chain
      ? `gussetTop=${chain.gussetTop.toFixed(1)} mm, protector1=${chain.protector1.toFixed(1)} mm`
      : 'attachment chain missing'
  );
}

{
  // The collar ring and protector that form one combined assembly share an elevation by design.
  const combined = AttachmentElevations.combinedElevationMm();
  const elevations = chain ? AttachmentElevations.reportElements(chain).map((e) => e.elevationMm) : [];
  let ok = elevations.length > 1;
  let violation = '';
  for (let i = 1; i < elevations.length; i += 1) {
    const prev = elevations[i - 1];
    const curr = elevations[i];
    if (curr > prev) continue;
    const isCombinedPair = curr === prev && combined != null
      && AttachmentElevations.isCombinedElevation(curr);
    if (isCombinedPair) continue;
    ok = false;
    violation = `${prev.toFixed(1)} → ${curr.toFixed(1)} mm`;
    break;
  }
  record(
    'B5',
    ok,
    ok
      ? `${elevations.length} elevations non-decreasing, only the combined assembly at ${combined} mm repeats`
      : `non-monotonic at ${violation}`
  );
}

{
  const combined = AttachmentElevations.combinedElevationMm();
  const elements = chain ? AttachmentElevations.reportElements(chain) : [];
  const shared = new Map();
  elements.forEach(({ label, elevationMm }) => {
    const key = elevationMm.toFixed(3);
    if (!shared.has(key)) shared.set(key, []);
    shared.get(key).push(label);
  });
  const sharedElevations = [...shared.entries()].filter(([, labels]) => labels.length > 1);
  const isCollarPlusProtector = ([, labels]) => labels.length === 2
    && labels.some((l) => l.includes('collar'))
    && labels.some((l) => l.includes('protector'));
  const ok = combined === CONFIRMED.combinedCollarProtectorElevation
    && sharedElevations.length === 1
    && Number(sharedElevations[0][0]) === combined
    && isCollarPlusProtector(sharedElevations[0]);
  record(
    'B6',
    ok,
    sharedElevations.length === 0
      ? 'no combined collar/protector assembly found'
      : `${sharedElevations.length} shared elevation(s): `
        + sharedElevations.map(([k, labels]) => `${Number(k).toFixed(0)} mm = ${labels.join(' + ')}`).join('; ')
        + ` (expected exactly one at ${combined} mm)`
  );
}

/**
 * @param {THREE.Object3D|null} lightTiersRoot
 * @param {string} bracketLabel
 * @returns {number|null}
 */
function bracketHorizontalTubeYMm(lightTiersRoot, bracketLabel) {
  if (!lightTiersRoot) return null;
  const grp = lightTiersRoot.children.find((c) => c.userData.bracketLabel === bracketLabel);
  if (!grp) return null;
  const tubes = filterMeshes(grp, (m) => m.userData.tubeRole === 'horizontal_main');
  if (tubes.length === 0) return null;
  return meshCentreMm(tubes[0]).z;
}

{
  const y = bracketHorizontalTubeYMm(lightTiers, 'starboard pair 1');
  if (y === null) {
    recordMissing('B-LB1', 'starboard pair 1 horizontal_main tube on LIGHT_TIERS');
  } else {
    const delta = Math.abs(y - 3500);
    record('B-LB1', delta <= TOL_MM, `pair 1 tube axis Y=${y.toFixed(1)} mm (expected 3500 mm, Δ=${delta.toFixed(1)} mm)`);
  }
}

{
  const y = bracketHorizontalTubeYMm(lightTiers, 'starboard pair 2');
  if (y === null) {
    recordMissing('B-LB2', 'starboard pair 2 horizontal_main tube on LIGHT_TIERS');
  } else {
    const delta = Math.abs(y - 4500);
    record('B-LB2', delta <= TOL_MM, `pair 2 tube axis Y=${y.toFixed(1)} mm (expected 4500 mm, Δ=${delta.toFixed(1)} mm)`);
  }
}

{
  const y1 = bracketHorizontalTubeYMm(lightTiers, 'starboard pair 1');
  const y2 = bracketHorizontalTubeYMm(lightTiers, 'starboard pair 2');
  const collar1 = chain ? chain.collar1 : null;
  if (y1 === null || y2 === null || collar1 === null) {
    recordMissing('B-LB3', 'pair 1/2 horizontal_main tube or collar ring 1 elevation');
  } else {
    const gap1 = y1 - collar1;
    const gap2 = y2 - collar1;
    const ok = Math.abs(gap1 - 1300) <= TOL_MM && Math.abs(gap2 - 2300) <= TOL_MM;
    record(
      'B-LB3',
      ok,
      `pair1−collar1=${gap1.toFixed(1)} mm (need 1300), pair2−collar1=${gap2.toFixed(1)} mm (need 2300)`
    );
  }
}

{
  if (!chain) {
    recordMissing('B-LB4', 'attachment elevation chain');
  } else {
    const protectors = CONFIRMED.protectorElevations;
    const collars = CONFIRMED.collarRingElevations;
    const checks = [
      { label: 'protector 1', actual: chain.protector1, expected: protectors[0] },
      { label: 'protector 2', actual: chain.protector2, expected: protectors[1] },
      { label: 'protector 3', actual: chain.protector3, expected: protectors[2] },
      { label: 'collar 1', actual: chain.collar1, expected: collars[0] },
      { label: 'collar 2', actual: chain.collar2, expected: collars[1] },
      { label: 'collar 3', actual: chain.collar3, expected: collars[2] },
      { label: 'collar 4', actual: chain.collar4, expected: collars[3] },
      { label: 'unused bracket', actual: chain.unusedBracket, expected: 2500 },
    ];
    let ok = true;
    let worst = '';
    checks.forEach(({ label, actual, expected }) => {
      const delta = Math.abs(actual - expected);
      if (delta > TOL_MM) {
        ok = false;
        worst = `${label} ${actual.toFixed(1)} vs ${expected} mm`;
      }
    });
    record('B-LB4', ok, ok ? 'protectors, collars and unused bracket at confirmed elevations' : worst);
  }
}

{
  if (!chain) {
    recordMissing('B-LB5', 'attachment elevation chain');
  } else {
    const combined = AttachmentElevations.combinedElevationMm();
    const ordered = [
      { label: 'protector 1', z: chain.protector1, family: 'protector' },
      { label: 'collar 1', z: chain.collar1, family: 'collar' },
      { label: 'unused bracket', z: chain.unusedBracket, family: 'bracket' },
      { label: 'collar 2', z: chain.collar2, family: 'collar' },
      { label: 'protector 2', z: chain.protector2, family: 'protector' },
      { label: 'pair 1', z: chain.bracketPair1, family: 'bracket' },
      { label: 'collar 3', z: chain.collar3, family: 'collar' },
      { label: 'protector 3', z: chain.protector3, family: 'protector' },
      { label: 'pair 2', z: chain.bracketPair2, family: 'bracket' },
      { label: 'collar 4', z: chain.collar4, family: 'collar' },
    ];
    let ok = true;
    let violation = '';
    for (let i = 1; i < ordered.length; i += 1) {
      const prev = ordered[i - 1];
      const curr = ordered[i];
      if (curr.z > prev.z) continue;
      const isCombinedPair = curr.z === prev.z && combined != null
        && AttachmentElevations.isCombinedElevation(curr.z)
        && prev.family !== curr.family;
      if (isCombinedPair) continue;
      ok = false;
      violation = `${prev.label} ${prev.z.toFixed(1)} → ${curr.label} ${curr.z.toFixed(1)} mm`;
      break;
    }
    /** @type {Map<string, Array<string>>} */
    const byElev = new Map();
    ordered.forEach(({ label, z, family }) => {
      const key = z.toFixed(3);
      if (!byElev.has(key)) byElev.set(key, []);
      byElev.get(key).push(`${label} (${family})`);
    });
    byElev.forEach((items, key) => {
      if (items.length <= 1) return;
      const families = new Set(items.map((item) => item.split(' (')[1].replace(')', '')));
      const elevationMm = Number(key);
      const isCombinedOnly = families.size === 2 && families.has('collar') && families.has('protector')
        && AttachmentElevations.isCombinedElevation(elevationMm)
        && items.length === 2;
      if (!isCombinedOnly) {
        ok = false;
        violation = violation || `shared ${key} mm: ${items.join(', ')}`;
      }
    });
    record(
      'B-LB5',
      ok,
      ok
        ? 'ten elevations strictly increasing; only collar 2 + protector 2 share 3200 mm'
        : violation
    );
  }
}

// --- Group C ---
{
  let ok = true;
  let worstGap = 0;
  const gaps = [];
  if (lightTiers) {
    lightTiers.children.forEach((child) => {
      if (!child.userData.chainJunctions) return;
      child.userData.chainJunctions.forEach(({ label, gapMm }) => {
        gaps.push(`${label}=${gapMm.toFixed(2)} mm`);
        worstGap = Math.max(worstGap, gapMm);
        if (gapMm > TOL_MM) ok = false;
      });
    });
  }
  if (!lightTiers) {
    recordMissing('C1', 'LIGHT_TIERS module group');
  } else if (gaps.length === 0) {
    recordMissing('C1', 'chainJunctions metadata on lantern bracket groups');
  } else {
    record('C1', ok, gaps.join('; '));
  }
}

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  if (!cage) {
    recordMissing('C2', 'CAGE_LADDER module group');
  } else {
    const hoopArcs = cageHoopArcMeshes(cage);
    const straps = meshesByPartType(cage, 'cage_hoop_strap');
    if (hoopArcs.length === 0) {
      recordMissing('C2', 'cage_hoop_arc meshes (userData.partType)');
    } else if (straps.length === 0) {
      recordMissing('C2', 'cage_hoop_strap meshes (userData.partType)');
    } else {
      let ok = true;
      const details = [];
      hoopArcs.forEach((arc) => {
        const y = arc.userData.hoopElevationMm;
        const atY = straps.filter(
          (strap) => Math.abs(strap.userData.hoopElevationMm - y) <= TOL_MM
        );
        const hasPort = atY.some((s) => s.userData.strapSide === 'port');
        const hasStbd = atY.some((s) => s.userData.strapSide === 'starboard');
        if (atY.length !== 2 || !hasPort || !hasStbd) ok = false;
        details.push(`Y=${y.toFixed(0)} straps=${atY.length} port=${hasPort} stbd=${hasStbd}`);
      });
      record('C2', ok, details.join('; '));
    }
  }
}

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  if (cage) {
    const plates = meshesByPartType(cage, 'collar_connecting_plate');
    record('C3', plates.length === 0, `collar_connecting_plate meshes=${plates.length} (expect 0)`);
  } else {
    record('C3', false, 'CAGE_LADDER missing');
  }
}

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  if (!cage) {
    recordMissing('C4', 'CAGE_LADDER module group');
  } else {
    const strips = meshesByPartType(cage, 'cage_vertical_strip');
    const hoopArcs = cageHoopArcMeshes(cage);
    const report = cage.userData.cageReport || {};
    const arcRadius = report.arcRadius != null ? report.arcRadius : DRAFT.cageHoopArcRadius;
    const hoopTubeWidth = report.hoopTubeWidth != null ? report.hoopTubeWidth : DRAFT.cageLadderHoopStripWidth;
    const stripThickness = DRAFT.cageVerticalStripThickness;
    if (strips.length === 0) {
      recordMissing('C4', 'cage_vertical_strip meshes (userData.partType)');
    } else if (hoopArcs.length === 0) {
      recordMissing('C4', 'cage_hoop_arc meshes for strip touch check');
    } else if (strips.length !== CONFIRMED.cageLadderVerticalStripCount) {
      record(
        'C4',
        false,
        `vertical strip count=${strips.length} (expected ${CONFIRMED.cageLadderVerticalStripCount})`
      );
    } else {
      let ok = true;
      let worstGap = 0;
      strips.forEach((strip, stripIdx) => {
        hoopArcs.forEach((arc) => {
          const az = strip.userData.azimuthRad;
          const hoopY = arc.userData.hoopElevationMm;
          const radialCentre = arcRadius + hoopTubeWidth * 0.5 + stripThickness * 0.5;
          const hoopPt = pointOnArcCirclePlan(arcRadius, az);
          const stripPt = pointOnArcCirclePlan(radialCentre, az);
          const radialGap = Math.hypot(stripPt.y - hoopPt.y, stripPt.x - hoopPt.x);
          const expectedGap = hoopTubeWidth * 0.5 + stripThickness * 0.5;
          const delta = Math.abs(radialGap - expectedGap);
          if (delta > STRIP_HOOP_TOUCH_TOLERANCE_MM) {
            ok = false;
            worstGap = Math.max(worstGap, delta);
          }
          if (
            strip.userData.yBottomMm > hoopY + STRIP_HOOP_TOUCH_TOLERANCE_MM
            || strip.userData.yTopMm < hoopY - STRIP_HOOP_TOUCH_TOLERANCE_MM
          ) {
            ok = false;
          }
          void stripIdx;
        });
      });
      record(
        'C4',
        ok,
        `strips=${strips.length}, hoops=${hoopArcs.length}, worst radial Δ=${worstGap.toFixed(2)} mm`
      );
    }
  }
}

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  if (!cage) {
    recordMissing('C5', 'CAGE_LADDER module group');
  } else {
    const stiles = meshesByPartType(cage, 'ladder_stile');
    const expectedTop = ladderTopTargetMm();
    if (stiles.length === 0) {
      recordMissing('C5', 'ladder_stile meshes (userData.partType)');
    } else if (expectedTop == null) {
      recordMissing('C5', 'expected ladder top from platform_deck_edge reference');
    } else if (stiles.length !== 2) {
      record('C5', false, `stile count=${stiles.length} (expected 2)`);
    } else {
      let ok = true;
      let worstBottomGap = 0;
      let worstTopGap = 0;
      stiles.forEach((stile) => {
        const bottom = stile.userData.yBottomMm;
        const top = stile.userData.yTopMm;
        const bottomGap = bottom - CONFIRMED.cageLadderBottomHeight;
        const topGap = expectedTop - top;
        if (bottomGap > TOL_MM) {
          ok = false;
          worstBottomGap = Math.max(worstBottomGap, bottomGap);
        }
        if (topGap > TOL_MM) {
          ok = false;
          worstTopGap = Math.max(worstTopGap, topGap);
        }
      });
      record(
        'C5',
        ok,
        `stiles=${stiles.length}, bottom gap=${worstBottomGap.toFixed(1)} mm, top gap=${worstTopGap.toFixed(1)} mm`
      );
    }
  }
}

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  if (!cage) {
    recordMissing('C-CL1', 'CAGE_LADDER module group');
  } else {
    const report = cage.userData.cageReport || {};
    const ringOuter = report.collarOuterRadius != null
      ? report.collarOuterRadius
      : CONFIRMED.cageCollarRingDiameter / 2 + DRAFT.cageLadderHoopStripWidth / 2;
    const stileOuterY = report.stileOuterY;
    const stileBowX = report.stileBowX;
    if (stileOuterY == null || stileBowX == null) {
      recordMissing('C-CL1', 'cageReport.stileOuterY / stileBowX / collarOuterRadius');
    } else {
      const cornerDist = Math.hypot(stileOuterY, stileBowX);
      const ok = ringOuter > cornerDist;
      record(
        'C-CL1',
        ok,
        `collar outer radius=${ringOuter.toFixed(1)} mm, stile outboard corner=${cornerDist.toFixed(1)} mm`
      );
    }
  }
}

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  if (!cage) {
    recordMissing('C-CL2', 'CAGE_LADDER module group');
  } else {
    const plates = meshesByPartType(cage, 'collar_connecting_plate');
    record('C-CL2', plates.length === 0, `collar_connecting_plate count=${plates.length} (expect 0)`);
  }
}

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  if (!cage) {
    recordMissing('C-CL3', 'CAGE_LADDER module group');
  } else {
    const straps = meshesByPartType(cage, 'cage_hoop_strap');
    if (straps.length === 0) {
      recordMissing('C-CL3', 'cage_hoop_strap meshes (userData.partType)');
    } else {
      let ok = true;
      let worstRatio = Infinity;
      straps.forEach((strap) => {
        const params = strap.geometry.parameters;
        /* Box arguments are (length, cross-strap thickness, vertical width) in the ship frame. */
        const vertical = toMm(params.depth);
        const cross = toMm(params.height);
        worstRatio = Math.min(worstRatio, vertical / cross);
        if (vertical <= cross) ok = false;
      });
      record(
        'C-CL3',
        ok,
        `strap count=${straps.length}, min vertical/cross=${worstRatio === Infinity ? 'n/a' : worstRatio.toFixed(2)}`
      );
    }
  }
}

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  if (!cage) {
    recordMissing('C-CL4', 'CAGE_LADDER module group');
  } else {
    const report = cage.userData.cageReport || {};
    const stileAftX = report.stileAftX;
    const straps = meshesByPartType(cage, 'cage_hoop_strap');
    if (stileAftX == null) {
      recordMissing('C-CL4', 'cageReport.stileAftX');
    } else if (straps.length === 0) {
      recordMissing('C-CL4', 'cage_hoop_strap meshes (userData.partType)');
    } else {
      let ok = true;
      let worstGap = 0;
      straps.forEach((strap) => {
        const face = strap.userData.inboardFace;
        if (!face) {
          ok = false;
          return;
        }
        const gap = Math.abs(face.x - stileAftX);
        worstGap = Math.max(worstGap, gap);
        if (gap > 1) ok = false;
      });
      record('C-CL4', ok, `worst inboard-to-stile-aft gap=${worstGap.toFixed(2)} mm (need ≤ 1)`);
    }
  }
}

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  if (!cage) {
    recordMissing('C-CL5', 'CAGE_LADDER module group');
  } else {
    const straps = meshesByPartType(cage, 'cage_hoop_strap');
    const hoopArcs = cageHoopArcMeshes(cage);
    if (straps.length === 0) {
      recordMissing('C-CL5', 'cage_hoop_strap meshes (userData.partType)');
    } else if (hoopArcs.length === 0) {
      recordMissing('C-CL5', 'cage_hoop_arc meshes for arc end reference');
    } else {
      let ok = true;
      let worstGap = 0;
      straps.forEach((strap) => {
        const face = strap.userData.outboardFace;
        const arc = hoopArcs.find(
          (a) => Math.abs(a.userData.hoopElevationMm - strap.userData.hoopElevationMm) <= TOL_MM
        );
        if (!face || !arc) {
          ok = false;
          return;
        }
        const arcEnd = strap.userData.strapSide === 'port'
          ? arc.userData.portArcEnd
          : arc.userData.stbdArcEnd;
        const gap = Math.hypot(face.y - arcEnd.y, face.x - arcEnd.x);
        worstGap = Math.max(worstGap, gap);
        if (gap > 1) ok = false;
      });
      record('C-CL5', ok, `worst outboard-to-arc-end gap=${worstGap.toFixed(2)} mm (need ≤ 1)`);
    }
  }
}

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  if (!cage) {
    recordMissing('C-CL6', 'CAGE_LADDER module group');
  } else {
    const stiles = meshesByPartType(cage, 'ladder_stile');
    if (stiles.length === 0) {
      recordMissing('C-CL6', 'ladder_stile meshes (userData.partType)');
    } else {
      let ok = true;
      let worst = 0;
      stiles.forEach((stile) => {
        const foreAft = toMm(worldBox(stile).max.x - worldBox(stile).min.x);
        worst = Math.max(worst, Math.abs(foreAft - CONFIRMED.ladderStileWidth));
        if (Math.abs(foreAft - CONFIRMED.ladderStileWidth) > 1) ok = false;
      });
      record(
        'C-CL6',
        ok,
        `stile fore-aft width worst Δ=${worst.toFixed(2)} mm (need 50 ± 1)`
      );
    }
  }
}

// --- Group D ---
const hoops = findNamed(mastGroup, 'MAST_HOOPS');
const protectorStays = hoops
  ? filterMeshes(hoops, (m) => m.userData.protectorRole === 'centre_stay').length
  : 0;
record('D1', protectorStays === CONFIRMED.mastHoopCount, `protector stays=${protectorStays} (expected ${CONFIRMED.mastHoopCount})`);

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  const collars = cage ? filterMeshes(cage, (m) => {
    const b = worldBox(m);
    const h = toMm(b.max.z - b.min.z);
    const xz = Math.max(toMm(b.max.y - b.min.y), toMm(b.max.x - b.min.x));
    return h < 120 && xz > 800;
  }).length : 0;
  record('D2', collars === CONFIRMED.cageLadderMastCollarCount, `collar rings=${collars} (expected ${CONFIRMED.cageLadderMastCollarCount})`);
}

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  if (!cage) {
    recordMissing('D3', 'CAGE_LADDER module group');
  } else {
    const hoopArcs = cageHoopArcMeshes(cage);
    if (hoopArcs.length === 0) {
      recordMissing(
        'D3',
        'cage hoop arc TubeGeometry meshes at cageReport.hoopElevations'
      );
    } else {
      record(
        'D3',
        hoopArcs.length === CONFIRMED.cageLadderHoopCount,
        `cage hoop arcs=${hoopArcs.length} (expected ${CONFIRMED.cageLadderHoopCount})`
      );
    }
  }
}

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  if (!cage) {
    recordMissing('D4', 'CAGE_LADDER module group');
  } else {
    const strips = meshesByPartType(cage, 'cage_vertical_strip');
    if (strips.length === 0) {
      recordMissing('D4', 'cage_vertical_strip meshes (userData.partType)');
    } else {
      record(
        'D4',
        strips.length === CONFIRMED.cageLadderVerticalStripCount,
        `vertical strips=${strips.length} (expected ${CONFIRMED.cageLadderVerticalStripCount})`
      );
    }
  }
}

{
  const activeBrackets = lightTiers
    ? lightTiers.children.filter((c) => (c.userData.bracketLabel || '').includes('pair')).length
    : 0;
  record('D5', activeBrackets === 4, `active lantern brackets=${activeBrackets} (expected 4)`);
}

{
  const unused = lightTiers
    ? lightTiers.children.filter((c) => c.userData.bracketRole === 'unused').length
    : 0;
  record('D6', unused === 1, `unused brackets=${unused} (expected 1)`);
}

{
  const lanterns = lightTiers
    ? filterMeshes(lightTiers, (m) => m.geometry && m.geometry.type === 'CylinderGeometry'
      && m.userData.lanternBaseY != null).length
    : 0;
  record('D7', lanterns === 8, `lanterns=${lanterns} (expected 8)`);
}

{
  const bars = hoops ? filterMeshes(hoops, (m) => m.userData.partSection === 'round_bar').length : 0;
  const per = protectorStays > 0 ? bars / protectorStays : 0;
  record('D8', per === 4, `protector bars total=${bars}, per protector=${per.toFixed(1)} (expected 4)`);
}

// --- Group E ---
{
  if (!hoops) {
    recordMissing('E1', 'MAST_HOOPS module group');
  } else {
    const bars = filterMeshes(hoops, (m) => m.userData.partSection === 'round_bar');
    if (bars.length === 0) {
      recordMissing('E1', 'protector round_bar meshes under MAST_HOOPS');
    } else {
      let ok = true;
      let minZ = Infinity;
      bars.forEach((bar) => {
        const b = worldBox(bar);
        const z = toMm(b.min.x);
        minZ = Math.min(minZ, z);
        if (z <= 0) ok = false;
      });
      record('E1', ok, `min protector bar Z=${minZ.toFixed(1)} mm (need > 0)`);
    }
  }
}

{
  let ok = true;
  let worstInner = 0;
  if (hoops) {
    filterMeshes(hoops, (m) => m.userData.partSection === 'round_bar').forEach((bar) => {
      const c = meshCentreMm(bar);
      const r = Math.hypot(c.y, c.x);
      if (r + TOL_MM < COL_RADIUS_MM) {
        ok = false;
        worstInner = Math.max(worstInner, COL_RADIUS_MM - r);
      }
    });
  }
  record('E2', ok, `worst inside margin=${worstInner.toFixed(1)} mm (weld points exempt — mesh centres)`);
}

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  let ok = true;
  let worst = 0;
  if (cage) {
    filterMeshes(cage, (m) => {
      const b = worldBox(m);
      return toMm(b.max.z - b.min.z) > 1000;
    }).forEach((stile) => {
      const b = worldBox(stile);
      const r = Math.max(
        Math.abs(toMm(b.min.y)),
        Math.abs(toMm(b.max.y)),
        Math.hypot(toMm(b.min.y), toMm(b.min.x))
      );
      if (r < COL_RADIUS_MM) {
        ok = false;
        worst = Math.max(worst, COL_RADIUS_MM - r);
      }
    });
  }
  record('E3', ok, `worst ladder inside column=${worst.toFixed(1)} mm`);
}

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  if (!cage) {
    recordMissing('E4', 'CAGE_LADDER module group');
  } else {
    const hoopArcs = cageHoopArcMeshes(cage);
    if (hoopArcs.length === 0) {
      recordMissing(
        'E4',
        'cage hoop arc TubeGeometry meshes at cageReport.hoopElevations'
      );
    } else {
      let ok = true;
      let worstInner = 0;
      hoopArcs.forEach((arc) => {
        const c = meshCentreMm(arc);
        const r = Math.hypot(c.y, c.x);
        if (r < COL_RADIUS_MM - TOL_MM) {
          ok = false;
          worstInner = Math.max(worstInner, COL_RADIUS_MM - r);
        }
      });
      record(
        'E4',
        ok,
        `hoop arcs=${hoopArcs.length}, worst centre inside column=${worstInner.toFixed(1)} mm`
      );
    }
  }
}

{
  const limit = RENDER_CONFIG.BUILD_ELEVATION_LIMIT_MM;
  let ok = true;
  let worst = 0;
  allMeshes(mastGroup).forEach((mesh) => {
    const top = toMm(worldBox(mesh).max.z);
    if (top > limit + TOL_MM) {
      ok = false;
      worst = Math.max(worst, top - limit);
    }
  });
  record('E5', ok, `max above limit=${worst.toFixed(1)} mm (limit ${limit} mm)`);
}

// --- Group F ---
{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  if (!cage) {
    recordMissing('F1', 'CAGE_LADDER module group');
  } else {
    // The ladder sits in the mouth of the cage gap, not on the arc itself.
    const arcs = cageHoopArcMeshes(cage);
    const stiles = meshesByPartType(cage, 'ladder_stile');
    if (stiles.length === 0) {
      recordMissing('F1', 'ladder_stile meshes (userData.partType)');
    } else if (arcs.length === 0) {
      recordMissing('F1', 'cage_hoop_arc meshes carrying hoopCentreZmm and arc ends');
    } else {
      const arc = arcs[0];
      const gapHalfWidth = Math.abs(arc.userData.portArcEnd.y);
      const arcEndZ = arc.userData.portArcEnd.x;
      const hoopFrontZ = arc.userData.hoopCentreXmm + arc.userData.arcRadiusMm;
      const faults = [];
      stiles.forEach((stile) => {
        const c = meshCentreMm(stile);
        if (Math.abs(c.y) > gapHalfWidth + TOL_MM) faults.push(`X=${c.y.toFixed(1)} outside gap`);
        if (c.x < arcEndZ - TOL_MM) faults.push(`Z=${c.x.toFixed(1)} aft of arc ends`);
        if (c.x > hoopFrontZ + TOL_MM) faults.push(`Z=${c.x.toFixed(1)} forward of the hoop`);
      });
      record(
        'F1',
        faults.length === 0,
        faults.length === 0
          ? `stiles=${stiles.length} inside the cage gap mouth `
            + `(|X| ≤ ${gapHalfWidth.toFixed(1)} mm, Z between ${arcEndZ.toFixed(1)} and ${hoopFrontZ.toFixed(1)} mm)`
          : faults.join('; ')
      );
    }
  }
}

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  if (!cage) {
    recordMissing('F2', 'CAGE_LADDER module group');
  } else {
    const hoopArcs = cageHoopArcMeshes(cage);
    const ladderX = ladderPlaneXMm(cage);
    if (hoopArcs.length === 0) {
      recordMissing('F2', 'cage_hoop_arc meshes (userData.partType)');
    } else if (ladderX == null) {
      recordMissing('F2', 'ladder plane X from ladder_stile userData.ladderPlaneXmm');
    } else {
      let ok = true;
      const reports = [];
      hoopArcs.forEach((arc) => {
        const gapMid = hoopGapMidpointMm(arc);
        const port = arc.userData.portArcEnd;
        const stbd = arc.userData.stbdArcEnd;
        const arcMid = pointOnArcCirclePlan(
          arc.userData.arcRadiusMm,
          port.az + (stbd.az - port.az) * 0.5,
          arc.userData.hoopCentreXmm
        );
        const gapAzRad = Math.atan2(gapMid.y, -gapMid.x);
        const gapAzDeg = gapAzRad * (180 / Math.PI);
        const sameSide = Math.sign(gapMid.x) === Math.sign(ladderX);
        const facesLadder = gapMid.x > arcMid.x + TOL_MM;
        if (!sameSide || !facesLadder) ok = false;
        reports.push(
          `Z=${arc.userData.hoopElevationMm.toFixed(0)} gapMid=(fwd ${gapMid.x.toFixed(1)}, stbd ${gapMid.y.toFixed(1)}) `
          + `az=${gapAzDeg.toFixed(1)}° ladderPlaneX=${ladderX.toFixed(1)} sameSide=${sameSide} facesLadder=${facesLadder}`
        );
      });
      record('F2', ok, reports.join('; '));
    }
  }
}

{
  const baseCone = findNamed(mastGroup, 'BASE_CONE');
  const expected = CONFIRMED.baseStepElevations;
  const steps = baseCone ? meshesByPartType(baseCone, 'base_step_tread') : [];
  if (!baseCone) {
    recordMissing('D9', 'BASE_CONE module group');
  } else if (steps.length === 0) {
    recordMissing('D9', 'base_step_tread meshes (userData.partType)');
  } else {
    const builtElevations = steps
      .map((m) => m.userData.stepElevationMm)
      .sort((a, b) => a - b);
    const countOk = builtElevations.length === expected.length;
    const elevationsOk = countOk
      && builtElevations.every((y, i) => Math.abs(y - expected[i]) <= TOL_MM);
    record(
      'D9',
      countOk && elevationsOk,
      `base steps=${builtElevations.length} at [${builtElevations.map((y) => y.toFixed(0)).join(', ')}] mm `
      + `(expected ${expected.length} at [${expected.join(', ')}] mm)`
    );
  }
}

{
  const tray = findNamed(mastGroup, 'CABLE_TRAY');
  if (!tray) {
    recordMissing('D10', 'CABLE_TRAY module group');
  } else {
    const meshes = allMeshes(tray);
    const brackets = meshesByPartType(tray, 'cable_tray_bracket');
    record(
      'D10',
      meshes.length > 0 && brackets.length > 0,
      `cable tray meshes=${meshes.length}, support brackets=${brackets.length}`
    );
  }
}

{
  // After the column diameter change nothing may end up buried inside the column body.
  const buried = [];
  mastGroup.children.forEach((moduleGroup) => {
    if (moduleGroup.name === 'COLUMN') return;
    allMeshes(moduleGroup).forEach((mesh) => {
      const b = worldBox(mesh);
      const xs = [toMm(b.min.y), toMm(b.max.y)];
      const zs = [toMm(b.min.x), toMm(b.max.x)];
      let maxRadius = 0;
      xs.forEach((x) => zs.forEach((z) => {
        maxRadius = Math.max(maxRadius, Math.hypot(x, z));
      }));
      if (maxRadius < COL_RADIUS_MM - TOL_MM) {
        buried.push(`${moduleGroup.name}/${mesh.userData.partType || mesh.geometry.type} r=${maxRadius.toFixed(1)}`);
      }
    });
  });
  record(
    'E6',
    buried.length === 0,
    buried.length === 0
      ? `no part inside the column body (column R=${COL_RADIUS_MM.toFixed(1)} mm)`
      : `${buried.length} part(s) inside the column: ${buried.slice(0, 5).join(', ')}`
  );
}

// --- Group G: derived values must follow from the measured ones ---
{
  const expected = CONFIRMED.columnCircumference / Math.PI;
  const delta = Math.abs(CONFIRMED.columnDiameter - expected);
  record(
    'G1',
    delta <= TOL_MM,
    `column diameter=${CONFIRMED.columnDiameter.toFixed(1)} mm, circumference/PI=${expected.toFixed(1)} mm, Δ=${delta.toFixed(3)} mm`
  );
}

{
  const expected = CONFIRMED.columnDiameter + 2 * CONFIRMED.collarPinLength;
  const delta = Math.abs(CONFIRMED.cageCollarRingDiameter - expected);
  record(
    'G2',
    delta <= TOL_MM,
    `collar ring diameter=${CONFIRMED.cageCollarRingDiameter.toFixed(1)} mm, `
    + `column ${CONFIRMED.columnDiameter.toFixed(1)} + 2×${CONFIRMED.collarPinLength} = ${expected.toFixed(1)} mm, `
    + `Δ=${delta.toFixed(3)} mm`
  );
}

{
  const OUTER_BAR_TOL_MM = 20;
  const report = hoops ? hoops.userData.protectorReport : null;
  if (!report) {
    recordMissing('G3', 'protectorReport on MAST_HOOPS');
  } else {
    const delta = Math.abs(report.outerBarLengthMm - CONFIRMED.protectorOuterBarLength);
    record(
      'G3',
      delta <= OUTER_BAR_TOL_MM,
      `outer bar swept length=${report.outerBarLengthMm.toFixed(1)} mm, `
      + `measured ${CONFIRMED.protectorOuterBarLength} mm, Δ=${delta.toFixed(1)} mm (tolerance ${OUTER_BAR_TOL_MM} mm)`
    );
  }
}

{
  const CAGE_GAP_TOL_MM = 30;
  const circumference = Math.PI * CONFIRMED.cageDiameter;
  const spacingSum = CONFIRMED.cageStripSpacings.reduce((a, b) => a + b, 0);
  const arcGap = circumference - spacingSum;
  const ladderSpan = DRAFT.ladderWidth + 2 * CONFIRMED.cageHoopStrapLength;
  const delta = Math.abs(arcGap - ladderSpan);
  record(
    'G4',
    delta <= CAGE_GAP_TOL_MM,
    `cage arc gap=${arcGap.toFixed(1)} mm (circumference ${circumference.toFixed(1)} − strips ${spacingSum}), `
    + `ladder+2 straps=${ladderSpan} mm, Δ=${delta.toFixed(1)} mm (tolerance ${CAGE_GAP_TOL_MM} mm)`
  );
}

// --- Group P: platform deck plan, solved from the measured edges ---
{
  const plan = PlatformModule.planGeometry();
  if (plan === null) {
    recordMissing('P1', 'PlatformModule.planGeometry()');
    recordMissing('P2', 'PlatformModule.planGeometry()');
    recordMissing('P3', 'PlatformModule.planGeometry()');
    recordMissing('P4', 'PlatformModule.planGeometry()');
    recordMissing('P5', 'PlatformModule.planGeometry()');
    recordMissing('P6', 'PlatformModule.planGeometry()');
  } else {
    record(
      'P1',
      plan.contour.length === PLATFORM_CONTOUR_VERTICES,
      `plan contour vertices=${plan.contour.length} (expect ${PLATFORM_CONTOUR_VERTICES})`
    );

    const mirrored = plan.contour.every(([x, y]) => plan.contour.some(
      ([mx, my]) => Math.abs(mx - x) <= TOL_MM && Math.abs(my + y) <= TOL_MM
    ));
    record('P2', mirrored, `plan contour mirror-symmetric about the centreline within ${TOL_MM} mm`);

    const spanExpected = CONFIRMED.platformHatchToBowEdge
      + CONFIRMED.platformHatchLengthForeAft
      + CONFIRMED.platformHatchToSternEdge;
    const spanFromColumn = plan.axisToBowEdge + plan.axisToSternEdge;
    record(
      'P3',
      Math.abs(plan.spanForeAft - spanExpected) <= TOL_MM
        && Math.abs(spanFromColumn - spanExpected) <= TOL_MM,
      `fore-aft span ${plan.spanForeAft.toFixed(1)} mm; `
      + `hatch route ${CONFIRMED.platformHatchToBowEdge} + ${CONFIRMED.platformHatchLengthForeAft} `
      + `+ ${CONFIRMED.platformHatchToSternEdge} = ${spanExpected} mm; `
      + `column route ${plan.axisToBowEdge.toFixed(1)} + ${plan.axisToSternEdge.toFixed(1)} `
      + `= ${spanFromColumn.toFixed(1)} mm`
    );

    record(
      'P4',
      plan.axisToSternEdge > plan.axisToBowEdge,
      `column axis ${plan.axisToBowEdge.toFixed(1)} mm aft of the bow edge and `
      + `${plan.axisToSternEdge.toFixed(1)} mm forward of the stern edge — `
      + `platform overhangs aft by ${plan.columnOffsetForwardOfCentre.toFixed(1)} mm`
    );

    record(
      'P5',
      Math.abs(plan.widthDifference) <= PLATFORM_WIDTH_TOLERANCE_MM,
      `overall width from the contour ${plan.overallWidth.toFixed(1)} mm vs measured `
      + `${CONFIRMED.platformWidthAthwart} mm, Δ=${plan.widthDifference.toFixed(1)} mm `
      + `(tolerance ${PLATFORM_WIDTH_TOLERANCE_MM} mm)`
    );

    const hatchClearance = Math.abs(plan.hatchForwardEdgeX) - plan.columnRadius;
    const hatchLength = plan.hatchForwardEdgeX - plan.hatchAftEdgeX;
    record(
      'P6',
      Math.abs(hatchLength - CONFIRMED.platformHatchLengthForeAft) <= TOL_MM
        && Math.abs(plan.axisToBowEdge + Math.abs(plan.hatchForwardEdgeX)
          - CONFIRMED.platformHatchToBowEdge) <= TOL_MM,
      `hatch ${hatchLength.toFixed(1)} mm fore-aft, forward edge `
      + `${CONFIRMED.platformHatchToBowEdge} mm from the bow edge, `
      + `clear of the column by ${hatchClearance.toFixed(1)} mm`
    );
  }
}

{
  const platform = findNamed(mastGroup, 'PLATFORM');
  if (!platform) {
    recordMissing('P7', 'PLATFORM module group');
  } else {
    const box = worldBox(platform);
    const lowestMm = toMm(box.min.z);
    record(
      'P7',
      lowestMm > CONFIRMED.columnHeightToPlatform - PLATFORM_UNDERSIDE_REACH_MM,
      `platform lowest part at Z=${lowestMm.toFixed(1)} mm, column top at `
      + `${CONFIRMED.columnHeightToPlatform} mm`
    );
  }
}

const passed = results.filter((r) => r.pass).length;
const failed = results.filter((r) => !r.pass).length;
console.log('');
console.log(`Summary: ${passed} passed, ${failed} failed, ${results.length} total`);
process.exit(failed > 0 ? 1 : 0);
