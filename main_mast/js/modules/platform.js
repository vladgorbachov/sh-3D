/**
 * Module: platform — working deck plus its underside steelwork.
 *
 * The plan is an octagon with a wing each side, symmetric about the centreline.
 * No corner coordinate is entered: the wing root and wing tip are solved from the
 * measured edge lengths and the closed polygon, so correcting one field length
 * moves the whole contour.
 *
 * Fore-aft is along the centreline (+X bow). The plan is symmetric
 * about Y, so the athwartships sign convention does not affect the contour.
 *
 * Underside steelwork: eight radial gussets, four fore-and-aft cross gussets, a
 * lower gusset set rooting the tubular frame, and the two plates flanking the hatch.
 * Equipment is not built here.
 */

/* global THREE, CONFIRMED, DRAFT, UNITS, DimResolve, GeomBuild, ModuleMeta, RENDER_CONFIG */

const PlatformModule = (() => {
  const dWidth = DimResolve.resolve(CONFIRMED.platformWidthAthwart, null);
  const dColBottom = DimResolve.resolve(CONFIRMED.columnHeightToPlatform, null);
  const dColumnDia = DimResolve.resolve(CONFIRMED.columnDiameter, null);

  const dBowFlat = DimResolve.resolve(CONFIRMED.platformBowFlatWidth, null);
  const dSternFlat = DimResolve.resolve(CONFIRMED.platformSternFlatWidth, null);
  const dBowSlope = DimResolve.resolve(CONFIRMED.platformBowSlopingEdge, null);
  const dSternSlope = DimResolve.resolve(CONFIRMED.platformSternSlopingEdge, null);
  const dWingRootDepth = DimResolve.resolve(CONFIRMED.platformWingRootDepth, null);
  const dWingTopEdge = DimResolve.resolve(CONFIRMED.platformWingTopEdge, null);
  const dWingBottomEdge = DimResolve.resolve(CONFIRMED.platformWingBottomEdge, null);
  const dWingTipDepth = DimResolve.resolve(CONFIRMED.platformWingTipDepth, null);

  const dHatchLength = DimResolve.resolve(CONFIRMED.platformHatchLengthForeAft, null);
  const dHatchWidth = DimResolve.resolve(CONFIRMED.platformHatchWidthAthwart, null);
  const dHatchToBow = DimResolve.resolve(CONFIRMED.platformHatchToBowEdge, null);
  const dHatchToStern = DimResolve.resolve(CONFIRMED.platformHatchToSternEdge, null);
  const dColToHatch = DimResolve.resolve(CONFIRMED.columnToHatchClearance, null);

  const dGussetCount = DimResolve.resolve(CONFIRMED.platformGussetCount, null);
  const dGussetSpacing = DimResolve.resolve(CONFIRMED.platformGussetAngularSpacing, null);
  const dGussetDepthAthwart = DimResolve.resolve(CONFIRMED.platformGussetDepthAthwart, null);
  const dGussetDepthOthers = DimResolve.resolve(CONFIRMED.platformGussetDepthOthers, null);
  const dCrossGussetCount = DimResolve.resolve(CONFIRMED.platformCrossGussetCount, null);
  const dLowerGussetDepth = DimResolve.resolve(CONFIRMED.platformLowerGussetDepth, null);
  const dLowerPlateSize = DimResolve.resolve(CONFIRMED.platformLowerGussetHorizontalPlateSize, null);
  const dPyramidCount = DimResolve.resolve(CONFIRMED.platformFramePyramidCount, null);
  const dHatchSidePlateWidth = DimResolve.resolve(CONFIRMED.platformHatchSidePlateWidth, null);

  const dDeckT = DimResolve.resolve(null, DRAFT.platformDeckThickness);
  const dConeDrop = DimResolve.resolve(null, DRAFT.platformSupportConeDropBelowDeck);
  const dBraceDia = DimResolve.resolve(null, DRAFT.platformPerimeterBraceTubeDia);
  const dRailH = DimResolve.resolve(null, DRAFT.platformRailingHeight);
  const dPostDia = DimResolve.resolve(null, DRAFT.platformRailingPostDia);
  const dPostSpace = DimResolve.resolve(null, DRAFT.platformRailingPostSpacing);
  const dRailCount = DimResolve.resolve(null, DRAFT.platformRailingRailCount);
  const dGuardDia = DimResolve.resolve(null, DRAFT.platformColumnGuardRingDia);
  const dGuardH = DimResolve.resolve(null, DRAFT.platformColumnGuardRingHeight);
  const dGussetThickness = DimResolve.resolve(null, DRAFT.platformGussetPlateThickness);
  const dCrossLength = DimResolve.resolve(null, DRAFT.platformCrossGussetLength);
  const dCrossDepth = DimResolve.resolve(null, DRAFT.platformCrossGussetDepth);
  const dCrossThickness = DimResolve.resolve(null, DRAFT.platformCrossGussetThickness);
  const dCrossOutboardX = DimResolve.resolve(null, DRAFT.platformCrossGussetOutboardX);
  const dCrossSpacingX = DimResolve.resolve(null, DRAFT.platformCrossGussetSpacingX);
  const dLowerCount = DimResolve.resolve(null, DRAFT.platformLowerGussetCount);
  const dLowerSpacing = DimResolve.resolve(null, DRAFT.platformLowerGussetAngularSpacing);
  const dLowerThickness = DimResolve.resolve(null, DRAFT.platformLowerGussetPlateThickness);
  const dLowerBelowDeck = DimResolve.resolve(null, DRAFT.platformLowerGussetElevationBelowDeck);
  const dMainTubeDia = DimResolve.resolve(null, DRAFT.platformFrameMainTubeDiameter);
  const dPyramidTubeDia = DimResolve.resolve(null, DRAFT.platformFramePyramidTubeDiameter);
  const dPyramidBaseWidth = DimResolve.resolve(null, DRAFT.platformFramePyramidBaseWidth);
  const dPyramidDepth = DimResolve.resolve(null, DRAFT.platformFramePyramidDepth);
  const dPyramidTaper = DimResolve.resolve(null, DRAFT.platformFramePyramidTaperRatio);
  const dSidePlateThickness = DimResolve.resolve(null, DRAFT.platformHatchSidePlateThickness);
  const dSidePlateFlareY = DimResolve.resolve(null, DRAFT.platformHatchSidePlateFlareY);

  const buildDimMap = {
    platformDeckThickness: dDeckT,
    platformSupportConeDropBelowDeck: dConeDrop,
    platformPerimeterBraceTubeDia: dBraceDia,
    platformRailingHeight: dRailH,
    platformRailingPostDia: dPostDia,
    platformRailingPostSpacing: dPostSpace,
    platformRailingRailCount: dRailCount,
    platformColumnGuardRingDia: dGuardDia,
    platformColumnGuardRingHeight: dGuardH,
    platformGussetPlateThickness: dGussetThickness,
    platformCrossGussetLength: dCrossLength,
    platformCrossGussetDepth: dCrossDepth,
    platformCrossGussetThickness: dCrossThickness,
    platformCrossGussetOutboardX: dCrossOutboardX,
    platformCrossGussetSpacingX: dCrossSpacingX,
    platformLowerGussetCount: dLowerCount,
    platformLowerGussetAngularSpacing: dLowerSpacing,
    platformLowerGussetPlateThickness: dLowerThickness,
    platformLowerGussetElevationBelowDeck: dLowerBelowDeck,
    platformFrameMainTubeDiameter: dMainTubeDia,
    platformFramePyramidTubeDiameter: dPyramidTubeDia,
    platformFramePyramidBaseWidth: dPyramidBaseWidth,
    platformFramePyramidDepth: dPyramidDepth,
    platformFramePyramidTaperRatio: dPyramidTaper,
    platformHatchSidePlateThickness: dSidePlateThickness,
    platformHatchSidePlateFlareY: dSidePlateFlareY,
  };

  const confirmedDims = {
    platformWidthAthwart: dWidth,
    platformBowFlatWidth: dBowFlat,
    platformSternFlatWidth: dSternFlat,
    platformBowSlopingEdge: dBowSlope,
    platformSternSlopingEdge: dSternSlope,
    platformWingRootDepth: dWingRootDepth,
    platformWingTopEdge: dWingTopEdge,
    platformWingBottomEdge: dWingBottomEdge,
    platformWingTipDepth: dWingTipDepth,
    platformHatchLengthForeAft: dHatchLength,
    platformHatchWidthAthwart: dHatchWidth,
    platformHatchToBowEdge: dHatchToBow,
    platformHatchToSternEdge: dHatchToStern,
    columnToHatchClearance: dColToHatch,
    platformGussetCount: dGussetCount,
    platformGussetAngularSpacing: dGussetSpacing,
    platformGussetDepthAthwart: dGussetDepthAthwart,
    platformGussetDepthOthers: dGussetDepthOthers,
    platformCrossGussetCount: dCrossGussetCount,
    platformLowerGussetDepth: dLowerGussetDepth,
    platformLowerGussetHorizontalPlateSize: dLowerPlateSize,
    platformFramePyramidCount: dPyramidCount,
    platformHatchSidePlateWidth: dHatchSidePlateWidth,
  };

  const meta = {
    ...ModuleMeta.fromDimMap({ ...confirmedDims, ...buildDimMap }),
    usedConstants: [
      'columnDiameter',
      'columnHeightToPlatform',
      ...Object.keys(confirmedDims),
      ...Object.keys(buildDimMap),
    ],
  };

  const DEG_TO_RAD = Math.PI / 180; // derived from Math.PI
  const HALF = 0.5; // derived from symmetric half
  const EXPECTED_GUSSET_COUNT = 8; // derived from confirmed platformGussetCount
  const EXPECTED_GUSSET_SPACING_DEG = 45; // derived from confirmed platformGussetAngularSpacing
  const ATHWART_BEARING_DEG = 90; // derived from athwartships bearing from the bow
  /* Bearings from the bow, positive toward starboard, at the confirmed 45 degree spacing. */
  const GUSSET_BEARINGS_DEG = [0, 45, -45, 90, -90, 135, -135, 180];
  const SOLVER_ITERATIONS = 240; // derived from bisection depth for millimetre closure
  const SOLVER_MARGIN_MM = 1; // derived from bracket inset keeping the square roots real
  const TOLERANCE_MM = 1; // derived from project millimetre closure tolerance
  const RAY_EPSILON = 1e-9; // derived from parallel-ray guard
  const PYRAMID_CORNER_COUNT = 4; // derived from square pyramid base
  const PYRAMID_QUARTER_TURN_DEG = 90; // derived from square pyramid corner spacing
  const PYRAMID_CORNER_OFFSET_DEG = 45; // derived from square pyramid corner bearing from the tube axis
  const CONTOUR_VERTEX_COUNT = 12; // derived from octagon plus one wing each side

  /**
   * @param {number} mmValue
   * @returns {number}
   */
  function scene(mmValue) {
    return mmValue * UNITS.MM_TO_SCENE;
  }

  /**
   * Plan direction for a bearing measured from the bow, positive toward starboard.
   * @param {number} bearingDeg
   * @returns {{x: number, y: number}}
   */
  function bearingDirection(bearingDeg) {
    const t = bearingDeg * DEG_TO_RAD;
    return { x: Math.cos(t), y: Math.sin(t) };
  }

  /**
   * Athwartships half-offset of the wing root, solved from the closed polygon.
   *
   * The bow sloping edge runs from the bow flat end to the wing root forward corner
   * and the stern sloping edge from the stern flat end to the wing root aft corner.
   * Their fore-aft runs must fill the span left over by the wing root depth, which
   * leaves a single unknown.
   *
   * @param {number} spanMm total fore-aft span
   * @returns {number|null} wing root distance from the centreline, null if unsolvable
   */
  function solveWingRootX(spanMm) {
    const halfBow = dBowFlat.value * HALF;
    const halfStern = dSternFlat.value * HALF;
    const targetRun = spanMm - dWingRootDepth.value;

    const runSum = (xr) => {
      const bowTerm = dBowSlope.value ** 2 - (xr - halfBow) ** 2;
      const sternTerm = dSternSlope.value ** 2 - (xr - halfStern) ** 2;
      if (bowTerm < 0 || sternTerm < 0) return null;
      return Math.sqrt(bowTerm) + Math.sqrt(sternTerm);
    };

    let lo = Math.max(halfBow, halfStern) + SOLVER_MARGIN_MM;
    let hi = Math.min(dBowSlope.value + halfBow, dSternSlope.value + halfStern) - SOLVER_MARGIN_MM;
    const loRun = runSum(lo);
    const hiRun = runSum(hi);
    if (loRun === null || hiRun === null || loRun < targetRun || hiRun > targetRun) {
      console.error(
        `[platform] wing root does not close: fore-aft run must reach ${targetRun.toFixed(1)} mm, `
        + `available range ${hiRun === null ? 'n/a' : hiRun.toFixed(1)}…${loRun === null ? 'n/a' : loRun.toFixed(1)} mm`
      );
      return null;
    }

    for (let i = 0; i < SOLVER_ITERATIONS; i++) {
      const mid = (lo + hi) * HALF;
      const midRun = runSum(mid);
      if (midRun === null || midRun < targetRun) hi = mid;
      else lo = mid;
    }
    return (lo + hi) * HALF;
  }

  /**
   * Outboard run and corner shifts of the wing, solved from its two edge lengths
   * and the tip depth.
   * @returns {{outboardRun: number, forwardDrop: number, aftRise: number}|null}
   */
  function solveWing() {
    const depthLoss = dWingRootDepth.value - dWingTipDepth.value;
    if (depthLoss <= 0) {
      console.error(
        `[platform] wing tip depth ${dWingTipDepth.value} mm must be less than root depth ${dWingRootDepth.value} mm`
      );
      return null;
    }

    const dropMinusRise = (dWingTopEdge.value ** 2 - dWingBottomEdge.value ** 2) / depthLoss;
    const forwardDrop = (depthLoss + dropMinusRise) * HALF;
    const aftRise = depthLoss - forwardDrop;
    const runSquared = dWingTopEdge.value ** 2 - forwardDrop ** 2;
    if (runSquared <= 0) {
      console.error(
        `[platform] wing edges do not close: forward edge ${dWingTopEdge.value} mm is too short for a `
        + `${forwardDrop.toFixed(1)} mm fore-aft shift`
      );
      return null;
    }
    return { outboardRun: Math.sqrt(runSquared), forwardDrop, aftRise };
  }

  /**
   * Full plan geometry in column-axis coordinates, fore-aft along +Z (bow).
   * Every corner here is derived, none is entered.
   * @returns {object|null}
   */
  function planGeometry() {
    if (Object.values(confirmedDims).some((d) => d.value === null)) return null;
    if (dColumnDia.value === null) return null;

    const spanForeAft = dHatchToBow.value + dHatchLength.value + dHatchToStern.value;
    const columnRadius = dColumnDia.value * HALF;
    const axisToHatchForwardEdge = columnRadius + dColToHatch.value;
    const axisToBowEdge = dHatchToBow.value - axisToHatchForwardEdge;
    const axisToSternEdge = spanForeAft - axisToBowEdge;

    const wingRootY = solveWingRootX(spanForeAft);
    const wing = solveWing();
    if (wingRootY === null || wing === null) return null;

    const halfBow = dBowFlat.value * HALF;
    const halfStern = dSternFlat.value * HALF;
    const xBowEdge = axisToBowEdge;
    const xSternEdge = -axisToSternEdge;
    const bowSlopeRun = Math.sqrt(dBowSlope.value ** 2 - (wingRootY - halfBow) ** 2);

    const xRootFwd = xBowEdge - bowSlopeRun;
    const xRootAft = xRootFwd - dWingRootDepth.value;
    const xTipFwd = xRootFwd - wing.forwardDrop;
    const xTipAft = xRootAft + wing.aftRise;
    const wingTipY = wingRootY + wing.outboardRun;

    /* Closed contour, port side first, first point repeated by the consumers. */
    const contour = [
      [xBowEdge, -halfBow], [xBowEdge, halfBow],
      [xRootFwd, wingRootY], [xTipFwd, wingTipY],
      [xTipAft, wingTipY], [xRootAft, wingRootY],
      [xSternEdge, halfStern], [xSternEdge, -halfStern],
      [xRootAft, -wingRootY], [xTipAft, -wingTipY],
      [xTipFwd, -wingTipY], [xRootFwd, -wingRootY],
    ];

    const hatchForwardEdgeX = -axisToHatchForwardEdge;
    return {
      spanForeAft,
      columnRadius,
      axisToHatchForwardEdge,
      axisToBowEdge,
      axisToSternEdge,
      platformCentreForeAft: spanForeAft * HALF,
      columnOffsetForwardOfCentre: spanForeAft * HALF - axisToBowEdge,
      wingRootY,
      wingTipY,
      overallWidth: wingTipY + wingTipY,
      widthDifference: wingTipY + wingTipY - dWidth.value,
      xBowEdge,
      xSternEdge,
      hatchForwardEdgeX,
      hatchAftEdgeX: hatchForwardEdgeX - dHatchLength.value,
      hatchCentreX: hatchForwardEdgeX - dHatchLength.value * HALF,
      contour,
    };
  }

  /**
   * Distance from the column axis to the plan contour along a bearing.
   * @param {number[][]} contour
   * @param {number} bearingDeg
   * @returns {number|null}
   */
  function radialDistanceToEdgeMm(contour, bearingDeg) {
    const dir = bearingDirection(bearingDeg);
    let best = null;

    for (let i = 0; i < contour.length; i++) {
      const [ax, ay] = contour[i];
      const [bx, by] = contour[(i + 1) % contour.length];
      const ex = bx - ax;
      const ey = by - ay;
      const denom = dir.x * ey - dir.y * ex;
      if (Math.abs(denom) < RAY_EPSILON) continue;

      const along = (ax * ey - ay * ex) / denom;
      const edgeParam = (ay * dir.x - ax * dir.y) / (ex * dir.y - ey * dir.x);
      if (along <= 0 || edgeParam < 0 || edgeParam > 1) continue;
      if (best === null || along < best) best = along;
    }
    return best;
  }

  /**
   * @param {number} bearingDeg
   * @returns {number} depth at the column in mm
   */
  function gussetDepthMm(bearingDeg) {
    return Math.abs(bearingDeg) === ATHWART_BEARING_DEG
      ? dGussetDepthAthwart.value
      : dGussetDepthOthers.value;
  }

  /**
   * Radial distance, depth and lower-edge slope for each of the eight gussets.
   * The slope runs over the exposed part of the plate, from the column surface to
   * the deck edge.
   * @param {object} plan
   * @returns {Array<{bearingDeg: number, radialMm: number, depthMm: number, slopeDeg: number}>|null}
   */
  function gussetSchedule(plan) {
    const rows = [];
    for (const bearingDeg of GUSSET_BEARINGS_DEG) {
      const radialMm = radialDistanceToEdgeMm(plan.contour, bearingDeg);
      if (radialMm === null) {
        console.error(`[platform] no platform edge found on bearing ${bearingDeg}°`);
        return null;
      }
      const depthMm = gussetDepthMm(bearingDeg);
      const run = radialMm - plan.columnRadius;
      rows.push({
        bearingDeg,
        radialMm,
        depthMm,
        slopeDeg: Math.atan2(depthMm, run) / DEG_TO_RAD,
      });
    }
    return rows;
  }

  /**
   * Athwartships offsets of the four fore-and-aft cross gussets.
   * @returns {number[]} athwartships X offsets, two each side
   */
  function crossGussetOffsetsY() {
    const inner = dCrossOutboardX.value;
    const outer = inner + dCrossSpacingX.value;
    return [inner, outer, -inner, -outer];
  }

  /**
   * @param {number[][]} contour
   * @returns {THREE.Shape}
   */
  function buildDeckShape(contour, plan) {
    const shape = new THREE.Shape();
    contour.forEach(([xFwd, yStb], i) => {
      const sx = scene(xFwd);
      const sy = scene(yStb);
      if (i === 0) shape.moveTo(sx, sy);
      else shape.lineTo(sx, sy);
    });
    shape.closePath();

    const hole = new THREE.Path();
    hole.absellipse(
      scene(plan.hatchCentreX),
      0,
      scene(dHatchLength.value * HALF),
      scene(dHatchWidth.value * HALF),
      0,
      Math.PI + Math.PI,
      false,
      0
    );
    shape.holes.push(hole);
    return shape;
  }

  /**
   * One radial gusset: deepest at the column, tapering to nothing at the deck edge.
   * @param {THREE.Group} grp
   * @param {{bearingDeg: number, radialMm: number, depthMm: number}} row
   * @param {number} columnRadiusMm
   * @param {number} deckUndersideZmm
   */
  function addRadialGusset(grp, row, columnRadiusMm, deckUndersideZmm) {
    const thickness = scene(dGussetThickness.value);
    const profile = new THREE.Shape();
    profile.moveTo(scene(columnRadiusMm), scene(row.depthMm));
    profile.lineTo(scene(row.radialMm), scene(row.depthMm));
    profile.lineTo(scene(columnRadiusMm), 0);
    profile.closePath();

    const geo = new THREE.ExtrudeGeometry(profile, { depth: thickness, bevelEnabled: false });
    geo.translate(0, 0, -thickness * HALF);
    const plate = GeomBuild.mesh(geo, [dGussetThickness.source]);
    /* Profile lies in its own XY with depth along its Z; stand it up, then spin about the vertical. */
    plate.rotation.x = Math.PI / 2;
    plate.position.set(0, 0, scene(deckUndersideZmm - row.depthMm));
    const dir = bearingDirection(row.bearingDeg);
    const holder = new THREE.Group();
    holder.rotation.z = Math.atan2(dir.y, dir.x);
    holder.add(plate);
    plate.userData.gussetBearingDeg = row.bearingDeg;
    plate.userData.gussetDepthMm = row.depthMm;
    plate.userData.gussetRadialMm = row.radialMm;
    grp.add(holder);
  }

  /**
   * One fore-and-aft cross gusset, centred on the athwartships gusset it crosses.
   * @param {THREE.Group} grp
   * @param {number} offsetYmm
   * @param {number} deckUndersideZmm
   */
  function addCrossGusset(grp, offsetYmm, deckUndersideZmm) {
    const geo = new THREE.BoxGeometry(
      scene(dCrossLength.value),
      scene(dCrossThickness.value),
      scene(dCrossDepth.value)
    );
    const plate = GeomBuild.mesh(geo, [dCrossThickness.source, dCrossLength.source]);
    plate.position.set(0, scene(offsetYmm), scene(deckUndersideZmm - dCrossDepth.value * HALF));
    plate.userData.crossGussetMidpointXmm = 0;
    plate.userData.crossGussetOffsetYmm = offsetYmm;
    grp.add(plate);
  }

  /**
   * Inverted tube pyramid hanging under a main frame tube.
   * @param {THREE.Group} grp
   * @param {{x: number, y: number}} dir
   * @param {number} radiusMm distance of the pyramid centre from the column axis
   * @param {number} tubeZmm
   * @param {number} baseWidthMm
   * @param {number} depthMm
   */
  function addInvertedPyramid(grp, dir, radiusMm, tubeZmm, baseWidthMm, depthMm) {
    const tubeR = scene(dPyramidTubeDia.value * HALF);
    const centre = new THREE.Vector3(scene(dir.x * radiusMm), scene(dir.y * radiusMm), scene(tubeZmm));
    const apex = centre.clone().setZ(scene(tubeZmm - depthMm));
    const halfDiagonal = baseWidthMm * HALF * Math.SQRT2;
    const baseBearing = Math.atan2(dir.y, dir.x) / DEG_TO_RAD;

    const corners = [];
    for (let i = 0; i < PYRAMID_CORNER_COUNT; i++) {
      const cornerDeg = baseBearing + PYRAMID_CORNER_OFFSET_DEG + i * PYRAMID_QUARTER_TURN_DEG;
      const t = cornerDeg * DEG_TO_RAD;
      corners.push(new THREE.Vector3(
        centre.x + scene(Math.cos(t) * halfDiagonal),
        centre.y + scene(Math.sin(t) * halfDiagonal),
        centre.z
      ));
    }

    corners.forEach((corner, i) => {
      grp.add(GeomBuild.pipe(corner, apex, tubeR, [dPyramidTubeDia.source]));
      grp.add(GeomBuild.pipe(corner, corners[(i + 1) % PYRAMID_CORNER_COUNT], tubeR, [dPyramidTubeDia.source]));
    });
  }

  /**
   * Lower gusset at the column plus the main tube and its pyramids.
   * @param {THREE.Group} grp
   * @param {number} bearingDeg
   * @param {object} plan
   * @param {number} lowerTopZmm
   */
  function addLowerGussetAndFrame(grp, bearingDeg, plan, lowerTopZmm) {
    const dir = bearingDirection(bearingDeg);
    const plateSize = dLowerPlateSize.value;
    const thickness = scene(dLowerThickness.value);

    const profile = new THREE.Shape();
    profile.moveTo(scene(plan.columnRadius), scene(dLowerGussetDepth.value));
    profile.lineTo(scene(plan.columnRadius + plateSize), scene(dLowerGussetDepth.value));
    profile.lineTo(scene(plan.columnRadius), 0);
    profile.closePath();
    const geo = new THREE.ExtrudeGeometry(profile, { depth: thickness, bevelEnabled: false });
    geo.translate(0, 0, -thickness * HALF);
    const web = GeomBuild.mesh(geo, [dLowerThickness.source]);
    web.rotation.x = Math.PI / 2;
    web.position.set(0, 0, scene(lowerTopZmm - dLowerGussetDepth.value));
    const webHolder = new THREE.Group();
    webHolder.rotation.z = Math.atan2(dir.y, dir.x);
    webHolder.add(web);
    grp.add(webHolder);

    const shelfGeo = new THREE.BoxGeometry(scene(plateSize), scene(plateSize), thickness);
    const shelf = GeomBuild.mesh(shelfGeo, [dLowerPlateSize.source]);
    const shelfRadius = plan.columnRadius + plateSize * HALF;
    shelf.position.set(
      scene(dir.x * shelfRadius),
      scene(dir.y * shelfRadius),
      scene(lowerTopZmm - dLowerGussetDepth.value)
    );
    shelf.rotation.z = Math.atan2(dir.y, dir.x);
    grp.add(shelf);

    const edgeRadius = radialDistanceToEdgeMm(plan.contour, bearingDeg);
    if (edgeRadius === null) return;

    const tubeZ = lowerTopZmm - dLowerGussetDepth.value * HALF;
    const tubeStart = plan.columnRadius;
    grp.add(GeomBuild.pipe(
      new THREE.Vector3(scene(dir.x * tubeStart), scene(dir.y * tubeStart), scene(tubeZ)),
      new THREE.Vector3(scene(dir.x * edgeRadius), scene(dir.y * edgeRadius), scene(tubeZ)),
      scene(dMainTubeDia.value * HALF),
      [dMainTubeDia.source]
    ));

    const count = Math.round(dPyramidCount.value);
    const span = edgeRadius - tubeStart;
    for (let i = 0; i < count; i++) {
      const taper = dPyramidTaper.value ** i;
      const radius = tubeStart + span * ((i + HALF) / count);
      addInvertedPyramid(
        grp,
        dir,
        radius,
        tubeZ,
        dPyramidBaseWidth.value * taper,
        dPyramidDepth.value * taper
      );
    }
  }

  /**
   * One plate flanking the hatch: outboard from the column, then parallel to the
   * centreline to the stern edge. The confirmed 300 mm is the vertical depth of the web.
   * @param {THREE.Group} grp
   * @param {number} sideSign athwartships sign (+1 starboard, −1 port)
   * @param {object} plan
   * @param {number} deckUndersideZmm
   */
  function addHatchSidePlate(grp, sideSign, plan, deckUndersideZmm) {
    const halfHatch = dHatchWidth.value * HALF;
    const startX = -Math.sqrt(Math.max(0, plan.columnRadius ** 2 - halfHatch ** 2));
    const flareY = dSidePlateFlareY.value;
    const depth = dHatchSidePlateWidth.value;
    const thickness = dSidePlateThickness.value;
    const centreZ = deckUndersideZmm - depth * HALF;

    /* The flare finishes at the hatch forward edge so the plate is already clear
       of the hatch before it runs aft past it. */
    const legs = [
      [[startX, sideSign * halfHatch], [plan.hatchForwardEdgeX, sideSign * flareY]],
      [[plan.hatchForwardEdgeX, sideSign * flareY], [plan.xSternEdge, sideSign * flareY]],
    ];

    legs.forEach(([[x1, y1], [x2, y2]]) => {
      const length = Math.hypot(x2 - x1, y2 - y1);
      if (length < TOLERANCE_MM) return;
      const geo = new THREE.BoxGeometry(scene(length), scene(thickness), scene(depth));
      const web = GeomBuild.mesh(geo, [dSidePlateThickness.source, dHatchSidePlateWidth.source]);
      web.position.set(scene((x1 + x2) * HALF), scene((y1 + y2) * HALF), scene(centreZ));
      web.rotation.z = Math.atan2(y2 - y1, x2 - x1);
      web.userData.hatchSidePlate = true;
      grp.add(web);
    });
  }

  /**
   * @param {THREE.Group} grp
   * @param {number[][]} contour
   * @param {number} deckTopZmm
   */
  function buildRailing(grp, contour, deckTopZmm) {
    const postR = scene(dPostDia.value * HALF);
    const postH = dRailH.value;
    const spacing = dPostSpace.value;
    const railCount = Math.max(1, Math.round(dRailCount.value));

    const posts = [];
    let distAcc = 0;
    let nextPost = 0;

    for (let i = 0; i < contour.length; i++) {
      const a = contour[i];
      const b = contour[(i + 1) % contour.length];
      const segLen = Math.hypot(b[0] - a[0], b[1] - a[1]);
      while (nextPost <= distAcc + segLen) {
        const u = (nextPost - distAcc) / segLen;
        posts.push([a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])]);
        nextPost += spacing;
      }
      distAcc += segLen;
    }

    posts.forEach(([px, py]) => {
      const post = GeomBuild.mesh(
        new THREE.CylinderGeometry(postR, postR, scene(postH), RENDER_CONFIG.CYLINDER_LOW_SEGMENTS),
        [dPostDia.source, dRailH.source]
      );
      /* CylinderGeometry runs along its own Y; a railing post is vertical, along ship Z. */
      post.rotation.x = Math.PI / 2;
      post.position.set(scene(px), scene(py), scene(deckTopZmm + postH * HALF));
      grp.add(post);
    });

    for (let r = 1; r <= railCount; r++) {
      const zRail = deckTopZmm + (postH * r) / (railCount + 1);
      for (let i = 0; i < contour.length; i++) {
        const a = contour[i];
        const b = contour[(i + 1) % contour.length];
        grp.add(GeomBuild.pipe(
          new THREE.Vector3(scene(a[0]), scene(a[1]), scene(zRail)),
          new THREE.Vector3(scene(b[0]), scene(b[1]), scene(zRail)),
          postR,
          [dPostDia.source]
        ));
      }
    }
  }

  /**
   * @param {THREE.Group} grp
   * @param {number[][]} contour
   * @param {number} deckUndersideZmm
   */
  function buildPerimeterBrace(grp, contour, deckUndersideZmm) {
    const braceR = scene(dBraceDia.value * HALF);
    for (let i = 0; i < contour.length; i++) {
      const a = contour[i];
      const b = contour[(i + 1) % contour.length];
      grp.add(GeomBuild.pipe(
        new THREE.Vector3(scene(a[0]), scene(a[1]), scene(deckUndersideZmm)),
        new THREE.Vector3(scene(b[0]), scene(b[1]), scene(deckUndersideZmm)),
        braceR,
        [dBraceDia.source]
      ));
    }
  }

  /**
   * @param {THREE.Group} grp
   * @param {number} deckTopZmm
   */
  function buildColumnGuard(grp, deckTopZmm) {
    const outerR = scene(dGuardDia.value * HALF);
    const guard = GeomBuild.mesh(
      new THREE.CylinderGeometry(
        outerR, outerR, scene(dGuardH.value), RENDER_CONFIG.CYLINDER_RADIAL_SEGMENTS, 1, true
      ),
      [dGuardDia.source, dGuardH.source]
    );
    guard.rotation.x = Math.PI / 2;
    guard.position.set(0, 0, scene(deckTopZmm + dGuardH.value * HALF));
    grp.add(guard);
  }

  /**
   * Console errors for the conditions that must hold once the contour is derived.
   * @param {object} plan
   * @param {Array<object>} schedule
   */
  function runBuildChecks(plan, schedule) {
    if (dGussetCount.value !== EXPECTED_GUSSET_COUNT || dGussetSpacing.value !== EXPECTED_GUSSET_SPACING_DEG) {
      console.error(
        `[platform] gusset arrangement must be ${EXPECTED_GUSSET_COUNT} at `
        + `${EXPECTED_GUSSET_SPACING_DEG}°, got ${dGussetCount.value} at ${dGussetSpacing.value}°`
      );
    }
    if (schedule.length !== EXPECTED_GUSSET_COUNT) {
      console.error(`[platform] built ${schedule.length} gussets, expected ${EXPECTED_GUSSET_COUNT}`);
    }

    const athwart = schedule.filter((r) => Math.abs(r.bearingDeg) === ATHWART_BEARING_DEG);
    const others = schedule.filter((r) => Math.abs(r.bearingDeg) !== ATHWART_BEARING_DEG);
    const shallowestAthwart = Math.min(...athwart.map((r) => r.depthMm));
    const deepestOther = Math.max(...others.map((r) => r.depthMm));
    if (athwart.length !== 2 || shallowestAthwart <= deepestOther) {
      console.error(
        `[platform] athwartships gussets must be the deepest at the column: `
        + `${shallowestAthwart} mm against ${deepestOther} mm on the others`
      );
    }

    schedule.forEach((row) => {
      if (row.radialMm <= plan.columnRadius + TOLERANCE_MM) {
        console.error(
          `[platform] gusset on bearing ${row.bearingDeg}° does not reach the deck edge: `
          + `edge at ${row.radialMm.toFixed(1)} mm, column surface at ${plan.columnRadius.toFixed(1)} mm`
        );
      }
      if (row.radialMm > plan.wingTipY + TOLERANCE_MM) {
        console.error(
          `[platform] gusset on bearing ${row.bearingDeg}° extends ${row.radialMm.toFixed(1)} mm, `
          + `beyond the platform contour at ${plan.wingTipY.toFixed(1)} mm`
        );
      }
    });

    const athwartReach = schedule.find((r) => r.bearingDeg === ATHWART_BEARING_DEG);
    crossGussetOffsetsY().forEach((offsetY) => {
      if (Math.abs(offsetY) > athwartReach.radialMm - TOLERANCE_MM) {
        console.error(
          `[platform] cross gusset at Y=${offsetY.toFixed(1)} mm does not cross the athwartships `
          + `gusset, which reaches ${athwartReach.radialMm.toFixed(1)} mm`
        );
      }
    });
    if (crossGussetOffsetsY().length !== dCrossGussetCount.value) {
      console.error(
        `[platform] built ${crossGussetOffsetsY().length} cross gussets, `
        + `expected ${dCrossGussetCount.value}`
      );
    }

    if (plan.contour.length !== CONTOUR_VERTEX_COUNT) {
      console.error(
        `[platform] plan contour has ${plan.contour.length} vertices, expected ${CONTOUR_VERTEX_COUNT}`
      );
    }
    const mirrored = plan.contour.every(([x, y]) => plan.contour.some(
      ([mx, my]) => Math.abs(mx - x) <= TOLERANCE_MM && Math.abs(my + y) <= TOLERANCE_MM
    ));
    if (!mirrored) {
      console.error(
        `[platform] plan contour is not symmetric about the centreline within ${TOLERANCE_MM} mm`
      );
    }
  }

  /**
   * @returns {THREE.Group|null}
   */
  function build() {
    if (Object.values(buildDimMap).some((d) => d.value === null)) return null;
    if (dColBottom.value === null || dWidth.value === null) return null;

    const plan = planGeometry();
    if (plan === null) return null;
    const schedule = gussetSchedule(plan);
    if (schedule === null) return null;

    const deckUndersideZ = dColBottom.value + dConeDrop.value;
    const deckTopZ = deckUndersideZ + dDeckT.value;
    const lowerTopZ = deckUndersideZ - dLowerBelowDeck.value;

    const grp = new THREE.Group();
    grp.name = 'PLATFORM';

    /* The deck shape is already drawn in the ship plan (X fore-aft, Y athwartships),
       extruded upward along ship Z — no rotation needed. */
    const deckGeo = new THREE.ExtrudeGeometry(
      buildDeckShape(plan.contour, plan),
      { depth: scene(dDeckT.value), bevelEnabled: false }
    );
    const deck = GeomBuild.mesh(deckGeo, [dDeckT.source]);
    deck.position.z = scene(deckUndersideZ);
    grp.add(deck);

    schedule.forEach((row) => addRadialGusset(grp, row, plan.columnRadius, deckUndersideZ));
    crossGussetOffsetsY().forEach((offsetY) => addCrossGusset(grp, offsetY, deckUndersideZ));

    const lowerCount = Math.round(dLowerCount.value);
    for (let i = 0; i < lowerCount; i++) {
      addLowerGussetAndFrame(grp, i * dLowerSpacing.value, plan, lowerTopZ);
    }

    addHatchSidePlate(grp, 1, plan, deckUndersideZ);
    addHatchSidePlate(grp, -1, plan, deckUndersideZ);

    buildPerimeterBrace(grp, plan.contour, deckUndersideZ);
    buildRailing(grp, plan.contour, deckTopZ);
    buildColumnGuard(grp, deckTopZ);

    runBuildChecks(plan, schedule);

    grp.userData.platformReport = { ...plan, gussets: schedule };
    return grp;
  }

  return { name: 'platform', build, meta, planGeometry, gussetSchedule };
})();
