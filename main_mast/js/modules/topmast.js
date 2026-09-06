/**
 * Module: topmast — pyramidal lattice frame above platform (photo / field only).
 * No drawing. Built from confirmed + draft.js parameters.
 *
 * Brace topology: four corner legs, horizontal belts per tier, face-plane
 * diagonals only (no volume-crossing struts).
 */

/* global THREE, CONFIRMED, DRAFT, UNITS, DimResolve, GeomBuild, ModuleMeta, RENDER_CONFIG */

const TopmastModule = (() => {
  const dColH = DimResolve.resolve(CONFIRMED.columnHeightToPlatform, null);
  const dDeckT = DimResolve.resolve(null, DRAFT.platformDeckThickness);
  const dMastOverall = DimResolve.resolve(CONFIRMED.mastOverallHeight, null);
  const dFootX = DimResolve.resolve(null, DRAFT.topmastFootOffsetX);
  const dFootZ = DimResolve.resolve(null, DRAFT.topmastFootOffsetZ);
  const dBaseSide = DimResolve.resolve(null, DRAFT.topmastBaseSide);
  const dTopSide = DimResolve.resolve(null, DRAFT.topmastTopSide);
  const dTiers = DimResolve.resolve(null, DRAFT.topmastBraceTierCount);
  const dLegDia = DimResolve.resolve(null, DRAFT.topmastLegTubeDiameter);
  const dBraceDia = DimResolve.resolve(null, DRAFT.topmastBraceTubeDiameter);
  const dLightDia = DimResolve.resolve(null, DRAFT.topmastTopLightBodyDia);
  const dLightH = DimResolve.resolve(null, DRAFT.topmastTopLightHeight);
  const dLadderW = DimResolve.resolve(null, DRAFT.topmastLadderWidth);
  const dRungSpace = DimResolve.resolve(null, DRAFT.topmastLadderRungSpacing);
  const dLadderBarDia = DimResolve.resolve(null, DRAFT.topmastLadderBarDiameter);
  const dHoopSpace = DimResolve.resolve(null, DRAFT.topmastCageHoopSpacing);
  const dHoopR = DimResolve.resolve(null, DRAFT.topmastCageHoopRadius);

  const TOPMAST_MIN_HEIGHT_MM = 500; // derived from minimum plausible lattice height
  const TOPMAST_CORNER_COUNT = 4; // derived from square lattice plan topology
  const TOPMAST_RING_PORT_AFT = 3; // derived from square ring CCW vertex order (port-aft corner)
  const TOPMAST_RING_STBD_BOW = 1; // derived from square ring CCW vertex order (stbd-bow corner)
  const TOPMAST_FACE_EDGES = Object.freeze([[0, 1], [1, 2], [2, 3], [3, 0]]); // derived from square face edge pairs

  const dimMap = {
    topmastFootOffsetX: dFootX,
    topmastFootOffsetZ: dFootZ,
    topmastBaseSide: dBaseSide,
    topmastTopSide: dTopSide,
    topmastBraceTierCount: dTiers,
    topmastLegTubeDiameter: dLegDia,
    topmastBraceTubeDiameter: dBraceDia,
    topmastTopLightBodyDia: dLightDia,
    topmastTopLightHeight: dLightH,
    topmastLadderWidth: dLadderW,
    topmastLadderRungSpacing: dRungSpace,
    topmastLadderBarDiameter: dLadderBarDia,
    topmastCageHoopSpacing: dHoopSpace,
    topmastCageHoopRadius: dHoopR,
  };

  const meta = {
    ...ModuleMeta.fromDimMap(dimMap),
    usedConstants: [
      'columnHeightToPlatform',
      'platformDeckThickness',
      'mastOverallHeight',
      ...Object.keys(dimMap),
    ],
  };

  /**
   * @param {number} mm
   * @returns {number}
   */
  function scene(mm) {
    return mm * UNITS.MM_TO_SCENE;
  }

  /**
   * Lattice foot and height from confirmed mast envelope.
   * @returns {{ footY: number, height: number }|null}
   */
  function resolveVerticals() {
    if (dColH.value === null || dDeckT.value === null || dMastOverall.value === null) return null;
    const footY = dColH.value + dDeckT.value;
    const height = dMastOverall.value - dColH.value - dDeckT.value;
    if (height <= 0) {
      console.error(
        `[topmast] computed height ${height} mm is not positive `
        + `(mastOverallHeight ${dMastOverall.value} − columnHeightToPlatform ${dColH.value} `
        + `− platformDeckThickness ${dDeckT.value})`
      );
      return null;
    }
    if (height < TOPMAST_MIN_HEIGHT_MM) {
      console.error(
        `[topmast] computed height ${height} mm is implausibly small `
        + `(minimum ${TOPMAST_MIN_HEIGHT_MM} mm)`
      );
      return null;
    }
    return { footY, height };
  }

  /**
   * Square ring corners CCW from above: port-bow, stbd-bow, stbd-aft, port-aft.
   * @param {number} halfSide mm
   * @param {number} yAbs mm absolute Y
   * @returns {THREE.Vector3[]}
   */
  function squareRing(halfSide, yAbs) {
    const h = scene(halfSide);
    const y = scene(yAbs);
    const ox = scene(dFootX.value);
    const oz = scene(dFootZ.value);
    return [
      new THREE.Vector3(ox - h, y, oz + h),
      new THREE.Vector3(ox + h, y, oz + h),
      new THREE.Vector3(ox + h, y, oz - h),
      new THREE.Vector3(ox - h, y, oz - h),
    ];
  }

  /**
   * @param {THREE.Group} grp
   * @param {THREE.Vector3} a
   * @param {THREE.Vector3} b
   * @param {number} radius scene units
   * @param {'leg'|'brace'} kind
   */
  function addMember(grp, a, b, radius, kind) {
    const src = kind === 'leg' ? dLegDia.source : dBraceDia.source;
    grp.add(GeomBuild.pipe(a, b, radius, [src]));
  }

  /**
   * @param {THREE.Group} grp
   * @param {number} footY mm
   * @param {number} height mm
   */
  function buildLadder(grp, footY, height) {
    const sources = [dLadderW.source, dRungSpace.source, dLadderBarDia.source, dHoopSpace.source, dHoopR.source];
    const barR = scene(dLadderBarDia.value / 2);
    const halfWmm = dLadderW.value / 2;
    const topY = footY + height;
    const xCentre = dFootX.value;
    const zRail = dFootZ.value - dTopSide.value / 2 + halfWmm;

    const leftX = scene(xCentre - halfWmm);
    const rightX = scene(xCentre + halfWmm);
    const z = scene(zRail);
    const yStart = scene(footY + dLadderBarDia.value);
    const yEnd = scene(topY);

    grp.add(GeomBuild.pipe(
      new THREE.Vector3(leftX, yStart, z),
      new THREE.Vector3(leftX, yEnd, z),
      barR,
      sources
    ));
    grp.add(GeomBuild.pipe(
      new THREE.Vector3(rightX, yStart, z),
      new THREE.Vector3(rightX, yEnd, z),
      barR,
      sources
    ));

    for (let y = footY + dRungSpace.value; y < topY; y += dRungSpace.value) {
      grp.add(GeomBuild.pipe(
        new THREE.Vector3(leftX, scene(y), z),
        new THREE.Vector3(rightX, scene(y), z),
        barR,
        sources
      ));
    }

    for (let y = footY + dHoopSpace.value; y < topY; y += dHoopSpace.value) {
      const hoopY = scene(y);
      const hoopPts = [
        new THREE.Vector3(leftX, hoopY, z),
        new THREE.Vector3(leftX, hoopY, z + scene(dHoopR.value)),
        new THREE.Vector3(rightX, hoopY, z + scene(dHoopR.value)),
        new THREE.Vector3(rightX, hoopY, z),
      ];
      for (let i = 0; i < hoopPts.length - 1; i++) {
        grp.add(GeomBuild.pipe(hoopPts[i], hoopPts[i + 1], barR, sources));
      }
    }
  }

  /**
   * Horizontal cross beams at top belt (along X and Z through centre).
   * @param {THREE.Group} grp
   * @param {THREE.Vector3[]} topRing
   * @param {number} braceR scene units
   */
  function buildTopCrossBeams(grp, topRing, braceR) {
    const ox = topRing[0].x + (topRing[TOPMAST_RING_STBD_BOW].x - topRing[0].x) / 2;
    const oz = topRing[0].z + (topRing[TOPMAST_RING_PORT_AFT].z - topRing[0].z) / 2;
    const y = topRing[0].y;
    const halfX = (topRing[TOPMAST_RING_STBD_BOW].x - topRing[0].x) / 2;
    const halfZ = (topRing[0].z - topRing[TOPMAST_RING_PORT_AFT].z) / 2;
    const crossSources = ['confirmed', dTopSide.source];
    grp.add(GeomBuild.pipe(
      new THREE.Vector3(ox - halfX, y, oz),
      new THREE.Vector3(ox + halfX, y, oz),
      braceR,
      crossSources
    ));
    grp.add(GeomBuild.pipe(
      new THREE.Vector3(ox, y, oz - halfZ),
      new THREE.Vector3(ox, y, oz + halfZ),
      braceR,
      crossSources
    ));
  }

  /**
   * @returns {THREE.Group|null}
   */
  function build() {
    const verticals = resolveVerticals();
    if (verticals === null) return null;

    const required = Object.values(dimMap);
    if (required.some((d) => d.value === null)) return null;
    if (dTopSide.value >= dBaseSide.value) {
      console.error('[topmast] topmastTopSide must be less than topmastBaseSide (pyramid narrows upward)');
      return null;
    }
    if (dTiers.value < 1) {
      console.error('[topmast] topmastBraceTierCount must be at least 1');
      return null;
    }

    const { footY, height } = verticals;
    const grp = new THREE.Group();
    grp.name = 'TOPMAST';

    const legR = scene(dLegDia.value / 2);
    const braceR = scene(dBraceDia.value / 2);
    const baseHalf = dBaseSide.value / 2;
    const topHalf = dTopSide.value / 2;
    const topY = footY + height;

    /** @type {THREE.Vector3[][]} */
    const rings = [];
    for (let tier = 0; tier <= dTiers.value; tier++) {
      const t = tier / dTiers.value;
      const half = baseHalf + t * (topHalf - baseHalf);
      const yAbs = footY + t * height;
      rings.push(squareRing(half, yAbs));
    }

    for (let corner = 0; corner < TOPMAST_CORNER_COUNT; corner++) {
      addMember(grp, rings[0][corner], rings[rings.length - 1][corner], legR, 'leg');
    }

    rings.forEach((ring) => {
      for (let i = 0; i < TOPMAST_CORNER_COUNT; i++) {
        addMember(grp, ring[i], ring[(i + 1) % TOPMAST_CORNER_COUNT], braceR, 'brace');
      }
    });

    for (let tier = 0; tier < dTiers.value; tier++) {
      TOPMAST_FACE_EDGES.forEach(([a, b]) => {
        addMember(grp, rings[tier][a], rings[tier + 1][b], braceR, 'brace');
        addMember(grp, rings[tier][b], rings[tier + 1][a], braceR, 'brace');
      });
    }

    buildTopCrossBeams(grp, rings[rings.length - 1], braceR);

    const light = GeomBuild.mesh(
      new THREE.CylinderGeometry(
        scene(dLightDia.value / 2),
        scene(dLightDia.value / 2),
        scene(dLightH.value),
        RENDER_CONFIG.CYLINDER_RADIAL_SEGMENTS
      ),
      [dLightDia.source, dLightH.source]
    );
    light.position.set(scene(dFootX.value), scene(topY + dLightH.value / 2), scene(dFootZ.value));
    grp.add(light);

    buildLadder(grp, footY, height);

    return grp;
  }

  return {
    name: 'topmast',
    build,
    meta,
  };
})();
