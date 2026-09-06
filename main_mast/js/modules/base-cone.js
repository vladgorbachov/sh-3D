/**
 * Module: base_cone — triangular gusset plates and bow-sector step rungs at column foot.
 */

/* global THREE, CONFIRMED, DRAFT, UNITS, DimResolve, GeomBuild, ModuleMeta */

const BaseConeModule = (() => {
  const dColumnDiameter = DimResolve.resolve(CONFIRMED.columnDiameter, null);
  const dGussetBase = DimResolve.resolve(CONFIRMED.gussetBaseLength, null);
  const dGussetHeight = DimResolve.resolve(CONFIRMED.gussetHeight, null);
  const dGussetOffset = DimResolve.resolve(CONFIRMED.baseGussetAngularOffset, null);
  const dStepCount = DimResolve.resolve(CONFIRMED.baseStepRungCount, null);
  const dStepSector = DimResolve.resolve(CONFIRMED.baseStepSector, null);
  const dPlateT = DimResolve.resolve(null, DRAFT.gussetPlateThickness);
  const dStepLow = DimResolve.resolve(null, DRAFT.baseStepLowestElevation);
  const dStepSpace = DimResolve.resolve(null, DRAFT.baseStepVerticalSpacing);
  const dStepReach = DimResolve.resolve(null, DRAFT.baseStepReach);
  const dStepWidth = DimResolve.resolve(null, DRAFT.baseStepWidth);
  const dStepBarDia = DimResolve.resolve(null, DRAFT.baseStepBarDiameter);

  const GUSSET_COUNT = 4; // derived from photo layout
  const DEG_TO_RAD = Math.PI / 180; // derived from Math.PI

  const dimMap = {
    columnDiameter: dColumnDiameter,
    gussetBaseLength: dGussetBase,
    gussetHeight: dGussetHeight,
    baseGussetAngularOffset: dGussetOffset,
    baseStepRungCount: dStepCount,
    gussetPlateThickness: dPlateT,
    baseStepLowestElevation: dStepLow,
    baseStepVerticalSpacing: dStepSpace,
    baseStepReach: dStepReach,
    baseStepWidth: dStepWidth,
    baseStepBarDiameter: dStepBarDia,
  };

  const meta = {
    ...ModuleMeta.fromDimMap(dimMap),
    usedConstants: [
      'columnDiameter',
      'gussetBaseLength',
      'gussetSlopeLength',
      'gussetHeight',
      'baseGussetAngularOffset',
      'baseStepRungCount',
      'baseStepSector',
      'gussetPlateThickness',
      'baseStepLowestElevation',
      'baseStepVerticalSpacing',
      'baseStepReach',
      'baseStepWidth',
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
   * U-shaped step rung welded to column, opening outward in sector direction.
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
    const y = scene(yMm);
    const halfAngle = halfW / colRadiusMm;
    const legAzA = azimuth - halfAngle;
    const legAzB = azimuth + halfAngle;
    const wallA = radialPoint(legAzA, colRadiusMm);
    const wallB = radialPoint(legAzB, colRadiusMm);
    const outX = Math.sin(azimuth);
    const outZ = -Math.cos(azimuth);
    const outerA = {
      x: wallA.x + outX * reach,
      z: wallA.z + outZ * reach,
    };
    const outerB = {
      x: wallB.x + outX * reach,
      z: wallB.z + outZ * reach,
    };

    const ptWallA = new THREE.Vector3(scene(wallA.x), y, scene(wallA.z));
    const ptOuterA = new THREE.Vector3(scene(outerA.x), y, scene(outerA.z));
    const ptOuterB = new THREE.Vector3(scene(outerB.x), y, scene(outerB.z));
    const ptWallB = new THREE.Vector3(scene(wallB.x), y, scene(wallB.z));

    grp.add(GeomBuild.pipe(ptWallA, ptOuterA, barR, sources));
    grp.add(GeomBuild.pipe(ptOuterA, ptOuterB, barR, sources));
    grp.add(GeomBuild.pipe(ptOuterB, ptWallB, barR, sources));
  }

  /**
   * @returns {THREE.Group|null}
   */
  function build() {
    if (
      dColumnDiameter.value === null || dGussetBase.value === null
      || dGussetHeight.value === null || dGussetOffset.value === null
      || dStepCount.value === null || dStepSector.value === null
      || dPlateT.value === null || dStepLow.value === null
      || dStepSpace.value === null || dStepReach.value === null
      || dStepWidth.value === null || dStepBarDia.value === null
    ) {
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
    });

    const colRadius = dColumnDiameter.value / 2;
    const stepSources = [
      dStepLow.source,
      dStepSpace.source,
      dStepReach.source,
      dStepWidth.source,
      dStepBarDia.source,
    ];
    const topStepY = dStepLow.value + dStepSpace.value * (dStepCount.value - 1);
    if (topStepY > dGussetHeight.value) {
      console.warn(
        `[base_cone] top base step at ${topStepY} mm exceeds gusset height ${dGussetHeight.value} mm — expected slightly below gusset top per field photos`
      );
    }

    for (let i = 0; i < dStepCount.value; i += 1) {
      const yMm = dStepLow.value + i * dStepSpace.value;
      addStepRung(grp, yMm, colRadius, stepAzimuth, stepSources);
    }

    return grp;
  }

  return { name: 'base_cone', build, meta };
})();
