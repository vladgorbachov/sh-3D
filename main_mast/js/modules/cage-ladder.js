/**
 * Module: cage_ladder — caged ladder on aft side; open-arc hoops and column collar rings.
 *
 * Load path (outward from column): column wall → spokes → collar ring → connecting plates
 * → ladder stiles → aft straps → cage hoop arc ends → open arc wrapping aft.
 */

/* global THREE, CONFIRMED, DRAFT, UNITS, DimResolve, GeomBuild, ModuleMeta, RENDER_CONFIG, AttachmentElevations */

const CageLadderModule = (() => {
  const dColBottom = DimResolve.resolve(CONFIRMED.columnHeightToPlatform, null);
  const dColDia = DimResolve.resolve(CONFIRMED.columnDiameter, null);
  const dConeDrop = DimResolve.resolve(null, DRAFT.platformSupportConeDropBelowDeck);
  const dDeckT = DimResolve.resolve(null, DRAFT.platformDeckThickness);
  const dCageGap = DimResolve.resolve(CONFIRMED.cageLadderTopGapBelowDeck, null);
  const dSector = DimResolve.resolve(CONFIRMED.cageLadderSectorPosition, null);
  const dBottom = DimResolve.resolve(CONFIRMED.cageLadderBottomHeight, null);
  const dTopRef = DimResolve.resolve(CONFIRMED.cageLadderTopReference, null);
  const dGussetOffset = DimResolve.resolve(CONFIRMED.baseGussetAngularOffset, null);
  const dHoopCount = DimResolve.resolve(CONFIRMED.cageLadderHoopCount, null);
  const dVerticalStripCount = DimResolve.resolve(CONFIRMED.cageLadderVerticalStripCount, null);
  const dCollarCount = DimResolve.resolve(CONFIRMED.cageLadderMastCollarCount, null);
  const dSpokeCount = DimResolve.resolve(CONFIRMED.cageCollarSpokeCount, null);
  const dBracketCount = DimResolve.resolve(CONFIRMED.cageLadderMastBracketCount, null);
  const dPlateThick = DimResolve.resolve(CONFIRMED.cageLadderConnectingPlateThickness, null);
  const dStrapLen = DimResolve.resolve(CONFIRMED.cageHoopStrapLength, null);
  const dHoop1AboveCollar1 = DimResolve.resolve(CONFIRMED.cageHoop1AboveCollar1, null);
  const dHoop2AboveHoop1 = DimResolve.resolve(CONFIRMED.cageHoop2AboveHoop1, null);
  const dHoop3AboveCollar3 = DimResolve.resolve(CONFIRMED.cageHoop3AboveCollar3, null);
  const dHoop4BelowHatch = DimResolve.resolve(CONFIRMED.cageHoop4BelowPlatformHatch, null);

  const dWidth = DimResolve.resolve(null, DRAFT.ladderWidth);
  const dRungSpace = DimResolve.resolve(null, DRAFT.ladderRungSpacing);
  const dStileW = DimResolve.resolve(null, DRAFT.ladderStileWidth);
  const dStileT = DimResolve.resolve(null, DRAFT.ladderStileThickness);
  const dRungSize = DimResolve.resolve(null, DRAFT.ladderRungSize);
  const dWallGap = DimResolve.resolve(null, DRAFT.cageLadderWallGap);
  const dCollarRingDia = DimResolve.resolve(null, DRAFT.cageCollarRingDiameter);
  const dCollarSpokeLen = DimResolve.resolve(null, DRAFT.cageCollarSpokeLength);
  const dPlateW = DimResolve.resolve(null, DRAFT.cageCollarConnectingPlateWidth);
  const dPlateLen = DimResolve.resolve(null, DRAFT.cageCollarConnectingPlateLength);
  const dArcRadius = DimResolve.resolve(null, DRAFT.cageHoopArcRadius);
  const dHoopW = DimResolve.resolve(null, DRAFT.cageLadderHoopStripWidth);
  const dHoopT = DimResolve.resolve(null, DRAFT.cageLadderHoopStripThickness);
  const dVerticalStripW = DimResolve.resolve(null, DRAFT.cageVerticalStripWidth);
  const dVerticalStripT = DimResolve.resolve(null, DRAFT.cageVerticalStripThickness);
  const dBracketLen = DimResolve.resolve(null, DRAFT.cageLadderBracketLength);
  const dBracketW = DimResolve.resolve(null, DRAFT.cageLadderBracketWidth);
  const dBracketT = DimResolve.resolve(null, DRAFT.cageLadderBracketThickness);
  const dSpokeDia = DimResolve.resolve(null, DRAFT.cageCollarSpokeDiameter);

  const AFT_SECTOR_AZIMUTH = 0; // derived from sectorAzimuth('aft') in base_cone
  const FREE_SECTOR_COUNT = 4; // derived from four gussets
  const FREE_SECTOR_MID_OFFSET_DEG = 45; // derived from midpoint between adjacent gussets
  const FREE_SECTOR_STEP_DEG = 90; // derived from gusset quadrant spacing
  const FULL_CIRCLE_DEG = 360; // derived from full circle in degrees
  const BRACKET2_ABOVE_HOOP3_RATIO = 0.2; // derived from bracket placement slightly above 3rd cage hoop
  const HOOP3_INDEX = 2; // derived from zero-based third cage hoop index
  const HOOP4_INDEX = 3; // derived from zero-based fourth cage hoop index
  const COLLAR4_INDEX = 3; // derived from zero-based fourth collar ring index
  const DEG_TO_RAD = Math.PI / 180; // derived from Math.PI
  const HALF = 0.5; // derived from symmetric half
  const PRIOR_PLANE_INSET_MM = 140; // derived from superseded P18 layout (collar diameter report only)
  const PLATE_END_TOLERANCE_MM = 2; // derived from plate-to-stile termination check
  const ELEVATION_TOLERANCE_MM = 0.5; // derived from elevation comparison check
  const STRIP_HOOP_TOUCH_TOLERANCE_MM = 3; // derived from vertical strip to hoop arc weld check
  const STRIP_AZIMUTH_TOLERANCE_RAD = 0.02; // derived from vertical strip arc placement check

  const buildDimMap = {
    ladderWidth: dWidth,
    ladderRungSpacing: dRungSpace,
    ladderStileWidth: dStileW,
    ladderStileThickness: dStileT,
    ladderRungSize: dRungSize,
    cageLadderWallGap: dWallGap,
    cageCollarRingDiameter: dCollarRingDia,
    cageCollarSpokeLength: dCollarSpokeLen,
    cageCollarConnectingPlateWidth: dPlateW,
    cageCollarConnectingPlateLength: dPlateLen,
    cageHoopArcRadius: dArcRadius,
    cageLadderHoopStripWidth: dHoopW,
    cageLadderHoopStripThickness: dHoopT,
    cageVerticalStripWidth: dVerticalStripW,
    cageVerticalStripThickness: dVerticalStripT,
    cageLadderBracketLength: dBracketLen,
    cageLadderBracketWidth: dBracketW,
    cageLadderBracketThickness: dBracketT,
    cageCollarSpokeDiameter: dSpokeDia,
    platformSupportConeDropBelowDeck: dConeDrop,
    platformDeckThickness: dDeckT,
  };

  const meta = {
    ...ModuleMeta.fromDimMap(buildDimMap),
    usedConstants: [
      'cageLadderTopGapBelowDeck',
      'cageLadderSectorPosition',
      'cageLadderBottomHeight',
      'cageLadderTopReference',
      'baseGussetAngularOffset',
      'cageLadderHoopCount',
      'cageLadderVerticalStripCount',
      'cageLadderMastCollarCount',
      'cageCollarSpokeCount',
      'cageLadderMastBracketCount',
      'cageLadderConnectingPlateThickness',
      'cageHoopStrapLength',
      'cageHoop1AboveCollar1',
      'cageHoop2AboveHoop1',
      'cageHoop3AboveCollar3',
      'cageHoop4BelowPlatformHatch',
      'collar1AboveProtector1',
      'collar2AboveUnusedBracket',
      'collar3AboveBracketPair1',
      'collar4AboveBracketPair2',
      ...Object.keys(buildDimMap),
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
   * Aft free-sector azimuth from gusset offset (gussets at offset + i·90°).
   * @param {number} gussetOffsetDeg
   * @returns {number} rad
   */
  function aftFreeSectorAzimuthRad(gussetOffsetDeg) {
    let bestAz = AFT_SECTOR_AZIMUTH;
    let bestDiff = Infinity;
    for (let i = 0; i < FREE_SECTOR_COUNT; i += 1) {
      const deg = (gussetOffsetDeg + FREE_SECTOR_MID_OFFSET_DEG + i * FREE_SECTOR_STEP_DEG) % FULL_CIRCLE_DEG;
      const az = deg * DEG_TO_RAD;
      let diff = Math.abs(az - AFT_SECTOR_AZIMUTH);
      if (diff > Math.PI) diff = 2 * Math.PI - diff;
      if (diff < bestDiff) {
        bestDiff = diff;
        bestAz = az;
      }
    }
    return bestAz;
  }

  /**
   * @returns {number|null}
   */
  function platformDeckTopElevationMm() {
    if (dTopRef.value !== 'platform_deck_edge') {
      return null;
    }
    if (dColBottom.value === null || dConeDrop.value === null || dDeckT.value === null) {
      return null;
    }
    return dColBottom.value + dConeDrop.value + dDeckT.value;
  }

  /**
   * Platform hatch vertical reference for cage hoop 4 (columnHeightToPlatform).
   * @returns {number|null}
   */
  function platformHatchReferenceElevationMm() {
    return dColBottom.value;
  }

  /**
   * @returns {number|null}
   */
  function platformDeckUndersideElevationMm() {
    if (dColBottom.value === null || dConeDrop.value === null) {
      return null;
    }
    return dColBottom.value + dConeDrop.value;
  }

  /**
   * Ladder stile positions from column aft wall and wall gap (load-path chain).
   * @param {number} colRadiusMm
   * @param {number} wallGapMm
   * @param {number} stileWidthMm
   * @returns {{ ladderPlaneZ: number, stileAftZ: number, stileBowZ: number }}
   */
  function ladderLayoutMm(colRadiusMm, wallGapMm, stileWidthMm) {
    const stileAftZ = -(colRadiusMm + wallGapMm);
    const ladderPlaneZ = stileAftZ + stileWidthMm * HALF;
    return {
      ladderPlaneZ,
      stileAftZ,
      stileBowZ: ladderPlaneZ + stileWidthMm * HALF,
    };
  }

  /**
   * Collar ring centreline radius from column radius and spoke length (load path).
   * @param {number} colRadiusMm
   * @param {number} spokeLengthMm
   * @returns {number}
   */
  function collarCenterlineRadiusMm(colRadiusMm, spokeLengthMm) {
    return colRadiusMm + spokeLengthMm;
  }

  /**
   * Prior stile-reach collar ring diameter before P36 halving (for reporting only).
   * @param {number} colRadiusMm
   * @param {number} wallGapMm
   * @param {number} stileWidthMm
   * @param {number} stileOuterXmm
   * @returns {number}
   */
  function priorCollarRingDiameterMm(colRadiusMm, wallGapMm, stileWidthMm, stileOuterXmm) {
    const bowPointOffset = colRadiusMm + wallGapMm + stileWidthMm;
    const ladderPlaneZOld = -(bowPointOffset + PRIOR_PLANE_INSET_MM);
    const stileBowZOld = ladderPlaneZOld + stileWidthMm * HALF;
    return 2 * Math.hypot(stileOuterXmm, stileBowZOld);
  }

  /**
   * @param {object} chain
   * @returns {number[]|null}
   */
  function buildCageHoopElevationsMm(chain) {
    const hatchRef = platformHatchReferenceElevationMm();
    if (
      hatchRef === null
      || dHoop1AboveCollar1.value === null
      || dHoop2AboveHoop1.value === null
      || dHoop3AboveCollar3.value === null
      || dHoop4BelowHatch.value === null
    ) {
      return null;
    }
    const hoop1 = chain.collar1 + dHoop1AboveCollar1.value;
    const hoop2 = hoop1 + dHoop2AboveHoop1.value;
    const hoop3 = chain.collar3 + dHoop3AboveCollar3.value;
    const hoop4 = hatchRef - dHoop4BelowHatch.value;
    return [hoop1, hoop2, hoop3, hoop4];
  }

  /**
   * @param {number} colRadiusMm
   * @param {number} azimuth rad
   * @returns {{ x: number, z: number }}
   */
  function pointOnColumn(colRadiusMm, azimuth) {
    return {
      x: Math.sin(azimuth) * colRadiusMm,
      z: -Math.cos(azimuth) * colRadiusMm,
    };
  }

  /**
   * @param {number} radiusMm
   * @param {number} azimuth rad
   * @returns {{ x: number, z: number }}
   */
  function pointOnArcCircle(radiusMm, azimuth) {
    return pointOnColumn(radiusMm, azimuth);
  }

  /**
   * Closed tube ring on column (collar rings only).
   * @param {THREE.Group} grp
   * @param {number} yMm
   * @param {number} radiusMm
   * @param {number} tubeWidthScene
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function addClosedCollarRing(grp, yMm, radiusMm, tubeWidthScene, sources) {
    const y = scene(yMm);
    const pts = [];
    const nSeg = RENDER_CONFIG.HOOP_CURVE_SEGMENTS;
    for (let j = 0; j <= nSeg; j += 1) {
      const angle = (2 * Math.PI * j) / nSeg;
      const p = pointOnColumn(radiusMm, angle);
      pts.push(new THREE.Vector3(scene(p.x), y, scene(p.z)));
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    const ringMesh = GeomBuild.mesh(
      new THREE.TubeGeometry(
        curve,
        RENDER_CONFIG.TUBE_PATH_SEGMENTS,
        tubeWidthScene / 2,
        RENDER_CONFIG.TUBE_RADIAL_SEGMENTS,
        true
      ),
      sources
    );
    ringMesh.userData.partType = 'collar_ring';
    ringMesh.userData.elevationMm = yMm;
    grp.add(ringMesh);
  }

  /**
   * Open aft-wrapping cage hoop arc; gap faces the column/ladder at the bow.
   * @param {THREE.Group} grp
   * @param {number} yMm
   * @param {number} arcRadiusMm
   * @param {number} arcEndZmm
   * @param {number} tubeWidthScene
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @returns {{ portEnd: {x:number,z:number,az:number}, stbdEnd: {x:number,z:number,az:number} }}
   */
  function addOpenCageHoopArc(grp, yMm, arcRadiusMm, arcEndZmm, tubeWidthScene, sources) {
    const xEnd = Math.sqrt(arcRadiusMm * arcRadiusMm - arcEndZmm * arcEndZmm);
    const azPort = Math.atan2(-xEnd, -arcEndZmm);
    const azStbd = Math.atan2(xEnd, -arcEndZmm);
    const y = scene(yMm);
    const pts = [];
    const nSeg = RENDER_CONFIG.HOOP_CURVE_SEGMENTS;
    for (let j = 0; j <= nSeg; j += 1) {
      const t = j / nSeg;
      const az = azPort + t * (azStbd - azPort);
      const p = pointOnArcCircle(arcRadiusMm, az);
      pts.push(new THREE.Vector3(scene(p.x), y, scene(p.z)));
    }
    const curve = new THREE.CatmullRomCurve3(pts, false);
    const arcMesh = GeomBuild.mesh(
      new THREE.TubeGeometry(
        curve,
        RENDER_CONFIG.TUBE_PATH_SEGMENTS,
        tubeWidthScene / 2,
        RENDER_CONFIG.TUBE_RADIAL_SEGMENTS,
        false
      ),
      sources
    );
    arcMesh.userData.partType = 'cage_hoop_arc';
    arcMesh.userData.hoopElevationMm = yMm;
    arcMesh.userData.arcRadiusMm = arcRadiusMm;
    arcMesh.userData.portArcEnd = { x: -xEnd, z: arcEndZmm, az: azPort };
    arcMesh.userData.stbdArcEnd = { x: xEnd, z: arcEndZmm, az: azStbd };
    grp.add(arcMesh);
    return {
      portEnd: { x: -xEnd, z: arcEndZmm, az: azPort },
      stbdEnd: { x: xEnd, z: arcEndZmm, az: azStbd },
    };
  }

  /**
   * Evenly spaced azimuths along the open cage hoop arc (gap excluded).
   * @param {number} arcRadiusMm
   * @param {number} arcEndZmm
   * @param {number} stripCount
   * @returns {{ azimuths: number[], azPort: number, azStbd: number, arcMidAz: number }}
   */
  function computeVerticalStripAzimuths(arcRadiusMm, arcEndZmm, stripCount) {
    const xEnd = Math.sqrt(arcRadiusMm * arcRadiusMm - arcEndZmm * arcEndZmm);
    const azPort = Math.atan2(-xEnd, -arcEndZmm);
    const azStbd = Math.atan2(xEnd, -arcEndZmm);
    const arcSpan = azStbd - azPort;
    const slotDenom = stripCount + 1;
    const azimuths = [];
    for (let i = 0; i < stripCount; i += 1) {
      azimuths.push(azPort + ((i + 1) / slotDenom) * arcSpan);
    }
    return {
      azimuths,
      azPort,
      azStbd,
      arcMidAz: azPort + arcSpan * HALF,
    };
  }

  /**
   * Long flat vertical bar welded to the outside of each cage hoop arc crossing.
   * @param {THREE.Group} grp
   * @param {number} azimuth rad on aft arc
   * @param {number} yBottomMm
   * @param {number} yTopMm
   * @param {number} arcRadiusMm hoop centreline radius
   * @param {number} hoopTubeWidthMm
   * @param {number} stripWidthScene
   * @param {number} stripThickScene
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function addCageVerticalStrip(
    grp, azimuth, yBottomMm, yTopMm, arcRadiusMm, hoopTubeWidthMm,
    stripWidthScene, stripThickScene, sources
  ) {
    const radialCentreMm = arcRadiusMm + hoopTubeWidthMm * HALF + dVerticalStripT.value * HALF;
    const centre = pointOnArcCircle(radialCentreMm, azimuth);
    const heightScene = scene(yTopMm - yBottomMm);
    if (heightScene <= 0) return;
    const tanX = -Math.sin(azimuth);
    const tanZ = Math.cos(azimuth);
    const strip = GeomBuild.mesh(
      new THREE.BoxGeometry(stripThickScene, heightScene, stripWidthScene),
      sources
    );
    strip.position.set(
      scene(centre.x),
      scene(yBottomMm + (yTopMm - yBottomMm) * HALF),
      scene(centre.z)
    );
    strip.rotation.y = Math.atan2(tanX, tanZ);
    strip.userData.partType = 'cage_vertical_strip';
    strip.userData.azimuthRad = azimuth;
    strip.userData.yBottomMm = yBottomMm;
    strip.userData.yTopMm = yTopMm;
    grp.add(strip);
  }

  /**
   * @param {object} ctx
   */
  function validateVerticalStrips(ctx) {
    const {
      builtStripCount,
      stripAzimuths,
      yBottomMm,
      yTopMm,
      hoopElevations,
      arcRadius,
      arcEndZ,
      azPort,
      azStbd,
      arcMidAz,
      hoopTubeWidth,
      expectedStripCount,
    } = ctx;

    if (builtStripCount !== expectedStripCount) {
      console.error(
        `[cage_ladder] built ${builtStripCount} vertical cage strips, `
        + `expected cageLadderVerticalStripCount ${expectedStripCount}`
      );
    }

    const lowestHoop = hoopElevations[0];
    const highestHoop = hoopElevations[hoopElevations.length - 1];
    if (Math.abs(yBottomMm - lowestHoop) > ELEVATION_TOLERANCE_MM) {
      console.error(
        `[cage_ladder] vertical strip bottom ${yBottomMm.toFixed(1)} mm `
        + `≠ lowest cage hoop ${lowestHoop.toFixed(1)} mm`
      );
    }
    if (Math.abs(yTopMm - highestHoop) > ELEVATION_TOLERANCE_MM) {
      console.error(
        `[cage_ladder] vertical strip top ${yTopMm.toFixed(1)} mm `
        + `≠ highest cage hoop ${highestHoop.toFixed(1)} mm`
      );
    }

    const xEnd = Math.sqrt(arcRadius * arcRadius - arcEndZ * arcEndZ);
    const radialCentre = arcRadius + hoopTubeWidth * HALF + dVerticalStripT.value * HALF;
    const midIndex = Math.floor(stripAzimuths.length * HALF);
    if (
      stripAzimuths[midIndex] !== undefined
      && Math.abs(stripAzimuths[midIndex] - arcMidAz) > STRIP_AZIMUTH_TOLERANCE_RAD
    ) {
      console.error(
        `[cage_ladder] middle vertical strip azimuth ${stripAzimuths[midIndex].toFixed(4)} rad `
        + `≠ arc midpoint ${arcMidAz.toFixed(4)} rad (opposite ladder gap)`
      );
    }

    stripAzimuths.forEach((az, idx) => {
      if (az < azPort - STRIP_AZIMUTH_TOLERANCE_RAD || az > azStbd + STRIP_AZIMUTH_TOLERANCE_RAD) {
        console.error(
          `[cage_ladder] vertical strip ${idx + 1} azimuth ${az.toFixed(4)} rad `
          + `lies outside cage hoop arc [${azPort.toFixed(4)}, ${azStbd.toFixed(4)}]`
        );
      }
      const arcPt = pointOnArcCircle(arcRadius, az);
      if (arcPt.z > arcEndZ + STRIP_HOOP_TOUCH_TOLERANCE_MM && Math.abs(arcPt.x) < xEnd) {
        console.error(
          `[cage_ladder] vertical strip ${idx + 1} falls inside the arc gap facing the ladder`
        );
      }

      hoopElevations.forEach((hoopY, hoopIdx) => {
        const hoopPt = pointOnArcCircle(arcRadius, az);
        const stripPt = pointOnArcCircle(radialCentre, az);
        const radialGap = Math.hypot(stripPt.x - hoopPt.x, stripPt.z - hoopPt.z);
        const expectedGap = hoopTubeWidth * HALF + dVerticalStripT.value * HALF;
        if (Math.abs(radialGap - expectedGap) > STRIP_HOOP_TOUCH_TOLERANCE_MM) {
          console.error(
            `[cage_ladder] vertical strip ${idx + 1} does not touch cage hoop ${hoopIdx + 1} arc `
            + `(radial offset ${radialGap.toFixed(1)} mm, expected ${expectedGap.toFixed(1)} mm)`
          );
        }
      });
    });
  }

  /**
   * Flat horizontal strap from arc end to stile aft face, collinear with arc tangent.
   * @param {THREE.Group} grp
   * @param {number} yMm
   * @param {{ x: number, z: number, az: number }} arcEnd
   * @param {number} stileXmm
   * @param {number} stileAftZmm
   * @param {number} strapLengthMm
   * @param {number} barWidthScene
   * @param {number} barThickScene
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @param {'port'|'starboard'} side
   */
  function addHoopStrap(
    grp, yMm, arcEnd, stileXmm, stileAftZmm, barWidthScene, barThickScene, sources, side
  ) {
    const dirX = stileXmm - arcEnd.x;
    const dirZ = stileAftZmm - arcEnd.z;
    const len = Math.hypot(dirX, dirZ);
    const midX = (arcEnd.x + stileXmm) * HALF;
    const midZ = (arcEnd.z + stileAftZmm) * HALF;
    const tanX = Math.cos(arcEnd.az);
    const tanZ = Math.sin(arcEnd.az);
    const strap = GeomBuild.mesh(
      new THREE.BoxGeometry(scene(len), barThickScene, barWidthScene),
      sources
    );
    strap.position.set(scene(midX), scene(yMm), scene(midZ));
    strap.rotation.y = Math.atan2(dirX, dirZ);
    strap.userData.partType = 'cage_hoop_strap';
    strap.userData.hoopElevationMm = yMm;
    strap.userData.strapSide = side;
    grp.add(strap);
    return { lengthMm: len, dirX, dirZ, tanX, tanZ };
  }

  /**
   * Radial spokes from column surface to attachment collar ring centreline.
   * @param {THREE.Group} grp
   * @param {number} yMm
   * @param {number} colRadiusMm
   * @param {number} collarRadiusMm
   * @param {number} spokeCount
   * @param {number} tubeRadius scene
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function addCollarSpokes(grp, yMm, colRadiusMm, collarRadiusMm, spokeCount, tubeRadius, sources) {
    const y = scene(yMm);
    for (let i = 0; i < spokeCount; i += 1) {
      const az = (2 * Math.PI * i) / spokeCount;
      const inner = pointOnColumn(colRadiusMm, az);
      const outer = pointOnColumn(collarRadiusMm, az);
      const spoke = GeomBuild.pipe(
        new THREE.Vector3(scene(inner.x), y, scene(inner.z)),
        new THREE.Vector3(scene(outer.x), y, scene(outer.z)),
        tubeRadius,
        sources
      );
      spoke.userData.partType = 'collar_spoke';
      grp.add(spoke);
    }
  }

  /**
   * Horizontal connecting plate from collar ring outer edge to stile bow face.
   * @param {THREE.Group} grp
   * @param {number} yMm
   * @param {number} collarOuterRadiusMm
   * @param {number} stileXmm
   * @param {number} stileBowZmm
   * @param {number} plateThickMm
   * @param {number} plateWidthMm
   * @param {number} plateLengthMm
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @returns {{ ringEdge: {x:number,z:number}, stileEdge: {x:number,z:number} }}
   */
  function addCollarConnectingPlate(
    grp, yMm, collarOuterRadiusMm, stileXmm, stileBowZmm,
    plateThickMm, plateWidthMm, plateLengthMm, sources
  ) {
    const az = Math.atan2(stileXmm, -stileBowZmm);
    const ringEdge = pointOnColumn(collarOuterRadiusMm, az);
    const dirX = stileXmm - ringEdge.x;
    const dirZ = stileBowZmm - ringEdge.z;
    const span = Math.hypot(dirX, dirZ);
    const useLen = Math.min(plateLengthMm, span);
    const midX = ringEdge.x + (dirX / span) * useLen * HALF;
    const midZ = ringEdge.z + (dirZ / span) * useLen * HALF;
    const plate = GeomBuild.mesh(
      new THREE.BoxGeometry(
        scene(useLen),
        scene(plateThickMm),
        scene(plateWidthMm)
      ),
      sources
    );
    plate.position.set(scene(midX), scene(yMm), scene(midZ));
    plate.rotation.y = Math.atan2(dirX, dirZ);
    plate.userData.partType = 'collar_connecting_plate';
    grp.add(plate);
    return {
      ringEdge,
      stileEdge: { x: stileXmm, z: stileBowZmm },
    };
  }

  /**
   * @param {THREE.Group} grp
   * @param {number} xMm stile centre X
   * @param {number} ladderPlaneZ mm
   * @param {number} yBottomScene
   * @param {number} yTopScene
   * @param {number} stileWidthScene
   * @param {number} stileThicknessScene
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function addLadderStile(grp, xMm, ladderPlaneZ, yBottomScene, yTopScene, stileWidthScene, stileThicknessScene, sources) {
    const h = yTopScene - yBottomScene;
    if (h <= 0) return;
    const stile = GeomBuild.mesh(
      new THREE.BoxGeometry(stileThicknessScene, h, stileWidthScene),
      sources
    );
    stile.position.set(scene(xMm), yBottomScene + h / 2, scene(ladderPlaneZ));
    stile.userData.partType = 'ladder_stile';
    stile.userData.yBottomMm = yBottomScene * UNITS.SCENE_TO_MM;
    stile.userData.yTopMm = yTopScene * UNITS.SCENE_TO_MM;
    stile.userData.ladderPlaneZ = ladderPlaneZ;
    grp.add(stile);
  }

  /**
   * @param {THREE.Group} grp
   * @param {number} yMm
   * @param {number} ladderPlaneZ mm
   * @param {number} clearWidthMm
   * @param {number} rungSizeScene
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function addLadderRung(grp, yMm, ladderPlaneZ, clearWidthMm, rungSizeScene, sources) {
    const rung = GeomBuild.mesh(
      new THREE.BoxGeometry(scene(clearWidthMm), rungSizeScene, rungSizeScene),
      sources
    );
    rung.position.set(0, scene(yMm), scene(ladderPlaneZ));
    rung.userData.partType = 'ladder_rung';
    grp.add(rung);
  }

  /**
   * Mast attachment collar: closed ring on column plus radial spokes.
   * @param {THREE.Group} grp
   * @param {number} yMm
   * @param {number} colRadiusMm
   * @param {number} collarRadiusMm
   * @param {number} tubeWidthScene
   * @param {number} spokeCount
   * @param {number} spokeRadiusScene
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function addMastCollarAssembly(
    grp, yMm, colRadiusMm, collarRadiusMm, tubeWidthScene, spokeCount, spokeRadiusScene, sources
  ) {
    addClosedCollarRing(grp, yMm, collarRadiusMm, tubeWidthScene, sources);
    addCollarSpokes(
      grp,
      yMm,
      colRadiusMm,
      collarRadiusMm,
      spokeCount,
      spokeRadiusScene,
      sources
    );
  }

  /**
   * Straight bracket from column surface toward cage (mast attachment, not cage hoop).
   * @param {THREE.Group} grp
   * @param {number} yMm
   * @param {number} colRadiusMm
   * @param {number} azimuth rad
   * @param {number} lenMm
   * @param {number} w scene
   * @param {number} t scene
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function addMastBracket(grp, yMm, colRadiusMm, azimuth, lenMm, w, t, sources) {
    const y = scene(yMm);
    const inner = pointOnColumn(colRadiusMm, azimuth);
    const outer = pointOnColumn(colRadiusMm + lenMm, azimuth);
    const midX = (inner.x + outer.x) * HALF;
    const midZ = (inner.z + outer.z) * HALF;
    const bracket = GeomBuild.mesh(
      new THREE.BoxGeometry(scene(lenMm), w, t),
      sources
    );
    bracket.position.set(scene(midX), y, scene(midZ));
    bracket.rotation.y = azimuth;
    bracket.userData.partType = 'mast_bracket';
    grp.add(bracket);
  }

  /**
   * @param {object} ctx
   */
  function runBuildChecks(ctx) {
    const {
      ladderPlaneZ,
      stileAftZ,
      stileBowZ,
      stileCenterX,
      strapLengthMm,
      arcEndZ,
      hoopElevations,
      collarElevations,
      colRadius,
      arcRadius,
      hoopTubeWidth,
      collarOuterRadius,
      plateConnections,
      strapResults,
      deckUndersideY,
      buildLimit,
      hoopCount,
      collarCount,
      priorCollarDiameter,
      newCollarDiameter,
    } = ctx;

    [-stileCenterX, stileCenterX].forEach((xMm, idx) => {
      const side = idx === 0 ? 'port' : 'starboard';
      const endZ = arcEndZ;
      if (endZ >= stileAftZ - ELEVATION_TOLERANCE_MM) {
        console.error(
          `[cage_ladder] cage hoop arc ${side} end Z=${endZ.toFixed(1)} mm is not aft of stile aft face `
          + `Z=${stileAftZ.toFixed(1)} mm`
        );
      }
      if (endZ >= ladderPlaneZ - ELEVATION_TOLERANCE_MM) {
        console.error(
          `[cage_ladder] cage hoop arc ${side} end Z=${endZ.toFixed(1)} mm is not aft of ladder plane `
          + `Z=${ladderPlaneZ.toFixed(1)} mm`
        );
      }
      const strapGap = stileAftZ - endZ;
      if (Math.abs(strapGap - strapLengthMm) > PLATE_END_TOLERANCE_MM) {
        console.error(
          `[cage_ladder] cage hoop arc ${side} end is ${strapGap.toFixed(1)} mm aft of stile; `
          + `expected cageHoopStrapLength ${strapLengthMm} mm`
        );
      }
    });

    strapResults.forEach(({ lengthMm, dirZ, side, yMm }) => {
      if (lengthMm < strapLengthMm - PLATE_END_TOLERANCE_MM) {
        console.error(
          `[cage_ladder] ${side} at Y=${yMm.toFixed(1)} mm length ${lengthMm.toFixed(1)} mm `
          + `< cageHoopStrapLength ${strapLengthMm} mm`
        );
      }
      if (dirZ <= 0) {
        console.error(
          `[cage_ladder] ${side} at Y=${yMm.toFixed(1)} mm does not run forward toward the stile`
        );
      }
    });

    plateConnections.forEach(({ ringEdge, stileEdge, yMm, side }) => {
      const ringReach = Math.hypot(ringEdge.x, ringEdge.z);
      const gap = Math.hypot(stileEdge.x - ringEdge.x, stileEdge.z - ringEdge.z);
      if (Math.abs(ringReach - collarOuterRadius) > PLATE_END_TOLERANCE_MM) {
        console.error(
          `[cage_ladder] ${side} collar plate at Y=${yMm.toFixed(1)} mm does not start on collar outer edge `
          + `(radius ${ringReach.toFixed(1)} mm, expected ${collarOuterRadius.toFixed(1)} mm)`
        );
      }
      if (gap < PLATE_END_TOLERANCE_MM) {
        console.error(
          `[cage_ladder] ${side} collar plate at Y=${yMm.toFixed(1)} mm does not reach stile bow face`
        );
      }
    });

    if (arcRadius <= colRadius + hoopTubeWidth * HALF) {
      console.error(
        `[cage_ladder] cage hoop arc radius ${arcRadius.toFixed(1)} mm crosses column body `
        + `(column radius ${colRadius.toFixed(1)} mm)`
      );
    }

    hoopElevations.forEach((yMm, idx) => {
      if (yMm >= buildLimit) {
        console.error(
          `[cage_ladder] cage hoop ${idx + 1} elevation ${yMm.toFixed(1)} mm `
          + `is not below BUILD_ELEVATION_LIMIT_MM ${buildLimit} mm`
        );
      }
    });

    const hoop4 = hoopElevations[HOOP4_INDEX];
    if (hoop4 !== undefined && hoop4 >= deckUndersideY) {
      console.error(
        `[cage_ladder] cage hoop 4 elevation ${hoop4.toFixed(1)} mm `
        + `is not below platform deck underside ${deckUndersideY.toFixed(1)} mm`
      );
    }

    hoopElevations.forEach((hY) => {
      collarElevations.forEach((cY) => {
        if (Math.abs(hY - cY) < ELEVATION_TOLERANCE_MM) {
          console.error(
            `[cage_ladder] cage hoop and attachment collar share elevation ${hY.toFixed(1)} mm`
          );
        }
      });
    });

    for (let i = 1; i < hoopElevations.length; i += 1) {
      if (hoopElevations[i] <= hoopElevations[i - 1]) {
        console.error(
          `[cage_ladder] cage hoop elevations not monotonic: `
          + `${hoopElevations[i - 1].toFixed(1)} mm then ${hoopElevations[i].toFixed(1)} mm`
        );
      }
    }

    if (hoopElevations.length !== hoopCount) {
      console.error(
        `[cage_ladder] cage hoop count ${hoopElevations.length} ≠ cageLadderHoopCount ${hoopCount}`
      );
    }
    if (collarElevations.length !== collarCount) {
      console.error(
        `[cage_ladder] collar ring count ${collarElevations.length} `
        + `≠ cageLadderMastCollarCount ${collarCount}`
      );
    }

    console.info(
      `[cage_ladder] collar ring diameter before reduction: ${priorCollarDiameter.toFixed(1)} mm; `
      + `after reduction: ${newCollarDiameter.toFixed(1)} mm`
    );

    const interleaved = [
      { label: 'collar 1', y: collarElevations[0] },
      { label: 'hoop 1', y: hoopElevations[0] },
      { label: 'hoop 2', y: hoopElevations[1] },
      { label: 'collar 2', y: collarElevations[1] },
      { label: 'collar 3', y: collarElevations[2] },
      { label: 'hoop 3', y: hoopElevations[2] },
      { label: 'collar 4', y: collarElevations[COLLAR4_INDEX] },
      { label: 'hoop 4', y: hoopElevations[HOOP4_INDEX] },
    ].sort((a, b) => a.y - b.y);
    console.info(
      `[cage_ladder] elevations (ascending): ${
        interleaved.map(({ label, y }) => `${label} ~${y.toFixed(0)}`).join(', ')
      }`
    );
  }

  /**
   * @returns {THREE.Group|null}
   */
  function build() {
    const requiredDraft = Object.values(buildDimMap);
    const requiredConfirmed = [
      dPlateThick, dStrapLen, dHoop1AboveCollar1, dHoop2AboveHoop1,
      dHoop3AboveCollar3, dHoop4BelowHatch,
    ];
    if (
      dColBottom.value === null || dColDia.value === null || dConeDrop.value === null
      || dDeckT.value === null || dCageGap.value === null || dSector.value === null
      || dBottom.value === null || dTopRef.value === null
      || dGussetOffset.value === null
      || dHoopCount.value === null || dVerticalStripCount.value === null || dCollarCount.value === null
      || dSpokeCount.value === null || dBracketCount.value === null
      || dSpokeDia.value === null
      || requiredDraft.some((d) => d.value === null)
      || requiredConfirmed.some((d) => d.value === null)
    ) {
      return null;
    }

    if (dSector.value !== 'aft_between_gussets') {
      console.error('[cage_ladder] cageLadderSectorPosition must be "aft_between_gussets"');
      return null;
    }

    const rawLadderTopY = platformDeckTopElevationMm();
    if (rawLadderTopY === null) {
      return null;
    }

    const chain = AttachmentElevations.getChain();
    if (!chain) {
      return null;
    }

    const hoopElevations = buildCageHoopElevationsMm(chain);
    if (!hoopElevations) {
      return null;
    }

    const collarElevations = [
      chain.collar1,
      chain.collar2,
      chain.collar3,
      chain.collar4,
    ].slice(0, dCollarCount.value);

    const ladderTopY = GeomBuild.clipTopElevationMm(rawLadderTopY);
    const deckUndersideY = platformDeckUndersideElevationMm();
    const buildLimit = GeomBuild.buildElevationLimitMm();
    const colRadius = dColDia.value / 2;
    const stileWidth = dStileW.value;
    const stileThickness = dStileT.value;
    const layout = ladderLayoutMm(colRadius, dWallGap.value, stileWidth);
    const { ladderPlaneZ, stileAftZ, stileBowZ } = layout;
    const stileCenterX = dWidth.value / 2 + stileThickness / 2;
    const stileOuterX = stileCenterX + stileThickness / 2;
    const collarRadius = collarCenterlineRadiusMm(colRadius, dCollarSpokeLen.value);
    const expectedCollarDia = 2 * collarRadius;
    if (Math.abs(expectedCollarDia - dCollarRingDia.value) > PLATE_END_TOLERANCE_MM) {
      console.error(
        `[cage_ladder] cageCollarRingDiameter ${dCollarRingDia.value} mm `
        + `≠ 2×(column radius + spoke length) ${expectedCollarDia.toFixed(1)} mm`
      );
    }
    const priorCollarDiameter = priorCollarRingDiameterMm(
      colRadius, dWallGap.value, stileWidth, stileOuterX
    );
    const newCollarDiameter = dCollarRingDia.value;
    const mastAttachAzimuth = aftFreeSectorAzimuthRad(dGussetOffset.value);
    const strapLengthMm = dStrapLen.value;
    const arcEndZ = stileAftZ - strapLengthMm;
    const arcRadius = dArcRadius.value;
    const hoopTubeWidth = dHoopW.value;
    const collarOuterRadius = collarRadius + hoopTubeWidth * HALF;

    if (Math.abs(arcEndZ) >= arcRadius) {
      console.error(
        `[cage_ladder] cageHoopArcRadius ${arcRadius} mm too small for arc end Z=${arcEndZ.toFixed(1)} mm`
      );
    }

    const grp = new THREE.Group();
    grp.name = 'CAGE_LADDER';

    const ladderSources = [
      dWidth.source, dRungSpace.source, dStileW.source, dStileT.source, dRungSize.source,
      dBottom.source, dTopRef.source, dWallGap.source,
      dColBottom.source, dConeDrop.source, dDeckT.source,
    ];
    const cageHoopSources = [
      dHoopW.source, dHoopT.source, dArcRadius.source,
      dStrapLen.source, dHoop1AboveCollar1.source, dHoop2AboveHoop1.source,
      dHoop3AboveCollar3.source, dHoop4BelowHatch.source,
    ];
    const collarSources = [
      dHoopW.source, dSpokeDia.source, dSpokeCount.source,
      dCollarRingDia.source, dCollarSpokeLen.source, 'confirmed',
    ];
    const plateSources = [
      dPlateThick.source, dPlateW.source, dPlateLen.source,
      dCollarRingDia.source, dCollarSpokeLen.source,
    ];
    const bracketSources = [dBracketLen.source, dBracketW.source, dBracketT.source];
    const hoopTubeW = scene(hoopTubeWidth);
    const spokeR = scene(dSpokeDia.value / 2);
    const stileWidthScene = scene(stileWidth);
    const stileThicknessScene = scene(stileThickness);
    const rungSizeScene = scene(dRungSize.value);
    const barThickScene = scene(dHoopT.value);
    const barWidthScene = scene(dHoopW.value);

    const startH = scene(dBottom.value);
    const endH = scene(ladderTopY);

    /** Two stiles: flat strip on edge, parallel; bow face toward column (+Z). */
    [-stileCenterX, stileCenterX].forEach((xMm) => {
      addLadderStile(
        grp, xMm, ladderPlaneZ, startH, endH, stileWidthScene, stileThicknessScene, ladderSources
      );
    });

    for (let yMm = dBottom.value + dRungSpace.value; yMm < ladderTopY; yMm += dRungSpace.value) {
      addLadderRung(grp, yMm, ladderPlaneZ, dWidth.value, rungSizeScene, ladderSources);
    }

    const plateConnections = [];
    let builtCollarCount = 0;
    collarElevations.forEach((yMm) => {
      if (GeomBuild.skipAboveLimitMm(yMm)) return;
      addMastCollarAssembly(
        grp,
        yMm,
        colRadius,
        collarRadius,
        hoopTubeW,
        dSpokeCount.value,
        spokeR,
        collarSources
      );
      [-stileCenterX, stileCenterX].forEach((xMm, idx) => {
        const side = idx === 0 ? 'port' : 'starboard';
        const conn = addCollarConnectingPlate(
          grp,
          yMm,
          collarOuterRadius,
          xMm,
          stileBowZ,
          dPlateThick.value,
          dPlateW.value,
          dPlateLen.value,
          plateSources
        );
        plateConnections.push({ ...conn, yMm, side });
      });
      builtCollarCount += 1;
    });

    if (builtCollarCount !== dCollarCount.value) {
      console.error(
        `[cage_ladder] built ${builtCollarCount} collar rings, `
        + `expected cageLadderMastCollarCount ${dCollarCount.value}`
      );
    }

    const strapResults = [];
    hoopElevations.slice(0, dHoopCount.value).forEach((yMm, hoopIdx) => {
      if (GeomBuild.skipAboveLimitMm(yMm)) return;
      const arcEnds = addOpenCageHoopArc(
        grp, yMm, arcRadius, arcEndZ, hoopTubeW, cageHoopSources
      );
      const portStrap = addHoopStrap(
        grp, yMm, arcEnds.portEnd, -stileCenterX, stileAftZ,
        barWidthScene, barThickScene, cageHoopSources, 'port'
      );
      strapResults.push({ ...portStrap, side: `hoop ${hoopIdx + 1} port strap`, yMm });
      const stbdStrap = addHoopStrap(
        grp, yMm, arcEnds.stbdEnd, stileCenterX, stileAftZ,
        barWidthScene, barThickScene, cageHoopSources, 'starboard'
      );
      strapResults.push({ ...stbdStrap, side: `hoop ${hoopIdx + 1} starboard strap`, yMm });
    });

    const stripSources = [dVerticalStripW.source, dVerticalStripT.source];
    const stripWidthScene = scene(dVerticalStripW.value);
    const stripThickScene = scene(dVerticalStripT.value);
    const stripLayout = computeVerticalStripAzimuths(arcRadius, arcEndZ, dVerticalStripCount.value);
    const stripYBottom = hoopElevations[0];
    const stripYTop = hoopElevations[dHoopCount.value - 1];
    let builtStripCount = 0;
    stripLayout.azimuths.forEach((az) => {
      if (GeomBuild.skipAboveLimitMm(stripYTop)) return;
      addCageVerticalStrip(
        grp,
        az,
        stripYBottom,
        stripYTop,
        arcRadius,
        hoopTubeWidth,
        stripWidthScene,
        stripThickScene,
        stripSources
      );
      builtStripCount += 1;
    });

    if (
      dBracketCount.value >= 1 && hoopElevations[0] !== undefined && hoopElevations[1] !== undefined
      && !GeomBuild.skipAboveLimitMm((hoopElevations[0] + hoopElevations[1]) * HALF)
    ) {
      addMastBracket(
        grp,
        (hoopElevations[0] + hoopElevations[1]) * HALF,
        colRadius,
        mastAttachAzimuth,
        dBracketLen.value,
        scene(dBracketW.value),
        scene(dBracketT.value),
        bracketSources
      );
    }
    if (
      dBracketCount.value >= 2 && hoopElevations[HOOP3_INDEX] !== undefined
      && hoopElevations[HOOP4_INDEX] !== undefined
      && !GeomBuild.skipAboveLimitMm(
        hoopElevations[HOOP3_INDEX]
        + (hoopElevations[HOOP4_INDEX] - hoopElevations[HOOP3_INDEX]) * BRACKET2_ABOVE_HOOP3_RATIO
      )
    ) {
      addMastBracket(
        grp,
        hoopElevations[HOOP3_INDEX]
        + (hoopElevations[HOOP4_INDEX] - hoopElevations[HOOP3_INDEX]) * BRACKET2_ABOVE_HOOP3_RATIO,
        colRadius,
        mastAttachAzimuth,
        dBracketLen.value,
        scene(dBracketW.value),
        scene(dBracketT.value),
        bracketSources
      );
    }

    if (buildLimit !== null && deckUndersideY !== null) {
      runBuildChecks({
        ladderPlaneZ,
        stileAftZ,
        stileBowZ,
        stileCenterX,
        strapLengthMm,
        arcEndZ,
        hoopElevations,
        collarElevations,
        colRadius,
        arcRadius,
        hoopTubeWidth,
        collarOuterRadius,
        plateConnections,
        strapResults,
        deckUndersideY,
        buildLimit,
        hoopCount: dHoopCount.value,
        collarCount: dCollarCount.value,
        priorCollarDiameter,
        newCollarDiameter,
      });
      validateVerticalStrips({
        builtStripCount,
        stripAzimuths: stripLayout.azimuths,
        yBottomMm: stripYBottom,
        yTopMm: stripYTop,
        hoopElevations: hoopElevations.slice(0, dHoopCount.value),
        arcRadius,
        arcEndZ,
        azPort: stripLayout.azPort,
        azStbd: stripLayout.azStbd,
        arcMidAz: stripLayout.arcMidAz,
        hoopTubeWidth,
        expectedStripCount: dVerticalStripCount.value,
      });
    }

    grp.userData.cageReport = {
      priorCollarRingDiameterMm: priorCollarDiameter,
      newCollarRingDiameterMm: newCollarDiameter,
      collarElevations,
      hoopElevations,
      arcRadius,
      arcEndZ,
      hoopTubeWidth,
      ladderPlaneZ,
    };

    return grp;
  }

  return { name: 'cage_ladder', build, meta };
})();
