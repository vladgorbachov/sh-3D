/**
 * Module: base_cone — triangular gusset plates with a top flange, and bow-sector step rungs
 * at the column foot.
 */

/* global THREE, CONFIRMED, DRAFT, UNITS, DimResolve, GeomBuild, ModuleMeta */

const BaseConeModule = (() => {
  const dColumnDiameter = DimResolve.resolve(CONFIRMED.columnDiameter, null);
  const dGussetBase = DimResolve.resolve(CONFIRMED.gussetBaseLength, null);
  const dGussetSlope = DimResolve.resolve(CONFIRMED.gussetSlopeLength, null);
  const dGussetHeight = DimResolve.resolve(CONFIRMED.gussetHeight, null);
  const dGussetOffset = DimResolve.resolve(CONFIRMED.baseGussetAngularOffset, null);
  const dFlangeWidth = DimResolve.resolve(CONFIRMED.gussetTopFlangeWidth, null);
  const dStepCount = DimResolve.resolve(CONFIRMED.baseStepRungCount, null);
  const dStepSector = DimResolve.resolve(CONFIRMED.baseStepSector, null);
  const dStepElevations = DimResolve.resolve(CONFIRMED.baseStepElevations, null);
  const dStepReach = DimResolve.resolve(CONFIRMED.baseStepReach, null);
  const dStepWidth = DimResolve.resolve(CONFIRMED.baseStepWidth, null);
  const dStepEndDrop = DimResolve.resolve(CONFIRMED.baseStepEndDrop, null);
  const dPlateT = DimResolve.resolve(null, DRAFT.gussetPlateThickness);
  const dFlangeT = DimResolve.resolve(null, DRAFT.gussetTopFlangeThickness);
  const dStepBarDia = DimResolve.resolve(null, DRAFT.baseStepBarDiameter);

  const GUSSET_COUNT = 4; // derived from photo layout
  const DEG_TO_RAD = Math.PI / 180; // derived from Math.PI
  const SLOPE_MISMATCH_TOLERANCE_MM = 30; // derived from gusset triangle closure check

  const dimMap = {
    columnDiameter: dColumnDiameter,
    gussetBaseLength: dGussetBase,
    gussetHeight: dGussetHeight,
    gussetTopFlangeWidth: dFlangeWidth,
    baseGussetAngularOffset: dGussetOffset,
    baseStepRungCount: dStepCount,
    baseStepElevations: dStepElevations,
    baseStepReach: dStepReach,
    baseStepWidth: dStepWidth,
    baseStepEndDrop: dStepEndDrop,
    gussetPlateThickness: dPlateT,
    gussetTopFlangeThickness: dFlangeT,
    baseStepBarDiameter: dStepBarDia,
  };

  const meta = {
    ...ModuleMeta.fromDimMap(dimMap),
    usedConstants: [
      'columnDiameter',
      'gussetBaseLength',
      'gussetSlopeLength',
      'gussetHeight',
      'gussetTopFlangeWidth',
      'baseGussetAngularOffset',
      'baseStepRungCount',
      'baseStepSector',
      'baseStepElevations',
      'baseStepReach',
      'baseStepWidth',
      'baseStepEndDrop',
      'gussetPlateThickness',
      'gussetTopFlangeThickness',
      'baseStepBarDiameter',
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
   * @param {string|null} sector
   * @returns {number|null} azimuth rad, outward horizontal direction from column axis
   */
  function sectorAzimuth(sector) {
    if (sector === 'bow') return Math.PI;
    if (sector === 'aft') return 0;
    if (sector === 'port') return -Math.PI / 2;
    if (sector === 'starboard') return Math.PI / 2;
    return null;
  }

  /**
   * @param {number} azimuth rad
   * @param {number} radiusMm
   * @returns {{ x: number, z: number }}
   */
  function radialPoint(azimuth, radiusMm) {
    return {
      x: Math.sin(azimuth) * radiusMm,
      z: -Math.cos(azimuth) * radiusMm,
    };
  }

  /**
   * @param {number} offsetDeg
   * @returns {number[]}
   */
  function gussetYawsFromOffset(offsetDeg) {
    const baseRad = offsetDeg * DEG_TO_RAD;
    const yaws = [];
    for (let i = 0; i < GUSSET_COUNT; i += 1) {
      yaws.push(baseRad + i * Math.PI / 2);
    }
    return yaws;
  }

  /**
   * Confirmed triangle outline — exported to DXF.
   * @param {number} yaw rad
   * @returns {THREE.Line}
   */
  function makeGussetOutline(yaw) {
    const sources = [dColumnDiameter.source, dGussetBase.source, dGussetHeight.source];
    const inner = scene(dColumnDiameter.value / 2);
    const base = scene(dGussetBase.value);
    const h = scene(dGussetHeight.value);
    const pts = [
      new THREE.Vector3(inner, 0, 0),
      new THREE.Vector3(inner + base, 0, 0),
      new THREE.Vector3(inner, h, 0),
      new THREE.Vector3(inner, 0, 0),
    ];
    const line = GeomBuild.line(new THREE.BufferGeometry().setFromPoints(pts), sources);
    line.rotation.y = yaw;
    return line;
  }

  /**
   * Draft solid plate — 3D only, excluded from DXF.
   * @param {number} yaw rad
   * @returns {THREE.Mesh}
   */
  function makeGussetSolid(yaw) {
    const sources = [dPlateT.source];
    const inner = scene(dColumnDiameter.value / 2);
    const base = scene(dGussetBase.value);
    const h = scene(dGussetHeight.value);
    const t = scene(dPlateT.value);

    const shape = new THREE.Shape();
    shape.moveTo(inner, 0);
    shape.lineTo(inner + base, 0);
    shape.lineTo(inner, h);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false });
    geo.translate(0, 0, -t / 2);
    const plate = GeomBuild.mesh(geo, sources);
    plate.rotation.y = yaw;
    return plate;
  }

  /**
   * Flat flange plate along the full sloping edge, forming a T in section with the gusset plate.
   * @param {number} yaw rad
   * @returns {THREE.Mesh}
   */
  function makeGussetTopFlange(yaw) {
    const sources = [dFlangeWidth.source, dFlangeT.source];
    const innerMm = dColumnDiameter.value / 2;
    const baseMm = dGussetBase.value;
    const heightMm = dGussetHeight.value;
    const flangeWidthMm = dFlangeWidth.value;
    const flangeThickMm = dFlangeT.value;

    const slopeLenMm = Math.hypot(baseMm, heightMm);
    const outwardX = heightMm / slopeLenMm;
    const outwardY = baseMm / slopeLenMm;
    const midXmm = innerMm + baseMm / 2 + outwardX * flangeThickMm / 2;
    const midYmm = heightMm / 2 + outwardY * flangeThickMm / 2;

    const flange = GeomBuild.mesh(
      new THREE.BoxGeometry(scene(slopeLenMm), scene(flangeThickMm), scene(flangeWidthMm)),
      sources
    );
    flange.position.set(scene(midXmm), scene(midYmm), 0);
    flange.rotation.z = Math.atan2(heightMm, -baseMm);
    flange.userData.partType = 'gusset_top_flange';
    flange.userData.slopeLengthMm = slopeLenMm;

    const holder = new THREE.Group();
    holder.rotation.y = yaw;
    holder.add(flange);
    return holder;
  }

  /**
   * U-shaped step rung welded to the column: legs out along the sector direction, a downward
   * bend at the free end, then the tread bar across at the lower level.
   * @param {THREE.Group} grp
   * @param {number} yMm elevation mm
   * @param {number} colRadiusMm
   * @param {number} azimuth rad
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function addStepRung(grp, yMm, colRadiusMm, azimuth, sources) {
    const barR = scene(dStepBarDia.value / 2);
    const reach = dStepReach.value;
    const halfW = dStepWidth.value / 2;
    const dropMm = dStepEndDrop.value;
    const y = scene(yMm);
    const yTread = scene(yMm - dropMm);
    const halfAngle = halfW / colRadiusMm;
    const wallA = radialPoint(azimuth - halfAngle, colRadiusMm);
    const wallB = radialPoint(azimuth + halfAngle, colRadiusMm);
    const outX = Math.sin(azimuth);
    const outZ = -Math.cos(azimuth);
    const outerA = { x: wallA.x + outX * reach, z: wallA.z + outZ * reach };
    const outerB = { x: wallB.x + outX * reach, z: wallB.z + outZ * reach };

    const ptWallA = new THREE.Vector3(scene(wallA.x), y, scene(wallA.z));
    const ptOuterA = new THREE.Vector3(scene(outerA.x), y, scene(outerA.z));
    const ptTreadA = new THREE.Vector3(scene(outerA.x), yTread, scene(outerA.z));
    const ptTreadB = new THREE.Vector3(scene(outerB.x), yTread, scene(outerB.z));
    const ptOuterB = new THREE.Vector3(scene(outerB.x), y, scene(outerB.z));
    const ptWallB = new THREE.Vector3(scene(wallB.x), y, scene(wallB.z));

    const legA = GeomBuild.pipe(ptWallA, ptOuterA, barR, sources);
    const bendA = GeomBuild.pipe(ptOuterA, ptTreadA, barR, sources);
    const tread = GeomBuild.pipe(ptTreadA, ptTreadB, barR, sources);
    const bendB = GeomBuild.pipe(ptTreadB, ptOuterB, barR, sources);
    const legB = GeomBuild.pipe(ptOuterB, ptWallB, barR, sources);

    [legA, bendA, tread, bendB, legB].forEach((part) => {
      part.userData.partType = 'base_step';
      part.userData.stepElevationMm = yMm;
      grp.add(part);
    });
    tread.userData.partType = 'base_step_tread';
  }

  /**
   * The triangle is over-determined: base, height and sloping edge were all measured.
   * @param {number} slopeLenMm built sloping edge from base and height
   */
  function logGussetTriangleCheck(slopeLenMm) {
    const measured = dGussetSlope.value;
    if (measured == null) return;
    const deltaMm = Math.abs(slopeLenMm - measured);
    console.info(
      `[base_cone] gusset sloping edge built from base and height: ${slopeLenMm.toFixed(1)} mm; `
      + `measured ${measured} mm; difference ${deltaMm.toFixed(1)} mm`
    );
    if (deltaMm > SLOPE_MISMATCH_TOLERANCE_MM) {
      console.error(
        `[base_cone] gusset triangle does not close: base ${dGussetBase.value} mm, `
        + `height ${dGussetHeight.value} mm and sloping edge ${measured} mm differ by `
        + `${deltaMm.toFixed(1)} mm`
      );
    }
  }

  /**
   * @returns {THREE.Group|null}
   */
  function build() {
    if (
      Object.values(dimMap).some((d) => d.value === null)
      || dStepSector.value === null
    ) {
      return null;
    }

    const stepElevations = dStepElevations.value;
    if (!Array.isArray(stepElevations) || stepElevations.length !== dStepCount.value) {
      console.error(
        `[base_cone] baseStepElevations holds ${
          Array.isArray(stepElevations) ? stepElevations.length : 0
        } entries, expected baseStepRungCount ${dStepCount.value}`
      );
      return null;
    }

    const stepAzimuth = sectorAzimuth(dStepSector.value);
    if (stepAzimuth === null) {
      console.error('[base_cone] baseStepSector must be bow, aft, port, or starboard');
      return null;
    }

    const grp = new THREE.Group();
    grp.name = 'BASE_CONE';

    gussetYawsFromOffset(dGussetOffset.value).forEach((yaw) => {
      grp.add(makeGussetOutline(yaw));
      grp.add(makeGussetSolid(yaw));
      grp.add(makeGussetTopFlange(yaw));
    });

    logGussetTriangleCheck(Math.hypot(dGussetBase.value, dGussetHeight.value));

    const colRadius = dColumnDiameter.value / 2;
    const stepSources = [
      dStepElevations.source,
      dStepReach.source,
      dStepWidth.source,
      dStepEndDrop.source,
      dStepBarDia.source,
    ];

    const topStepY = Math.max(...stepElevations);
    if (topStepY > dGussetHeight.value) {
      console.warn(
        `[base_cone] top base step at ${topStepY} mm exceeds gusset height ${dGussetHeight.value} mm — expected below gusset top per field photos`
      );
    }

    for (let i = 1; i < stepElevations.length; i += 1) {
      if (stepElevations[i] <= stepElevations[i - 1]) {
        console.error(
          `[base_cone] baseStepElevations not ascending: `
          + `${stepElevations[i - 1]} mm then ${stepElevations[i]} mm`
        );
      }
    }

    stepElevations.forEach((yMm) => {
      addStepRung(grp, yMm, colRadius, stepAzimuth, stepSources);
    });

    console.info(
      `[base_cone] base steps at ${stepElevations.join(', ')} mm above TOP DECK `
      + `(reach ${dStepReach.value} mm, width ${dStepWidth.value} mm, end drop ${dStepEndDrop.value} mm)`
    );

    return grp;
  }

  return { name: 'base_cone', build, meta };
})();
