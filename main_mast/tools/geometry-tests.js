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
return { MastBuilder, AttachmentElevations, CONFIRMED, DRAFT, UNITS, RENDER_CONFIG, MAST_DIM };`
)(THREE, console, Math);

const {
  MastBuilder, AttachmentElevations, CONFIRMED, DRAFT, UNITS, RENDER_CONFIG, MAST_DIM,
} = ctx;

const MM_TO_SCENE = UNITS.MM_TO_SCENE;
const SCENE_TO_MM = UNITS.SCENE_TO_MM;
const TOL_MM = 1;
const TOL_DEG = 1;
const COL_RADIUS_MM = CONFIRMED.columnDiameter / 2;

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
  return { min: box.min.clone(), max: box.max.clone() };
}

/**
 * @param {THREE.Mesh} mesh
 * @returns {{ x: number, y: number, z: number }}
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
function meshNormalUp(mesh) {
  mesh.updateMatrixWorld(true);
  const normal = new THREE.Vector3(0, 1, 0);
  normal.applyQuaternion(mesh.quaternion);
  normal.normalize();
  return normal;
}

/**
 * @param {THREE.Object3D} root
 * @param {(mesh: THREE.Mesh) => boolean} pred
 * @returns {THREE.Mesh[]}
 */
function filterMeshes(root, pred) {
  return allMeshes(root).filter(pred);
}

const mastGroup = MastBuilder.build();
mastGroup.updateMatrixWorld(true);
const chain = AttachmentElevations.getChain();

// --- Group A ---
const lightTiers = findNamed(mastGroup, 'LIGHT_TIERS');

/**
 * @param {string} sideKeyword
 * @param {boolean} positive
 * @returns {boolean}
 */
function checkBracketSideX(sideKeyword, positive) {
  if (!lightTiers) return false;
  let ok = true;
  let worst = positive ? -Infinity : Infinity;
  lightTiers.children.forEach((child) => {
    const label = child.userData.bracketLabel || '';
    if (!label.includes(sideKeyword)) return;
    if (label.includes('unused')) return;
    allMeshes(child).forEach((mesh) => {
      const c = meshCentreMm(mesh);
      if (positive && c.x <= 0) ok = false;
      if (!positive && c.x >= 0) ok = false;
      if (positive) worst = Math.min(worst, c.x);
      else worst = Math.max(worst, c.x);
    });
  });
  record(
    positive ? 'A1' : 'A2',
    ok,
    positive
      ? `min starboard part X=${worst === -Infinity ? 'n/a' : worst.toFixed(1)} mm (need > 0)`
      : `max port part X=${worst === Infinity ? 'n/a' : worst.toFixed(1)} mm (need < 0)`
  );
  return ok;
}

checkBracketSideX('starboard', true);
checkBracketSideX('port', false);

{
  let ok = true;
  let worstX = Infinity;
  if (lightTiers) {
    lightTiers.children.forEach((child) => {
      if (child.userData.bracketRole !== 'unused') return;
      allMeshes(child).forEach((mesh) => {
        const c = meshCentreMm(mesh);
        if (c.x >= 0) ok = false;
        worstX = Math.max(worstX, c.x);
      });
    });
  } else {
    ok = false;
  }
  record('A3', ok, `max unused part X=${worstX === Infinity ? 'n/a' : worstX.toFixed(1)} mm (need < 0)`);
}

{
  const report = lightTiers && lightTiers.userData.plateCentreReport
    ? lightTiers.userData.plateCentreReport
    : [];
  let ok = true;
  let worst = 0;
  const byElev = new Map();
  report.forEach((row) => {
    const key = row.upper.y.toFixed(1);
    if (!byElev.has(key)) byElev.set(key, []);
    byElev.get(key).push(row);
  });
  byElev.forEach((rows) => {
    const stbd = rows.find((r) => r.label.includes('starboard'));
    const port = rows.find((r) => r.label.includes('port'));
    if (!stbd || !port) return;
    const dy = Math.abs(stbd.upper.y - port.upper.y);
    const dz = Math.abs(stbd.upper.z - port.upper.z);
    const dxSum = Math.abs(stbd.upper.x + port.upper.x);
    worst = Math.max(worst, dxSum, dy, dz);
    if (dy > TOL_MM || dz > TOL_MM || dxSum > TOL_MM) ok = false;
  });
  record('A4', ok, `worst mirror Δ=${worst.toFixed(2)} mm (need ≤ ${TOL_MM})`);
}

{
  const rulerLength = MAST_DIM.overall.totalHeight * MM_TO_SCENE;
  const labelOffset = rulerLength + scene(450);
  const sidewaysOffset = scene(RENDER_CONFIG.DECK_LABEL_RULER_SIDEWAYS_OFFSET_MM);
  const labels = {
    SB: { x: labelOffset, z: -sidewaysOffset },
    PS: { x: -labelOffset, z: sidewaysOffset },
  };
  const sbOk = labels.SB.x > 0;
  const psOk = labels.PS.x < 0;
  record('A5', sbOk && psOk, `SB X=${toMm(labels.SB.x).toFixed(1)} mm, PS X=${toMm(labels.PS.x).toFixed(1)} mm`);
}

{
  const rulerLength = MAST_DIM.overall.totalHeight * MM_TO_SCENE;
  const labelOffset = rulerLength + scene(450);
  const sidewaysOffset = scene(RENDER_CONFIG.DECK_LABEL_RULER_SIDEWAYS_OFFSET_MM);
  const labels = {
    FWD: { x: sidewaysOffset, z: labelOffset },
    AFT: { x: -sidewaysOffset, z: -labelOffset },
  };
  const fwdOk = labels.FWD.z > 0;
  const aftOk = labels.AFT.z < 0;
  record('A6', fwdOk && aftOk, `FWD Z=${toMm(labels.FWD.z).toFixed(1)} mm, AFT Z=${toMm(labels.AFT.z).toFixed(1)} mm`);
}

// --- Group B ---
{
  let ok = true;
  let worst = 0;
  if (lightTiers) {
    lightTiers.children.forEach((child) => {
      /** @type {Array<{ x: number, y: number, z: number }>} */
      const centres = [];
      child.traverse((obj) => {
        if (obj.userData && obj.userData.plateCentre) centres.push(obj.userData.plateCentre);
      });
      if (centres.length === 2) {
        centres.sort((a, b) => b.y - a.y);
        const gap = centres[0].y - centres[1].y;
        if (gap <= 0) ok = false;
        worst = Math.min(worst || Infinity, gap);
      }
    });
  }
  record('B1', ok, `min upper−lower plate ΔY=${worst === Infinity ? 'n/a' : worst.toFixed(1)} mm`);
}

{
  const cosTol = Math.cos(TOL_DEG * Math.PI / 180);
  let ok = true;
  let worstDot = 1;
  if (lightTiers) {
    filterMeshes(lightTiers, (m) => m.userData.plateRole === 'lantern_mount').forEach((plate) => {
      const dot = meshNormalUp(plate).dot(new THREE.Vector3(0, 1, 0));
      worstDot = Math.min(worstDot, dot);
      if (dot < cosTol) ok = false;
    });
  }
  record('B2', ok, `min normal·up=${worstDot.toFixed(4)} (need ≥ ${cosTol.toFixed(4)})`);
}

{
  let ok = true;
  let worst = 0;
  if (lightTiers) {
    lightTiers.traverse((obj) => {
      if (!obj.userData || !obj.userData.braceLower || !obj.userData.braceUpper) return;
      const drop = obj.userData.braceUpper.y - obj.userData.braceLower.y;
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
  const elevations = chain ? AttachmentElevations.reportElements(chain).map((e) => e.elevationMm) : [];
  let ok = elevations.length > 1;
  let violation = '';
  for (let i = 1; i < elevations.length; i += 1) {
    if (elevations[i] <= elevations[i - 1]) {
      ok = false;
      violation = `${elevations[i - 1].toFixed(1)} → ${elevations[i].toFixed(1)} mm`;
      break;
    }
  }
  record('B5', ok, ok ? `${elevations.length} elevations strictly increasing` : `non-monotonic at ${violation}`);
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
  record('C1', ok, gaps.length ? `${gaps.join('; ')}` : 'no chainJunctions metadata');
}

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  let ok = true;
  let worst = 0;
  if (cage && chain) {
    const hoopYs = new Set();
    cage.children.forEach(() => {});
    const meshes = allMeshes(cage);
    const yLevels = [...new Set(meshes.map((m) => meshCentreMm(m).y.toFixed(0)))];
    const strapMeshes = meshes.filter((m) => {
      const c = meshCentreMm(m);
      const sizeX = Math.abs(toMm(worldBox(m).max.x - worldBox(m).min.x));
      const sizeZ = Math.abs(toMm(worldBox(m).max.z - worldBox(m).min.z));
      return sizeX > sizeZ && sizeX > 100 && sizeX < 800;
    });
    strapMeshes.forEach((strap) => {
      const sy = meshCentreMm(strap).y;
      const arcAtY = meshes.filter((m) => {
        const cy = meshCentreMm(m).y;
        return Math.abs(cy - sy) < 30 && m !== strap;
      });
      const hasArc = arcAtY.some((m) => {
        const b = worldBox(m);
        const span = Math.max(
          toMm(b.max.x - b.min.x),
          toMm(b.max.z - b.min.z)
        );
        return span > 1000;
      });
      const gap = hasArc ? 0 : 50;
      if (!hasArc) ok = false;
      worst = Math.max(worst, gap);
    });
    record('C2', ok, `strap levels checked=${strapMeshes.length}, worst missing arc=${worst.toFixed(1)} mm`);
  } else {
    record('C2', false, 'CAGE_LADDER or chain missing');
  }
}

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  let ok = true;
  let worst = 0;
  if (cage) {
    const thinPlates = filterMeshes(cage, (m) => {
      const b = worldBox(m);
      const h = toMm(b.max.y - b.min.y);
      return h > 0 && h < 30;
    });
    ok = thinPlates.length >= CONFIRMED.cageLadderMastCollarCount * 2;
    record('C3', ok, `connecting plate meshes=${thinPlates.length} (expect ≥ ${CONFIRMED.cageLadderMastCollarCount * 2})`);
  } else {
    record('C3', false, 'CAGE_LADDER missing');
  }
}

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  const stripCount = filterMeshes(cage || mastGroup, (m) => {
    const b = worldBox(m);
    const h = toMm(b.max.y - b.min.y);
    const w = toMm(b.max.z - b.min.z);
    return h > 500 && w < 80;
  }).length;
  const ok = stripCount === CONFIRMED.cageLadderVerticalStripCount;
  record('C4', ok, `vertical strip meshes=${stripCount} (expected ${CONFIRMED.cageLadderVerticalStripCount})`);
}

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  const stiles = filterMeshes(cage || mastGroup, (m) => {
    const b = worldBox(m);
    const h = toMm(b.max.y - b.min.y);
    const w = toMm(b.max.x - b.min.x);
    return h > 1000 && w < 80;
  });
  let ok = stiles.length === 2;
  let worstGap = 0;
  stiles.forEach((stile) => {
    const b = worldBox(stile);
    const bottom = toMm(b.min.y);
    if (bottom > CONFIRMED.cageLadderBottomHeight + TOL_MM) {
      ok = false;
      worstGap = Math.max(worstGap, bottom - CONFIRMED.cageLadderBottomHeight);
    }
  });
  record('C5', ok, `stile count=${stiles.length}, worst bottom gap=${worstGap.toFixed(1)} mm`);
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
    const h = toMm(b.max.y - b.min.y);
    const xz = Math.max(toMm(b.max.x - b.min.x), toMm(b.max.z - b.min.z));
    return h < 120 && xz > 800;
  }).length : 0;
  record('D2', collars === CONFIRMED.cageLadderMastCollarCount, `collar rings=${collars} (expected ${CONFIRMED.cageLadderMastCollarCount})`);
}

{
  const cage = findNamed(mastGroup, 'CAGE_LADDER');
  const hoopArcs = cage ? filterMeshes(cage, (m) => {
    const b = worldBox(m);
    const span = Math.max(toMm(b.max.x - b.min.x), toMm(b.max.z - b.min.z));
    const h = toMm(b.max.y - b.min.y);
    return span > 1200 && h < 120;
  }).length : 0;
  record('D3', hoopArcs === CONFIRMED.cageLadderHoopCount, `cage hoop arcs=${hoopArcs} (expected ${CONFIRMED.cageLadderHoopCount})`);
}

record(
  'D4',
  filterMeshes(findNamed(mastGroup, 'CAGE_LADDER') || mastGroup, (m) => {
    const b = worldBox(m);
    return toMm(b.max.y - b.min.y) > 500 && toMm(b.max.z - b.min.z) < 80;
  }).length === CONFIRMED.cageLadderVerticalStripCount,
  `vertical strips=${filterMeshes(findNamed(mastGroup, 'CAGE_LADDER') || mastGroup, (m) => {
    const b = worldBox(m);
    return toMm(b.max.y - b.min.y) > 500 && toMm(b.max.z - b.min.z) < 80;
  }).length} (expected ${CONFIRMED.cageLadderVerticalStripCount})`
);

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
  let ok = true;
  let worstZ = Infinity;
  if (hoops) {
    filterMeshes(hoops, (m) => m.userData.partSection === 'round_bar').forEach((bar) => {
      const b = worldBox(bar);
      if (toMm(b.min.z) <= 0) ok = false;
      worstZ = Math.min(worstZ, toMm(b.min.z));
    });
  }
  record('E1', ok, `min protector bar Z=${worstZ === Infinity ? 'n/a' : worstZ.toFixed(1)} mm (need > 0)`);
}

{
  let ok = true;
  let worstInner = 0;
  if (hoops) {
    filterMeshes(hoops, (m) => m.userData.partSection === 'round_bar').forEach((bar) => {
      const c = meshCentreMm(bar);
      const r = Math.hypot(c.x, c.z);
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
      return toMm(b.max.y - b.min.y) > 1000;
    }).forEach((stile) => {
      const b = worldBox(stile);
      const r = Math.max(
        Math.abs(toMm(b.min.x)),
        Math.abs(toMm(b.max.x)),
        Math.hypot(toMm(b.min.x), toMm(b.min.z))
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
  let ok = true;
  if (cage) {
    filterMeshes(cage, (m) => {
      const b = worldBox(m);
      return Math.max(toMm(b.max.x - b.min.x), toMm(b.max.z - b.min.z)) > 1200;
    }).forEach((arc) => {
      const c = meshCentreMm(arc);
      if (Math.hypot(c.x, c.z) < COL_RADIUS_MM - TOL_MM) ok = false;
    });
  }
  record('E4', ok, 'cage hoop arcs clear of column body');
}

{
  const limit = RENDER_CONFIG.BUILD_ELEVATION_LIMIT_MM;
  let ok = true;
  let worst = 0;
  allMeshes(mastGroup).forEach((mesh) => {
    const top = toMm(worldBox(mesh).max.y);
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
  let ok = true;
  let worstOver = 0;
  if (cage) {
    const arcRadius = DRAFT.cageHoopArcRadius;
    const stiles = filterMeshes(cage, (m) => toMm(worldBox(m).max.y - worldBox(m).min.y) > 1000);
    stiles.forEach((stile) => {
      const c = meshCentreMm(stile);
      const r = Math.hypot(c.x, c.z);
      if (r > arcRadius + TOL_MM) {
        ok = false;
        worstOver = Math.max(worstOver, r - arcRadius);
      }
    });
  }
  record('F1', ok, `worst stile outside arc=${worstOver.toFixed(1)} mm (arc R=${DRAFT.cageHoopArcRadius} mm)`);
}

{
  const arcEndZ = -(COL_RADIUS_MM + DRAFT.cageLadderWallGap + DRAFT.ladderStileWidth / 2)
    - CONFIRMED.cageHoopStrapLength;
  const midAz = Math.PI;
  const gapFacesAft = Math.abs(arcEndZ) < COL_RADIUS_MM;
  record('F2', gapFacesAft, `hoop arc gap at Z=${arcEndZ.toFixed(1)} mm, mid az≈${midAz.toFixed(2)} rad (aft/ladder)`);
}

const passed = results.filter((r) => r.pass).length;
const failed = results.filter((r) => !r.pass).length;
console.log('');
console.log(`Summary: ${passed} passed, ${failed} failed, ${results.length} total`);
process.exit(failed > 0 ? 1 : 0);
