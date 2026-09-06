#!/usr/bin/env node
/**
 * Standalone DXF column-diameter check (no browser).
 * Loads the same modules as main_mast.html and verifies 1:1 mm export.
 */
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { createRequire } from 'module';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const repoRoot = join(__dirname, '..', '..');

const require = createRequire(import.meta.url);
const THREE = require(join(repoRoot, 'vendor/three.r128.min.js'));

/**
 * @param {string} relPath
 * @returns {string}
 */
function load(relPath) {
  return readFileSync(join(root, relPath), 'utf8');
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

const run = new Function(
  'THREE',
  'console',
  'Math',
  'MastViewer',
  `${bundle}
${load('js/export/export-dxf.js')}
return { MastBuilder, DxfExporter, DRAFT_REGISTRY, CONFIRMED };`
);

const mastGroup = run(THREE, console, Math, null).MastBuilder.build();
mastGroup.updateMatrixWorld(true);

const ctx = run(THREE, console, Math, { getMastGroup: () => mastGroup });
const { DxfExporter } = ctx;
const result = DxfExporter.runVerification();
const dxfText = DxfExporter.generateFromGroup(mastGroup);
const stampLines = DxfExporter.buildNotesStampLines();

/** @type {Set<string>} */
const layersInDxf = new Set();
const layerMatches = dxfText.matchAll(/^8\n([A-Z_]+)\n/gm);
for (const m of layerMatches) {
  layersInDxf.add(m[1]);
}

const expectedConfirmedLayers = ['BASE_CONE', 'COLUMN'];
const draftLayers = [...layersInDxf].filter((layer) => layer.endsWith('_DRAFT'));
const missingConfirmed = expectedConfirmedLayers.filter((layer) => !layersInDxf.has(layer));
const notesOk = stampLines.every((line) => dxfText.includes(line));
const layerExportOk = missingConfirmed.length === 0 && draftLayers.length > 0 && layersInDxf.has('NOTES');

console.log('DXF column diameter verification');
console.log(`  geometry: ${result.detail}`);
console.log(`  geometry measured: ${result.measuredDiameter} mm (expected ${result.expected})`);
console.log(`  dxf: ${result.dxfDetail}`);
console.log(`  dxf measured: ${result.dxfMeasured} mm`);
console.log(`  result: ${result.passed ? 'PASS' : 'FAIL'}`);
console.log('');
console.log('DXF layer export');
console.log(`  layers in DXF: ${[...layersInDxf].sort().join(', ')}`);
console.log(`  draft layers: ${draftLayers.sort().join(', ')}`);
console.log(`  NOTES stamp: ${notesOk ? 'PASS' : 'FAIL'}`);
console.log(`  layer export: ${layerExportOk ? 'PASS' : 'FAIL'}`);
if (missingConfirmed.length > 0) {
  console.log(`  missing confirmed layers: ${missingConfirmed.join(', ')}`);
}

process.exit(result.passed && layerExportOk && notesOk ? 0 : 1);
