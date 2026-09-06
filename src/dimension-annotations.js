"use strict";

let dimensionsGroup;

const DIM_ANNOT_COLOR = 0x6b7a8d;

/**
 * Tick half-length derived from DIMENSIONS air-draft scale.
 * @returns {number}
 */
function dimensionTickHalf() {
  return DIMENSIONS.top_z / DIMENSIONS.air_draft.value;
}

/**
 * Dimension line with end ticks perpendicular to the measured axis.
 * @param {THREE.Group} group
 * @param {THREE.Vector3} a
 * @param {THREE.Vector3} b
 * @param {THREE.Vector3} tickDir - unit direction for tick marks at each end
 * @param {number} tickHalf
 * @param {THREE.Material} mat
 */
function addDimensionSegment(group, a, b, tickDir, tickHalf, mat) {
  group.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([a, b]),
    mat
  ));
  const td = tickDir.clone().multiplyScalar(tickHalf);
  for (const end of [a, b]) {
    group.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        end.clone().sub(td),
        end.clone().add(td)
      ]),
      mat
    ));
  }
}

/**
 * Beam dimension across Y at a fixed X station.
 * @param {THREE.Group} group
 */
function buildBeamDimension(group) {
  const beam = DIMENSIONS.annotate.beam;
  const halfB = DIMENSIONS.beam / 2;
  const tick = dimensionTickHalf();
  const mat = new THREE.LineBasicMaterial({ color: DIM_ANNOT_COLOR });
  const tickDir = new THREE.Vector3(0, 0, 1);

  addDimensionSegment(
    group,
    new THREE.Vector3(beam.at_x, -halfB, beam.z),
    new THREE.Vector3(beam.at_x, halfB, beam.z),
    tickDir,
    tick,
    mat
  );
  addLabel(
    beam.label,
    new THREE.Vector3(beam.at_x, 0, beam.z + tick * 3),
    DIM_ANNOT_COLOR,
    group
  );
}

/**
 * Air-draft height dimension along Z at the starboard side.
 * @param {THREE.Group} group
 */
function buildHeightDimension(group) {
  const height = DIMENSIONS.annotate.height;
  const beam = DIMENSIONS.annotate.beam;
  const y = DIMENSIONS.beam / 2;
  const tick = dimensionTickHalf();
  const mat = new THREE.LineBasicMaterial({ color: DIM_ANNOT_COLOR });
  const tickDir = new THREE.Vector3(0, 1, 0);

  addDimensionSegment(
    group,
    new THREE.Vector3(beam.at_x, y, height.from_z),
    new THREE.Vector3(beam.at_x, y, height.to_z),
    tickDir,
    tick,
    mat
  );
  addLabel(
    height.label,
    new THREE.Vector3(beam.at_x, y + tick * 4, (height.from_z + height.to_z) / 2),
    DIM_ANNOT_COLOR,
    group
  );
}

/**
 * Beam and air-draft height — grouped with grid / X annotations.
 */
function buildDimensionAnnotations() {
  dimensionsGroup = new THREE.Group();
  dimensionsGroup.name = "dimensions";
  buildBeamDimension(dimensionsGroup);
  buildHeightDimension(dimensionsGroup);
  gridGroup.add(dimensionsGroup);
}
