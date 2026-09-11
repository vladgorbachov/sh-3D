/**
 * Module: cage_ladder — caged ladder on aft side; open-arc hoops and column collar rings.
 *
 * Load path (outward from column): column wall → spokes → collar ring → ladder stiles
 * → aft straps → cage hoop arc ends → open arc wrapping aft.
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
  const dStileW = DimResolve.resolve(CONFIRMED.ladderStileWidth, null);
  const dStrapLen = DimResolve.resolve(CONFIRMED.cageHoopStrapLength, null);
  const dHoop1AboveCollar1 = DimResolve.resolve(CONFIRMED.cageHoop1AboveCollar1, null);
  const dHoop2AboveHoop1 = DimResolve.resolve(CONFIRMED.cageHoop2AboveHoop1, null);
  const dHoop3AboveCollar3 = DimResolve.resolve(CONFIRMED.cageHoop3AboveCollar3, null);
  const dHoop4BelowHatch = DimResolve.resolve(CONFIRMED.cageHoop4BelowPlatformHatch, null);

  const dWidth = DimResolve.resolve(null, DRAFT.ladderWidth);
  const dRungSpace = DimResolve.resolve(null, DRAFT.ladderRungSpacing);
  const dStileT = DimResolve.resolve(null, DRAFT.ladderStileThickness);
  const dRungSize = DimResolve.resolve(null, DRAFT.ladderRungSize);
  const dWallGap = DimResolve.resolve(null, DRAFT.cageLadderWallGap);
  const dCollarRingDia = DimResolve.resolve(CONFIRMED.cageCollarRingDiameter, null);
  const dCollarSpokeLen = DimResolve.resolve(CONFIRMED.cageCollarSpokeLength, null);
  const dCageDiameter = DimResolve.resolve(CONFIRMED.cageDiameter, null);
  const dStripSpacings = DimResolve.resolve(CONFIRMED.cageStripSpacings, null);
  const dArcRadius = DimResolve.resolve(CONFIRMED.cageHoopArcRadius, null);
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
  const CAGE_GAP_TOLERANCE_MM = 30; // derived from arc gap to ladder-plus-straps reconciliation check

  const buildDimMap = {
    ladderWidth: dWidth,
    ladderRungSpacing: dRungSpace,
    ladderStileWidth: dStileW,
    ladderStileThickness: dStileT,
    ladderRungSize: dRungSize,
    cageLadderWallGap: dWallGap,
    cageCollarRingDiameter: dCollarRingDia,
    cageCollarSpokeLength: dCollarSpokeLen,
    cageDiameter: dCageDiameter,
    cageHoopArcRadius: dArcRadius,
    cageStripSpacings: dStripSpacings,
    cageHoopStrapLength: dStrapLen,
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
      'ladderStileWidth',
      'cageHoop1AboveCollar1',
      'cageHoop2AboveHoop1',
      'cageHoop3AboveCollar3',
      'cageHoop4BelowPlatformHatch',
      'collarPinLength',
      'collarRingElevations',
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
   * @returns {{ ladderPlaneXmm: number, stileAftX: number, stileBowX: number }}
   */
  function ladderLayoutMm(colRadiusMm, wallGapMm, stileWidthMm) {
    const stileAftX = -(colRadiusMm + wallGapMm);
    const ladderPlaneXmm = stileAftX + stileWidthMm * HALF;
    return {
      ladderPlaneXmm,
      stileAftX,
      stileBowX: ladderPlaneXmm + stileWidthMm * HALF,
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
   * @param {number} stileOuterYmm
   * @returns {number}
   */
  function priorCollarRingDiameterMm(colRadiusMm, wallGapMm, stileWidthMm, stileOuterYmm) {
    const bowPointOffset = colRadiusMm + wallGapMm + stileWidthMm;
    const ladderPlaneXOld = -(bowPointOffset + PRIOR_PLANE_INSET_MM);
    const stileBowXOld = ladderPlaneXOld + stileWidthMm * HALF;
    return 2 * Math.hypot(stileOuterYmm, stileBowXOld);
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
   * @returns {{ y: number, x: number }}
   */
  function pointOnColumn(colRadiusMm, azimuth) {
    return {
      y: Math.sin(azimuth) * colRadiusMm,
      x: -Math.cos(azimuth) * colRadiusMm,
    };
  }

  /**
   * The cage hoop circle is centred on the ladder, aft of the column, not on the column axis.
   * @param {number} radiusMm
   * @param {number} azimuth rad, 0 = aft of the hoop centre, PI = forward toward the column
   * @param {number} centreXmm hoop circle centre, Z from the column axis
   * @returns {{ y: number, x: number }}
   */
  function pointOnArcCircle(radiusMm, azimuth, centreXmm) {
    const p = pointOnColumn(radiusMm, azimuth);
    return { y: p.y, x: p.x + centreXmm };
  }

  /**
   * Cage hoop circle solved from the measured data.
   *
   * The strip spacing list consumes part of the measured circumference; what is left is the gap
   * that faces the column. Joining the two resulting arc ends to the ladder stiles with the
   * measured straps fixes the circle centre. Of the two roots only the aft one clears the column.
   *
   * @param {number} arcRadiusMm
   * @param {number[]} spacingsMm
   * @param {number} strapLengthMm
   * @param {number} stileYmm
   * @param {number} stileAftXmm
   * @returns {{ centreXmm: number, circumferenceMm: number, wrappedArcMm: number, gapArcMm: number,
   *            halfGapRad: number, azPort: number, azStbd: number,
   *            portEnd: {y: number, x: number, az: number},
   *            stbdEnd: {y: number, x: number, az: number} }|null}
   */
  function cageHoopCircleMm(arcRadiusMm, spacingsMm, strapLengthMm, stileYmm, stileAftXmm) {
    const circumferenceMm = 2 * Math.PI * arcRadiusMm;
    const wrappedArcMm = spacingsMm.reduce((sum, gap) => sum + gap, 0);
    const gapArcMm = circumferenceMm - wrappedArcMm;
    if (gapArcMm <= 0) return null;

    const halfGapRad = (gapArcMm * HALF) / arcRadiusMm;
    if (halfGapRad >= Math.PI) return null;

    const endYmm = arcRadiusMm * Math.sin(halfGapRad);
    const endXoffsetMm = arcRadiusMm * Math.cos(halfGapRad);
    const inboardMm = endYmm - stileYmm;
    const forwardSquaredMm = strapLengthMm * strapLengthMm - inboardMm * inboardMm;
    if (forwardSquaredMm <= 0) return null;

    const centreXmm = stileAftXmm - Math.sqrt(forwardSquaredMm) - endXoffsetMm;
    const azPort = halfGapRad - Math.PI;
    const azStbd = Math.PI - halfGapRad;

    return {
      centreXmm,
      circumferenceMm,
      wrappedArcMm,
      gapArcMm,
      halfGapRad,
      azPort,
      azStbd,
      portEnd: { y: -endYmm, x: centreXmm + endXoffsetMm, az: azPort },
      stbdEnd: { y: endYmm, x: centreXmm + endXoffsetMm, az: azStbd },
    };
  }

  /**
   * Closed tube ring on column (collar rings only).
   * @param {THREE.Group} grp
   * @param {number} zMm
   * @param {number} radiusMm
   * @param {number} tubeWidthScene
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function addClosedCollarRing(grp, zMm, radiusMm, tubeWidthScene, sources) {
    const z = scene(zMm);
    const pts = [];
    const nSeg = RENDER_CONFIG.HOOP_CURVE_SEGMENTS;
    for (let j = 0; j <= nSeg; j += 1) {
      const angle = (2 * Math.PI * j) / nSeg;
      const p = pointOnColumn(radiusMm, angle);
      pts.push(new THREE.Vector3(scene(p.x), scene(p.y), z));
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
    ringMesh.userData.elevationMm = zMm;
    grp.add(ringMesh);
  }

  /**
   * Open aft-wrapping cage hoop arc; the gap faces forward, toward the column and the ladder.
   * @param {THREE.Group} grp
   * @param {number} zMm
   * @param {number} arcRadiusMm
   * @param {object} circle from cageHoopCircleMm
   * @param {number} tubeWidthScene
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @returns {{ portEnd: {y: number,x: number,az:number}, stbdEnd: {y: number,x: number,az:number} }}
   */
  function addOpenCageHoopArc(grp, zMm, arcRadiusMm, circle, tubeWidthScene, sources) {
    const { azPort, azStbd, centreXmm } = circle;
    const z = scene(zMm);
    const pts = [];
    const nSeg = RENDER_CONFIG.HOOP_CURVE_SEGMENTS;
    for (let j = 0; j <= nSeg; j += 1) {
      const t = j / nSeg;
      const az = azPort + t * (azStbd - azPort);
      const p = pointOnArcCircle(arcRadiusMm, az, centreXmm);
      pts.push(new THREE.Vector3(scene(p.x), scene(p.y), z));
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
    arcMesh.userData.hoopElevationMm = zMm;
    arcMesh.userData.arcRadiusMm = arcRadiusMm;
    arcMesh.userData.hoopCentreXmm = centreXmm;
    arcMesh.userData.portArcEnd = { ...circle.portEnd };
    arcMesh.userData.stbdArcEnd = { ...circle.stbdEnd };
    grp.add(arcMesh);
    return { portEnd: { ...circle.portEnd }, stbdEnd: { ...circle.stbdEnd } };
  }

  /**
   * Strip azimuths from the measured arc gaps, walked from the port arc end.
   * The final gap in the list closes onto the starboard arc end, so the list has one more entry
   * than there are strips.
   * @param {number} arcRadiusMm
   * @param {object} circle from cageHoopCircleMm
   * @param {number[]} spacingsMm
   * @returns {{ azimuths: number[], azPort: number, azStbd: number, arcMidAz: number,
   *            closingErrorMm: number }}
   */
  function computeVerticalStripAzimuths(arcRadiusMm, circle, spacingsMm) {
    const { azPort, azStbd } = circle;
    const azimuths = [];
    let walkedMm = 0;
    for (let i = 0; i < spacingsMm.length - 1; i += 1) {
      walkedMm += spacingsMm[i];
      azimuths.push(azPort + walkedMm / arcRadiusMm);
    }
    const closingMm = walkedMm + spacingsMm[spacingsMm.length - 1];
    return {
      azimuths,
      azPort,
      azStbd,
      arcMidAz: azPort + (azStbd - azPort) * HALF,
      closingErrorMm: Math.abs(closingMm - (azStbd - azPort) * arcRadiusMm),
    };
  }

  /**
   * Long flat vertical bar welded to the outside of each cage hoop arc crossing.
   * @param {THREE.Group} grp
   * @param {number} azimuth rad on aft arc
   * @param {number} zBottomMm
   * @param {number} zTopMm
   * @param {number} arcRadiusMm hoop centreline radius
   * @param {number} hoopCentreXmm
   * @param {number} hoopTubeWidthMm
   * @param {number} stripWidthScene
   * @param {number} stripThickScene
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function addCageVerticalStrip(
    grp, azimuth, zBottomMm, zTopMm, arcRadiusMm, hoopCentreXmm, hoopTubeWidthMm,
    stripWidthScene, stripThickScene, sources
  ) {
    const radialCentreMm = arcRadiusMm + hoopTubeWidthMm * HALF + dVerticalStripT.value * HALF;
    const centre = pointOnArcCircle(radialCentreMm, azimuth, hoopCentreXmm);
    const heightScene = scene(zTopMm - zBottomMm);
    if (heightScene <= 0) return;
    const strip = GeomBuild.mesh(
      new THREE.BoxGeometry(stripThickScene, stripWidthScene, heightScene),
      sources
    );
    strip.position.set(
      scene(centre.x),
      scene(centre.y),
      scene(zBottomMm + (zTopMm - zBottomMm) * HALF)
    );
    /* Strip width follows the hoop tangent; its thickness points radially outward. */
    strip.rotation.z = Math.atan2(-Math.cos(azimuth), -Math.sin(azimuth));
    strip.userData.partType = 'cage_vertical_strip';
    strip.userData.azimuthRad = azimuth;
    strip.userData.zBottomMm = zBottomMm;
    strip.userData.zTopMm = zTopMm;
    grp.add(strip);
  }

  /**
   * @param {object} ctx
   */
  function validateVerticalStrips(ctx) {
    const {
      builtStripCount,
      stripAzimuths,
      zBottomMm,
      zTopMm,
      hoopElevations,
      arcRadius,
      hoopCentreX,
      azPort,
      azStbd,
      arcMidAz,
      hoopTubeWidth,
      expectedStripCount,
      closingErrorMm,
    } = ctx;

    if (closingErrorMm > STRIP_HOOP_TOUCH_TOLERANCE_MM) {
      console.error(
        `[cage_ladder] cageStripSpacings do not close onto the starboard arc end `
        + `(${closingErrorMm.toFixed(1)} mm short or long)`
      );
    }

    if (builtStripCount !== expectedStripCount) {
      console.error(
        `[cage_ladder] built ${builtStripCount} vertical cage strips, `
        + `expected cageLadderVerticalStripCount ${expectedStripCount}`
      );
    }

    const lowestHoop = hoopElevations[0];
    const highestHoop = hoopElevations[hoopElevations.length - 1];
    if (Math.abs(zBottomMm - lowestHoop) > ELEVATION_TOLERANCE_MM) {
      console.error(
        `[cage_ladder] vertical strip bottom ${zBottomMm.toFixed(1)} mm `
        + `≠ lowest cage hoop ${lowestHoop.toFixed(1)} mm`
      );
    }
    if (Math.abs(zTopMm - highestHoop) > ELEVATION_TOLERANCE_MM) {
      console.error(
        `[cage_ladder] vertical strip top ${zTopMm.toFixed(1)} mm `
        + `≠ highest cage hoop ${highestHoop.toFixed(1)} mm`
      );
    }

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
      hoopElevations.forEach((hoopY, hoopIdx) => {
        const hoopPt = pointOnArcCircle(arcRadius, az, hoopCentreX);
        const stripPt = pointOnArcCircle(radialCentre, az, hoopCentreX);
        const radialGap = Math.hypot(stripPt.y - hoopPt.y, stripPt.x - hoopPt.x);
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
   * Vertical strap on edge from hoop arc end to stile aft face, collinear with arc tangent.
   * @param {THREE.Group} grp
   * @param {number} zMm
   * @param {{ y: number, x: number, az: number }} arcEnd
   * @param {number} stileYmm
   * @param {number} stileAftXmm
   * @param {number} barWidthScene strap material width (vertical)
   * @param {number} barThickScene strap material thickness (horizontal cross-strap)
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @param {'port'|'starboard'} side
   */
  function addHoopStrap(
    grp, zMm, arcEnd, stileYmm, stileAftXmm, barWidthScene, barThickScene, sources, side
  ) {
    const dirStb = stileYmm - arcEnd.y;
    const dirFwd = stileAftXmm - arcEnd.x;
    const len = Math.hypot(dirStb, dirFwd);
    const unitStb = dirStb / len;
    const unitFwd = dirFwd / len;
    const midStb = (arcEnd.y + stileYmm) * HALF;
    const midFwd = (arcEnd.x + stileAftXmm) * HALF;
    const tanStb = Math.cos(arcEnd.az);
    const tanFwd = Math.sin(arcEnd.az);
    const strap = GeomBuild.mesh(
      new THREE.BoxGeometry(scene(len), barThickScene, barWidthScene),
      sources
    );
    strap.position.set(scene(midFwd), scene(midStb), scene(zMm));
    /* Strap stands on edge: its width is vertical, its length runs stile → hoop arc end. */
    strap.rotation.z = Math.atan2(dirStb, dirFwd);
    strap.userData.partType = 'cage_hoop_strap';
    strap.userData.hoopElevationMm = zMm;
    strap.userData.strapSide = side;
    strap.userData.inboardFace = { x: stileAftXmm, y: stileYmm };
    strap.userData.outboardFace = { x: arcEnd.x, y: arcEnd.y };
    strap.userData.strapLengthMm = len;
    grp.add(strap);
    return { lengthMm: len, dirStb, dirFwd, tanStb, tanFwd, unitStb, unitFwd };
  }

  /**
   * Radial spokes from column surface to attachment collar ring centreline.
   * @param {THREE.Group} grp
   * @param {number} zMm
   * @param {number} colRadiusMm
   * @param {number} collarRadiusMm
   * @param {number} spokeCount
   * @param {number} tubeRadius scene
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function addCollarSpokes(grp, zMm, colRadiusMm, collarRadiusMm, spokeCount, tubeRadius, sources) {
    const z = scene(zMm);
    for (let i = 0; i < spokeCount; i += 1) {
      const az = (2 * Math.PI * i) / spokeCount;
      const inner = pointOnColumn(colRadiusMm, az);
      const outer = pointOnColumn(collarRadiusMm, az);
      const spoke = GeomBuild.pipe(
        new THREE.Vector3(scene(inner.x), scene(inner.y), z),
        new THREE.Vector3(scene(outer.x), scene(outer.y), z),
        tubeRadius,
        sources
      );
      spoke.userData.partType = 'collar_spoke';
      grp.add(spoke);
    }
  }

  /**
   * @param {THREE.Group} grp
   * @param {number} xMm stile centre X
   * @param {number} ladderPlaneXmm mm
   * @param {number} zBottomScene
   * @param {number} zTopScene
   * @param {number} stileWidthScene
   * @param {number} stileThicknessScene
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function addLadderStile(grp, yMm, ladderPlaneXmm, zBottomScene, zTopScene, stileWidthScene, stileThicknessScene, sources) {
    const h = zTopScene - zBottomScene;
    if (h <= 0) return;
    const stile = GeomBuild.mesh(
      new THREE.BoxGeometry(stileWidthScene, stileThicknessScene, h),
      sources
    );
    stile.position.set(scene(ladderPlaneXmm), scene(yMm), zBottomScene + h / 2);
    stile.userData.partType = 'ladder_stile';
    stile.userData.zBottomMm = zBottomScene * UNITS.SCENE_TO_MM;
    stile.userData.zTopMm = zTopScene * UNITS.SCENE_TO_MM;
    stile.userData.ladderPlaneXmm = ladderPlaneXmm;
    grp.add(stile);
  }

  /**
   * @param {THREE.Group} grp
   * @param {number} zMm
   * @param {number} ladderPlaneXmm mm
   * @param {number} clearWidthMm
   * @param {number} rungSizeScene
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function addLadderRung(grp, zMm, ladderPlaneXmm, clearWidthMm, rungSizeScene, sources) {
    const rung = GeomBuild.mesh(
      new THREE.BoxGeometry(rungSizeScene, scene(clearWidthMm), rungSizeScene),
      sources
    );
    rung.position.set(scene(ladderPlaneXmm), 0, scene(zMm));
    rung.userData.partType = 'ladder_rung';
    grp.add(rung);
  }

  /**
   * Mast attachment collar: closed ring on column plus radial spokes.
   * @param {THREE.Group} grp
   * @param {number} zMm
   * @param {number} colRadiusMm
   * @param {number} collarRadiusMm
   * @param {number} tubeWidthScene
   * @param {number} spokeCount
   * @param {number} spokeRadiusScene
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function addMastCollarAssembly(
    grp, zMm, colRadiusMm, collarRadiusMm, tubeWidthScene, spokeCount, spokeRadiusScene, sources
  ) {
    addClosedCollarRing(grp, zMm, collarRadiusMm, tubeWidthScene, sources);
    addCollarSpokes(
      grp,
      zMm,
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
   * @param {number} zMm
   * @param {number} colRadiusMm
   * @param {number} azimuth rad
   * @param {number} lenMm
   * @param {number} w scene
   * @param {number} t scene
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function addMastBracket(grp, zMm, colRadiusMm, azimuth, lenMm, w, t, sources) {
    const inner = pointOnColumn(colRadiusMm, azimuth);
    const outer = pointOnColumn(colRadiusMm + lenMm, azimuth);
    const midStb = (inner.y + outer.y) * HALF;
    const midFwd = (inner.x + outer.x) * HALF;
    const bracket = GeomBuild.mesh(
      new THREE.BoxGeometry(scene(lenMm), t, w),
      sources
    );
    bracket.position.set(scene(midFwd), scene(midStb), scene(zMm));
    bracket.rotation.z = Math.PI - azimuth;
    bracket.userData.partType = 'mast_bracket';
    grp.add(bracket);
  }

  /**
   * @param {object} ctx
   */
  function runBuildChecks(ctx) {
    const {
      ladderPlaneXmm,
      stileAftX,
      stileBowX,
      stileCenterY,
      strapLengthMm,
      arcEndXmm,
      hoopElevations,
      collarElevations,
      colRadius,
      arcRadius,
      hoopCentreX,
      hoopTubeWidth,
      collarOuterRadius,
      strapResults,
      deckUndersideY,
      buildLimit,
      hoopCount,
      collarCount,
      priorCollarDiameter,
      newCollarDiameter,
    } = ctx;

    [-stileCenterY, stileCenterY].forEach((xMm, idx) => {
      const side = idx === 0 ? 'port' : 'starboard';
      const endZ = arcEndXmm;
      if (endZ >= stileAftX - ELEVATION_TOLERANCE_MM) {
        console.error(
          `[cage_ladder] cage hoop arc ${side} end Z=${endZ.toFixed(1)} mm is not aft of stile aft face `
          + `Z=${stileAftX.toFixed(1)} mm`
        );
      }
      if (endZ >= ladderPlaneXmm - ELEVATION_TOLERANCE_MM) {
        console.error(
          `[cage_ladder] cage hoop arc ${side} end Z=${endZ.toFixed(1)} mm is not aft of ladder plane `
          + `Z=${ladderPlaneXmm.toFixed(1)} mm`
        );
      }
    });

    strapResults.forEach(({ lengthMm, dirZ, side, zMm }) => {
      if (Math.abs(lengthMm - strapLengthMm) > PLATE_END_TOLERANCE_MM) {
        console.error(
          `[cage_ladder] ${side} at Y=${zMm.toFixed(1)} mm length ${lengthMm.toFixed(1)} mm `
          + `≠ cageHoopStrapLength ${strapLengthMm} mm`
        );
      }
      if (dirZ <= 0) {
        console.error(
          `[cage_ladder] ${side} at Y=${zMm.toFixed(1)} mm does not run forward toward the stile`
        );
      }
    });

    /** The hoop circle is offset aft, so its clearance is centre distance minus its own radius. */
    const hoopToColumnMm = Math.abs(hoopCentreX) - arcRadius - hoopTubeWidth * HALF - colRadius;
    if (hoopToColumnMm <= 0) {
      console.error(
        `[cage_ladder] cage hoop arc crosses the column body by ${(-hoopToColumnMm).toFixed(1)} mm `
        + `(hoop centre Z=${hoopCentreX.toFixed(1)} mm, radius ${arcRadius.toFixed(1)} mm, `
        + `column radius ${colRadius.toFixed(1)} mm)`
      );
    } else {
      console.info(
        `[cage_ladder] cage hoop clears the column by ${hoopToColumnMm.toFixed(1)} mm`
      );
    }

    hoopElevations.forEach((zMm, idx) => {
      if (zMm >= buildLimit) {
        console.error(
          `[cage_ladder] cage hoop ${idx + 1} elevation ${zMm.toFixed(1)} mm `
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
   * Section 7 field cross-check: what the strip spacings leave of the measured circumference must
   * match the ladder plus its two straps.
   * @param {object} circle from cageHoopCircleMm
   */
  function logCageArcReconciliation(circle) {
    const ladderSpanMm = dWidth.value + 2 * dStrapLen.value;
    const deltaMm = Math.abs(circle.gapArcMm - ladderSpanMm);
    console.info(
      `[cage_ladder] cage circumference ${circle.circumferenceMm.toFixed(1)} mm − strip spacings `
      + `${circle.wrappedArcMm} mm = arc gap ${circle.gapArcMm.toFixed(1)} mm; ladder ${dWidth.value} mm `
      + `+ 2×${dStrapLen.value} mm straps = ${ladderSpanMm} mm; difference ${deltaMm.toFixed(1)} mm`
    );
    if (deltaMm > CAGE_GAP_TOLERANCE_MM) {
      console.error(
        `[cage_ladder] cage arc gap ${circle.gapArcMm.toFixed(1)} mm and ladder span ${ladderSpanMm} mm `
        + `differ by ${deltaMm.toFixed(1)} mm, over the ${CAGE_GAP_TOLERANCE_MM} mm limit`
      );
    }
    console.info(
      `[cage_ladder] cage hoop circle centred on the ladder at Z=${circle.centreXmm.toFixed(1)} mm, `
      + `radius ${(circle.circumferenceMm / (2 * Math.PI)).toFixed(1)} mm, `
      + `arc ends at X=±${Math.abs(circle.portEnd.y).toFixed(1)} Z=${circle.portEnd.x.toFixed(1)} mm`
    );
  }

  /**
   * @returns {THREE.Group|null}
   */
  function build() {
    const requiredDims = Object.values(buildDimMap);
    const requiredConfirmed = [
      dStileW, dStrapLen, dHoop1AboveCollar1, dHoop2AboveHoop1,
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
      || requiredDims.some((d) => d.value === null)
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
    const { ladderPlaneXmm, stileAftX, stileBowX } = layout;
    const stileCenterY = dWidth.value / 2 + stileThickness / 2;
    const stileOuterY = stileCenterY + stileThickness / 2;
    const collarRadius = collarCenterlineRadiusMm(colRadius, dCollarSpokeLen.value);
    const expectedCollarDia = 2 * collarRadius;
    if (Math.abs(expectedCollarDia - dCollarRingDia.value) > PLATE_END_TOLERANCE_MM) {
      console.error(
        `[cage_ladder] cageCollarRingDiameter ${dCollarRingDia.value} mm `
        + `≠ 2×(column radius + spoke length) ${expectedCollarDia.toFixed(1)} mm`
      );
    }
    const priorCollarDiameter = priorCollarRingDiameterMm(
      colRadius, dWallGap.value, stileWidth, stileOuterY
    );
    const newCollarDiameter = dCollarRingDia.value;
    const mastAttachAzimuth = aftFreeSectorAzimuthRad(dGussetOffset.value);
    const strapLengthMm = dStrapLen.value;
    const arcRadius = dArcRadius.value;
    const hoopTubeWidth = dHoopW.value;
    const collarOuterRadius = collarRadius + hoopTubeWidth * HALF;

    const circle = cageHoopCircleMm(
      arcRadius, dStripSpacings.value, strapLengthMm, stileCenterY, stileAftX
    );
    if (!circle) {
      console.error(
        `[cage_ladder] cage hoop circle cannot be solved from cageDiameter ${dCageDiameter.value} mm, `
        + `cageStripSpacings and cageHoopStrapLength ${strapLengthMm} mm`
      );
      return null;
    }
    const hoopCentreX = circle.centreXmm;
    const arcEndXmm = circle.portEnd.x;
    logCageArcReconciliation(circle);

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
    [-stileCenterY, stileCenterY].forEach((xMm) => {
      addLadderStile(
        grp, xMm, ladderPlaneXmm, startH, endH, stileWidthScene, stileThicknessScene, ladderSources
      );
    });

    for (let zMm = dBottom.value + dRungSpace.value; zMm < ladderTopY; zMm += dRungSpace.value) {
      addLadderRung(grp, zMm, ladderPlaneXmm, dWidth.value, rungSizeScene, ladderSources);
    }

    let builtCollarCount = 0;
    collarElevations.forEach((zMm) => {
      if (GeomBuild.skipAboveLimitMm(zMm)) return;
      addMastCollarAssembly(
        grp,
        zMm,
        colRadius,
        collarRadius,
        hoopTubeW,
        dSpokeCount.value,
        spokeR,
        collarSources
      );
      builtCollarCount += 1;
    });

    if (builtCollarCount !== dCollarCount.value) {
      console.error(
        `[cage_ladder] built ${builtCollarCount} collar rings, `
        + `expected cageLadderMastCollarCount ${dCollarCount.value}`
      );
    }

    const strapResults = [];
    hoopElevations.slice(0, dHoopCount.value).forEach((zMm, hoopIdx) => {
      if (GeomBuild.skipAboveLimitMm(zMm)) return;
      const arcEnds = addOpenCageHoopArc(
        grp, zMm, arcRadius, circle, hoopTubeW, cageHoopSources
      );
      const portStrap = addHoopStrap(
        grp, zMm, arcEnds.portEnd, -stileCenterY, stileAftX,
        barWidthScene, barThickScene, cageHoopSources, 'port'
      );
      strapResults.push({ ...portStrap, side: `hoop ${hoopIdx + 1} port strap`, zMm });
      const stbdStrap = addHoopStrap(
        grp, zMm, arcEnds.stbdEnd, stileCenterY, stileAftX,
        barWidthScene, barThickScene, cageHoopSources, 'starboard'
      );
      strapResults.push({ ...stbdStrap, side: `hoop ${hoopIdx + 1} starboard strap`, zMm });
    });

    const stripSources = [dVerticalStripW.source, dVerticalStripT.source];
    const stripWidthScene = scene(dVerticalStripW.value);
    const stripThickScene = scene(dVerticalStripT.value);
    const stripLayout = computeVerticalStripAzimuths(arcRadius, circle, dStripSpacings.value);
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
        hoopCentreX,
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
        ladderPlaneXmm,
        stileAftX,
        stileBowX,
        stileCenterY,
        strapLengthMm,
        arcEndXmm,
        hoopElevations,
        collarElevations,
        colRadius,
        arcRadius,
        hoopCentreX,
        hoopTubeWidth,
        collarOuterRadius,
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
        zBottomMm: stripYBottom,
        zTopMm: stripYTop,
        hoopElevations: hoopElevations.slice(0, dHoopCount.value),
        arcRadius,
        hoopCentreX,
        azPort: stripLayout.azPort,
        azStbd: stripLayout.azStbd,
        arcMidAz: stripLayout.arcMidAz,
        hoopTubeWidth,
        expectedStripCount: dVerticalStripCount.value,
        closingErrorMm: stripLayout.closingErrorMm,
      });
    }

    grp.userData.cageReport = {
      priorCollarRingDiameterMm: priorCollarDiameter,
      newCollarRingDiameterMm: newCollarDiameter,
      collarElevations,
      hoopElevations,
      arcRadius,
      hoopCentreXmm: hoopCentreX,
      arcEndXmm,
      arcEndYmm: Math.abs(circle.portEnd.y),
      cageArcGapMm: circle.gapArcMm,
      hoopTubeWidth,
      ladderPlaneXmm,
      stileAftX,
      stileBowX,
      stileOuterY,
      collarOuterRadius,
    };

    return grp;
  }

  return { name: 'cage_ladder', build, meta };
})();
