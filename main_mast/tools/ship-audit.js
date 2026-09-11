#!/usr/bin/env node
/**
 * Ship-frame audit: prints the extent of every module in ship coordinates.
 * X fore-aft (+bow), Y athwartships (+starboard), Z vertical (+up), millimetres.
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

const bundle = [
  'js/dimensions/confirmed.js',
  'js/dimensions/draft.js',
  'js/dimensions/missing.js',
  'js/core/units.js',
  'js/core/coordinate-system.js',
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
].map((p) => readFileSync(join(ROOT, p), 'utf8')).join('\n');

const silent = { log() {}, info() {}, warn() {}, error() {} };
const ctx = new Function('THREE', 'console', 'Math', `${bundle}
return { MastBuilder, UNITS, COORDINATE_SYSTEM };`)(THREE, silent, Math);

const { MastBuilder, UNITS, COORDINATE_SYSTEM } = ctx;
const SCENE_TO_MM = UNITS.SCENE_TO_MM;

const mast = MastBuilder.build();
mast.updateMatrixWorld(true);

const groups = new Map();
mast.children.forEach((child) => {
  const box = new THREE.Box3().setFromObject(child);
  if (!Number.isFinite(box.min.x)) return;
  const lo = COORDINATE_SYSTEM.threeMmToShipMm({
    x: box.min.x * SCENE_TO_MM, y: box.min.y * SCENE_TO_MM, z: box.min.z * SCENE_TO_MM,
  });
  const hi = COORDINATE_SYSTEM.threeMmToShipMm({
    x: box.max.x * SCENE_TO_MM, y: box.max.y * SCENE_TO_MM, z: box.max.z * SCENE_TO_MM,
  });
  groups.set(child.name, {
    x: [Math.min(lo.x, hi.x), Math.max(lo.x, hi.x)],
    y: [Math.min(lo.y, hi.y), Math.max(lo.y, hi.y)],
    z: [Math.min(lo.z, hi.z), Math.max(lo.z, hi.z)],
  });
});

const fmt = (pair) => `${pair[0].toFixed(1).padStart(9)} … ${pair[1].toFixed(1).padStart(9)}`;
console.log('module              X fore-aft (+bow)          Y athwart (+stbd)         Z vertical (+up)');
groups.forEach((ext, name) => {
  console.log(
    `${name.padEnd(18)} ${fmt(ext.x)}   ${fmt(ext.y)}   ${fmt(ext.z)}`
  );
});

let negativeZ = 0;
mast.traverse((o) => {
  if (!o.isMesh && !o.isLine) return;
  const box = new THREE.Box3().setFromObject(o);
  if (!Number.isFinite(box.min.y) || !Number.isFinite(box.max.y)) return;
  const zMm = Math.min(box.min.y, box.max.y) * SCENE_TO_MM;
  if (zMm < -1) negativeZ += 1;
});
console.log(`\nparts below Z = 0: ${negativeZ}`);
