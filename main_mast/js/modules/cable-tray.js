/**
 * Module: cable_tray — cable tray running up the starboard side of the column.
 *
 * Load path (outward from column): column wall → two horizontal support brackets per tier
 * → tray back plate spanning the two bracket outboard ends → tray side walls.
 *
 * Bracket 1 points straight to starboard; bracket 2 is rotated aft of it by the measured angle.
 * The tray plane therefore follows from the two measured bracket lengths and that angle.
 */

/* global THREE, CONFIRMED, DRAFT, UNITS, DimResolve, GeomBuild, ModuleMeta */

const CableTrayModule = (() => {
  const dColDia = DimResolve.resolve(CONFIRMED.columnDiameter, null);
  const dColHeight = DimResolve.resolve(CONFIRMED.columnHeightToPlatform, null);
  const dBottomElevation = DimResolve.resolve(CONFIRMED.cableTrayBottomElevation, null);
  const dTrayWidth = DimResolve.resolve(CONFIRMED.cableTrayWidth, null);
  const dBracket1Length = DimResolve.resolve(CONFIRMED.cableTrayBracket1Length, null);
  const dBracket2Length = DimResolve.resolve(CONFIRMED.cableTrayBracket2Length, null);
  const dBracket2AngleAft = DimResolve.resolve(CONFIRMED.cableTrayBracket2AngleAft, null);
  const dTopReference = DimResolve.resolve(CONFIRMED.cableTrayTopReference, null);
  const dBracketSpacing = DimResolve.resolve(null, DRAFT.cableTrayBracketSpacing);
  const dTrayDepth = DimResolve.resolve(null, DRAFT.cableTrayDepth);
  const dTrayThickness = DimResolve.resolve(null, DRAFT.cableTrayThickness);
  const dBracketWidth = DimResolve.resolve(null, DRAFT.cableTrayBracketWidth);
  const dBracketThickness = DimResolve.resolve(null, DRAFT.cableTrayBracketThickness);

  const PORT_AZIMUTH_RAD = -Math.PI / 2; // derived from port side azimuth on the column plan
  const DEG_TO_RAD = Math.PI / 180; // derived from Math.PI
  const HALF = 0.5; // derived from symmetric half
  const SPAN_MATCH_TOLERANCE_MM = 30; // derived from bracket span to tray width reconciliation check
  const MIN_TRAY_HEIGHT_MM = 1; // derived from zero-height guard

  const dimMap = {
    columnDiameter: dColDia,
    cableTrayBottomElevation: dBottomElevation,
    cableTrayWidth: dTrayWidth,
    cableTrayBracket1Length: dBracket1Length,
    cableTrayBracket2Length: dBracket2Length,
    cableTrayBracket2AngleAft: dBracket2AngleAft,
    cableTrayBracketSpacing: dBracketSpacing,
    cableTrayDepth: dTrayDepth,
    cableTrayThickness: dTrayThickness,
    cableTrayBracketWidth: dBracketWidth,
    cableTrayBracketThickness: dBracketThickness,
  };

  const meta = {
    ...ModuleMeta.fromDimMap(dimMap),
    usedConstants: [
      'columnHeightToPlatform',
      'cableTrayTopReference',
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
   * Azimuth on the column plan: 0 = aft, starboard = +π/2.
   * @param {number} radiusMm
   * @param {number} azimuthRad
   * @returns {{ fwd: number, stb: number }}
   */
  function radialPoint(radiusMm, azimuthRad) {
    return {
      fwd: -Math.cos(azimuthRad) * radiusMm,
      stb: Math.sin(azimuthRad) * radiusMm,
    };
  }

  /**
   * Tray plane derived from the two bracket outboard ends.
   * @param {number} colRadiusMm
   * @returns {{ tip1: {fwd: number, stb: number}, tip2: {fwd: number, stb: number},
   *            midFwd: number, midStb: number, spanMm: number, yawRad: number,
   *            outboardSign: number }}
   */
  function trayPlaneFromBrackets(colRadiusMm) {
  const az1 = PORT_AZIMUTH_RAD;
  const az2 = PORT_AZIMUTH_RAD + dBracket2AngleAft.value * DEG_TO_RAD;
    const tip1 = radialPoint(colRadiusMm + dBracket1Length.value, az1);
    const tip2 = radialPoint(colRadiusMm + dBracket2Length.value, az2);

    const spanStb = tip2.stb - tip1.stb;
    const spanFwd = tip2.fwd - tip1.fwd;
    const spanMm = Math.hypot(spanStb, spanFwd);
    const midStb = (tip1.stb + tip2.stb) * HALF;
    const midFwd = (tip1.fwd + tip2.fwd) * HALF;

    /* Plate width runs tip1 → tip2 athwartships/fore-aft; the outboard normal may point inboard. */
    const uStb = spanStb / spanMm;
    const uFwd = spanFwd / spanMm;
    const yawRad = Math.atan2(-uFwd, uStb);
    const outboardSign = (-uFwd * midStb + uStb * midFwd) < 0 ? -1 : 1;

    return { tip1, tip2, midFwd, midStb, spanMm, yawRad, outboardSign };
  }

  /**
   * @param {number} yawRad
   * @param {number} alongMm offset along the tray width direction
   * @param {number} outboardMm offset along the tray outboard normal
   * @param {number} outboardSign
   * @returns {{ fwd: number, stb: number }}
   */
  function planeOffset(yawRad, alongMm, outboardMm, outboardSign) {
    const uStb = Math.cos(yawRad);
    const uFwd = -Math.sin(yawRad);
    const nStb = -uFwd * outboardSign;
    const nFwd = uStb * outboardSign;
    return {
      fwd: alongMm * uFwd + outboardMm * nFwd,
      stb: alongMm * uStb + outboardMm * nStb,
    };
  }

  /**
   * Vertical plate running the full tray height.
   * @param {THREE.Group} grp
   * @param {object} plane
   * @param {number} alongMm
   * @param {number} outboardMm
   * @param {number} widthMm size along the tray width direction
   * @param {number} depthMm size along the tray outboard normal
   * @param {number} zBottomMm
   * @param {number} zTopMm
   * @param {string} partType
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function addTrayPlate(
    grp, plane, alongMm, outboardMm, widthMm, depthMm, zBottomMm, zTopMm, partType, sources
  ) {
    const offset = planeOffset(plane.yawRad, alongMm, outboardMm, plane.outboardSign);
    const heightMm = zTopMm - zBottomMm;
    const plate = GeomBuild.mesh(
      new THREE.BoxGeometry(scene(depthMm), scene(widthMm), scene(heightMm)),
      sources
    );
    plate.position.set(
      scene(plane.midFwd + offset.fwd),
      scene(plane.midStb + offset.stb),
      scene(zBottomMm + heightMm * HALF)
    );
    plate.rotation.z = plane.yawRad;
    plate.userData.partType = partType;
    grp.add(plate);
  }

  /**
   * Horizontal support bracket from the column wall out to one tray edge.
   * @param {THREE.Group} grp
   * @param {number} yMm
   * @param {number} colRadiusMm
   * @param {number} azimuthRad
   * @param {number} lengthMm column surface to tray
   * @param {number} index bracket ordinal at this tier
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function addSupportBracket(grp, zMm, colRadiusMm, azimuthRad, lengthMm, index, sources) {
    const root = radialPoint(colRadiusMm, azimuthRad);
    const tip = radialPoint(colRadiusMm + lengthMm, azimuthRad);
    const bar = GeomBuild.mesh(
      new THREE.BoxGeometry(
        scene(lengthMm),
        scene(dBracketThickness.value),
        scene(dBracketWidth.value)
      ),
      sources
    );
    bar.position.set(
      scene((root.fwd + tip.fwd) * HALF),
      scene((root.stb + tip.stb) * HALF),
      scene(zMm)
    );
    bar.rotation.z = Math.PI - azimuthRad;
    bar.userData.partType = 'cable_tray_bracket';
    bar.userData.bracketIndex = index;
    bar.userData.elevationMm = zMm;
    grp.add(bar);
  }

  /**
   * @param {number} bottomMm
   * @param {number} topMm
   * @returns {number[]}
   */
  function bracketElevationsMm(bottomMm, topMm) {
    const elevations = [];
    for (let z = bottomMm; z <= topMm; z += dBracketSpacing.value) {
      elevations.push(z);
    }
    return elevations;
  }

  /**
   * @param {object} plane
   */
  function logSpanReconciliation(plane) {
    const deltaMm = Math.abs(plane.spanMm - dTrayWidth.value);
    console.info(
      `[cable_tray] bracket tip span ${plane.spanMm.toFixed(1)} mm against measured tray width `
      + `${dTrayWidth.value} mm — difference ${deltaMm.toFixed(1)} mm`
    );
    if (deltaMm > SPAN_MATCH_TOLERANCE_MM) {
      console.error(
        `[cable_tray] bracket tip span ${plane.spanMm.toFixed(1)} mm does not carry a `
        + `${dTrayWidth.value} mm tray (difference ${deltaMm.toFixed(1)} mm exceeds `
        + `${SPAN_MATCH_TOLERANCE_MM} mm)`
      );
    }
  }

  /**
   * @returns {THREE.Group|null}
   */
  function build() {
    if (Object.values(dimMap).some((d) => d.value === null)) return null;
    if (dColHeight.value === null || dTopReference.value === null) return null;

    if (dTopReference.value !== 'platform') {
      console.error('[cable_tray] cableTrayTopReference must be "platform"');
      return null;
    }

    const zBottom = dBottomElevation.value;
    const zTop = GeomBuild.clipTopElevationMm(dColHeight.value);
    if (zTop - zBottom < MIN_TRAY_HEIGHT_MM) {
      console.error(
        `[cable_tray] tray top ${zTop.toFixed(1)} mm is not above its bottom ${zBottom.toFixed(1)} mm`
      );
      return null;
    }

    const colRadius = dColDia.value / 2;
    const plane = trayPlaneFromBrackets(colRadius);
    logSpanReconciliation(plane);

    const grp = new THREE.Group();
    grp.name = 'CABLE_TRAY';

    const traySources = [
      dTrayWidth.source, dTrayDepth.source, dTrayThickness.source,
      dBottomElevation.source, dColDia.source,
    ];
    const bracketSources = [
      dBracket1Length.source, dBracket2Length.source, dBracket2AngleAft.source,
      dBracketWidth.source, dBracketThickness.source, dBracketSpacing.source,
    ];

    /** Back plate on the bracket tips, side walls turned outboard at each edge. */
    addTrayPlate(
      grp, plane, 0, dTrayThickness.value * HALF,
      dTrayWidth.value, dTrayThickness.value,
      zBottom, zTop, 'cable_tray_back', traySources
    );
    [-1, 1].forEach((side) => {
      addTrayPlate(
        grp,
        plane,
        side * (dTrayWidth.value - dTrayThickness.value) * HALF,
        dTrayThickness.value + dTrayDepth.value * HALF,
        dTrayThickness.value,
        dTrayDepth.value,
        zBottom,
        zTop,
        'cable_tray_side',
        traySources
      );
    });

  const az1 = PORT_AZIMUTH_RAD;
  const az2 = PORT_AZIMUTH_RAD + dBracket2AngleAft.value * DEG_TO_RAD;
    bracketElevationsMm(zBottom, zTop).forEach((zMm) => {
      if (GeomBuild.skipAboveLimitMm(zMm)) return;
      addSupportBracket(grp, zMm, colRadius, az1, dBracket1Length.value, 1, bracketSources);
      addSupportBracket(grp, zMm, colRadius, az2, dBracket2Length.value, 2, bracketSources);
    });

    grp.userData.cableTrayReport = {
      bottomElevationMm: zBottom,
      topElevationMm: zTop,
      bracketTipSpanMm: plane.spanMm,
      trayWidthMm: dTrayWidth.value,
      bracketTierCount: bracketElevationsMm(zBottom, zTop).length,
    };

    return grp;
  }

  return { name: 'cable_tray', build, meta };
})();
