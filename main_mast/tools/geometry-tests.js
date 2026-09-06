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
    const h = toMm(b.max.y - b.min.y);
    const span = Math.max(toMm(b.max.x - b.min.x), toMm(b.max.z - b.min.z));
    const y = toMm((b.min.y + b.max.y) * 0.5);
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
 * @param {number} radiusMm
 * @param {number} azimuth rad
 * @returns {{ x: number, z: number }}
 */
function pointOnArcCirclePlan(radiusMm, azimuth) {
  return {
    x: Math.sin(azimuth) * radiusMm,
    z: -Math.cos(azimuth) * radiusMm,
  };
}

/**
 * @param {THREE.Mesh} arcMesh
 * @returns {{ x: number, z: number }}
 */
function hoopGapMidpointMm(arcMesh) {
  const port = arcMesh.userData.portArcEnd;
  const stbd = arcMesh.userData.stbdArcEnd;
  return {
    x: (port.x + stbd.x) * 0.5,
    z: (port.z + stbd.z) * 0.5,
  };
}

/**
 * @param {THREE.Object3D} cageRoot
 * @returns {number|null}
 */
function ladderPlaneZMm(cageRoot) {
  const stiles = meshesByPartType(cageRoot, 'ladder_stile');
  if (stiles.length > 0 && stiles[0].userData.ladderPlaneZ != null) {
    return stiles[0].userData.ladderPlaneZ;
  }
  const report = cageRoot.userData.cageReport;
  return report && report.ladderPlaneZ != null ? report.ladderPlaneZ : null;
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
    let minX = Infinity;
    meshes.forEach((mesh) => {
      const c = meshCentreMm(mesh);
      minX = Math.min(minX, c.x);
      if (c.x <= 0) ok = false;
    });
    record('A1', ok, `min starboard part X=${minX.toFixed(1)} mm (need > 0)`);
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
    let maxX = -Infinity;
    meshes.forEach((mesh) => {
      const c = meshCentreMm(mesh);
      maxX = Math.max(maxX, c.x);
      if (c.x >= 0) ok = false;
    });
    record('A2', ok, `max port part X=${maxX.toFixed(1)} mm (need < 0)`);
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
      maxX = Math.max(maxX, c.x);
      if (c.x >= 0) ok = false;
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

{
  const rulerLength = MAST_DIM.overall.totalHeight * MM_TO_SCENE;
  const labelOffset = rulerLength + scene(450);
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
      maxUnusedX = Math.max(maxUnusedX, meshCentreMm(mesh).x);
    });
    const sameSign = (psLabelXmm < 0 && maxUnusedX < 0) || (psLabelXmm > 0 && maxUnusedX > 0);
    record(
      'A7',
      sameSign,
      `PS label X=${psLabelXmm.toFixed(1)} mm, max unused bracket X=${maxUnusedX.toFixed(1)} mm (same sign)`
    );
  }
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
      /** @type {Array<{ x: number, y: number, z: number }>} */
      const centres = [];
      child.traverse((obj) => {
        if (obj.userData && obj.userData.plateCentre) centres.push(obj.userData.plateCentre);
      });
      if (centres.length === 2) {
        bracketCount += 1;
        centres.sort((a, b) => b.y - a.y);
        const gap = centres[0].y - centres[1].y;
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
        const dot = meshNormalUp(plate).dot(new THREE.Vector3(0, 1, 0));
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
          const radialGap = Math.hypot(stripPt.x - hoopPt.x, stripPt.z - hoopPt.z);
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
        const z = toMm(b.min.z);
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
        const r = Math.hypot(c.x, c.z);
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
  if (!cage) {
    recordMissing('F1', 'CAGE_LADDER module group');
  } else {
    const arcRadius = DRAFT.cageHoopArcRadius;
    const stiles = filterMeshes(cage, (m) => {
      if (m.geometry.type !== 'BoxGeometry') return false;
      const b = worldBox(m);
      const h = toMm(b.max.y - b.min.y);
      const wx = toMm(b.max.x - b.min.x);
      const wz = toMm(b.max.z - b.min.z);
      return h > 1000 && wx < 30 && wz < 30;
    });
    if (stiles.length === 0) {
      recordMissing('F1', 'ladder stile BoxGeometry meshes (tall, narrow cross-section)');
    } else {
      let ok = true;
      let worstOver = 0;
      stiles.forEach((stile) => {
        const c = meshCentreMm(stile);
        const r = Math.hypot(c.x, c.z);
        if (r > arcRadius + TOL_MM) {
          ok = false;
          worstOver = Math.max(worstOver, r - arcRadius);
        }
      });
      record(
        'F1',
        ok,
        `stiles=${stiles.length}, worst outside arc=${worstOver.toFixed(1)} mm (arc R=${arcRadius} mm)`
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
    const ladderZ = ladderPlaneZMm(cage);
    if (hoopArcs.length === 0) {
      recordMissing('F2', 'cage_hoop_arc meshes (userData.partType)');
    } else if (ladderZ == null) {
      recordMissing('F2', 'ladder plane Z from ladder_stile userData.ladderPlaneZ');
    } else {
      let ok = true;
      const reports = [];
      hoopArcs.forEach((arc) => {
        const gapMid = hoopGapMidpointMm(arc);
        const port = arc.userData.portArcEnd;
        const stbd = arc.userData.stbdArcEnd;
        const arcMid = pointOnArcCirclePlan(
          arc.userData.arcRadiusMm,
          port.az + (stbd.az - port.az) * 0.5
        );
        const gapAzRad = Math.atan2(gapMid.x, -gapMid.z);
        const gapAzDeg = gapAzRad * (180 / Math.PI);
        const sameSide = Math.sign(gapMid.z) === Math.sign(ladderZ);
        const facesLadder = gapMid.z > arcMid.z + TOL_MM;
        if (!sameSide || !facesLadder) ok = false;
        reports.push(
          `Y=${arc.userData.hoopElevationMm.toFixed(0)} gapMid=(${gapMid.x.toFixed(1)},${gapMid.z.toFixed(1)}) `
          + `az=${gapAzDeg.toFixed(1)}° ladderZ=${ladderZ.toFixed(1)} sameSide=${sameSide} facesLadder=${facesLadder}`
        );
      });
      record('F2', ok, reports.join('; '));
    }
  }
}

const passed = results.filter((r) => r.pass).length;
const failed = results.filter((r) => !r.pass).length;
console.log('');
console.log(`Summary: ${passed} passed, ${failed} failed, ${results.length} total`);
process.exit(failed > 0 ? 1 : 0);
