/**
 * Module: mast_hoops — bow-side protectors welded to the mast column only.
 *
 * Plan shape: coordinate-built T — centre stay A–B, straight cross bar D–C, and two cubic
 * curved ends C–E and D–F. The weld points E and F come from the measured chord between them;
 * the curve shape is solved to match the measured overall width and outer bar length.
 */

/* global THREE, CONFIRMED, DRAFT, UNITS, DimResolve, GeomBuild, ModuleMeta, RENDER_CONFIG, AttachmentElevations */

const MastHoopsModule = (() => {
  const dColDia = DimResolve.resolve(CONFIRMED.columnDiameter, null);
  const dHoopCount = DimResolve.resolve(CONFIRMED.mastHoopCount, null);
  const dDirection = DimResolve.resolve(CONFIRMED.protectorDirection, null);
  const dStayLen = DimResolve.resolve(CONFIRMED.protectorCentreStayLength, null);
  const dCrossStraight = DimResolve.resolve(CONFIRMED.protectorCrossBarStraightLength, null);
  const dOverallWidth = DimResolve.resolve(CONFIRMED.protectorOverallWidth, null);
  const dOuterBarLength = DimResolve.resolve(CONFIRMED.protectorOuterBarLength, null);
  const dWeldSpacing = DimResolve.resolve(CONFIRMED.protectorWeldSpacing, null);
  const dGeometryUniform = DimResolve.resolve(CONFIRMED.protectorGeometryUniform, null);
  const dElevations = DimResolve.resolve(CONFIRMED.protectorElevations, null);
  const dBarDia = DimResolve.resolve(null, DRAFT.protectorBarDiameter);
  const dTiltAngle = DimResolve.resolve(null, DRAFT.protectorTiltAngle);

  const QUARTER_TURN = Math.PI / 2; // derived from quarter turn in plan
  const HALF = 0.5; // derived from symmetric half
  const RAD_TO_DEG = 180 / Math.PI; // derived from degree conversion
  const PLAN_FORWARD_MIN_Z_MM = 0; // derived from protector must sit forward of column centre
  const MIRROR_PLAN_TOLERANCE_MM = 1; // derived from port/starboard mirror check
  const WELD_POINT_TOLERANCE_MM = 2; // derived from column weld point identification
  const GEOMETRY_MATCH_TOLERANCE_MM = 0.5; // derived from identical protector instance comparison
  const COLUMN_INSIDE_TOLERANCE_MM = 0.01; // derived from weld-point radial comparison slack
  const EXPECTED_PROTECTOR_COUNT = 3; // derived from mastHoopCount confirmed value
  const BARS_PER_PROTECTOR = 4; // derived from centre stay plus three cross bar segments
  const OUTER_BAR_LENGTH_TOLERANCE_MM = 20; // derived from measured outer bar length tolerance
  const CURVE_SAMPLE_COUNT = 400; // derived from plan curve length integration resolution
  const CURVE_HANDLE_MIN_MM = 20; // derived from shortest tangent handle that keeps a real tangent at C
  const CURVE_HANDLE_MAX_MM = 700; // derived from tangent handle search span
  const CURVE_SPREAD_MAX_MM = 1200; // derived from apex control offset search span
  const CURVE_COARSE_STEP_MM = 10; // derived from curve fit coarse grid step
  const CURVE_REFINE_START_MM = 5; // derived from curve fit refinement start step
  const CURVE_REFINE_END_MM = 0.01; // derived from curve fit refinement end step

  const dimMap = {
    protectorCentreStayLength: dStayLen,
    protectorCrossBarStraightLength: dCrossStraight,
    protectorOverallWidth: dOverallWidth,
    protectorOuterBarLength: dOuterBarLength,
    protectorWeldSpacing: dWeldSpacing,
    protectorElevations: dElevations,
    protectorBarDiameter: dBarDia,
    protectorTiltAngle: dTiltAngle,
  };

  const meta = {
    ...ModuleMeta.fromDimMap(dimMap),
    usedConstants: [
      'columnDiameter',
      'mastHoopCount',
      'protectorDirection',
      'protectorGeometryUniform',
      'combinedCollarProtectorElevation',
      ...Object.keys(dimMap),
    ],
  };

  /**
   * @param {number} mmVal
   * @returns {number}
   */
  function scene(mmVal) {
    return mmVal * UNITS.MM_TO_SCENE;
  }

  /**
   * @param {number} sceneVal
   * @returns {number}
   */
  function toMm(sceneVal) {
    return sceneVal * UNITS.SCENE_TO_MM;
  }

  /**
   * Azimuth from column axis: bow = +Z, aft = −Z, port = −X, starboard = +X.
   * @param {string|null} direction
   * @returns {number|null} rad
   */
  function directionAzimuth(direction) {
    if (direction === 'bow') return 0;
    if (direction === 'aft') return Math.PI;
    if (direction === 'port') return -QUARTER_TURN;
    if (direction === 'starboard') return QUARTER_TURN;
    return null;
  }

  /**
   * @param {{ x: number, z: number }} a
   * @param {{ x: number, z: number }} b
   * @returns {number}
   */
  function planDistanceMm(a, b) {
    return Math.hypot(b.x - a.x, b.z - a.z);
  }

  /**
   * @param {{ x: number, z: number }} planPt mm
   * @param {number} yMm
   * @returns {THREE.Vector3}
   */
  function planToScene(planPt, yMm) {
    return new THREE.Vector3(scene(planPt.x), scene(yMm), scene(planPt.z));
  }

  /**
   * @param {THREE.Vector3} v scene
   * @returns {{ x: number, z: number }}
   */
  function sceneToPlan(v) {
    return { x: toMm(v.x), z: toMm(v.z) };
  }

  /**
   * @param {{ x: number, z: number }} p0
   * @param {{ x: number, z: number }} p1 first control point
   * @param {{ x: number, z: number }} p2 second control point
   * @param {{ x: number, z: number }} p3
   * @param {number} t
   * @returns {{ x: number, z: number }}
   */
  function sampleCubicPlan(p0, p1, p2, p3, t) {
    const u = 1 - t;
    const a = u * u * u;
    const b = 3 * u * u * t;
    const c = 3 * u * t * t;
    const d = t * t * t;
    return {
      x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
      z: a * p0.z + b * p1.z + c * p2.z + d * p3.z,
    };
  }

  /**
   * @param {{ x: number, z: number }} p0
   * @param {{ x: number, z: number }} p1
   * @param {{ x: number, z: number }} p2
   * @param {{ x: number, z: number }} p3
   * @returns {{ lengthMm: number, maxXmm: number }}
   */
  function measureCubicPlan(p0, p1, p2, p3) {
    let lengthMm = 0;
    let maxXmm = p0.x;
    let prev = p0;
    for (let i = 1; i <= CURVE_SAMPLE_COUNT; i += 1) {
      const pt = sampleCubicPlan(p0, p1, p2, p3, i / CURVE_SAMPLE_COUNT);
      lengthMm += planDistanceMm(prev, pt);
      if (pt.x > maxXmm) maxXmm = pt.x;
      prev = pt;
    }
    return { lengthMm, maxXmm };
  }

  /**
   * Solve the two curve control points so the outer bar matches the measured overall width and
   * total length. The first control point stays on the straight bar axis, so the join at C has
   * no corner.
   * @param {{ x: number, z: number }} pointC
   * @param {{ x: number, z: number }} pointE
   * @param {number} straightLenMm
   * @returns {{ control1: object, control2: object, widthMm: number, barLengthMm: number }}
   */
  function solveOuterBarCurve(pointC, pointE, straightLenMm) {
    const midZ = (pointC.z + pointE.z) * HALF;
    const targetWidth = dOverallWidth.value;
    const targetBarLen = dOuterBarLength.value;
    let best = null;

    const evaluate = (handleMm, spreadMm) => {
      const control1 = { x: pointC.x + handleMm, z: pointC.z };
      const control2 = { x: pointC.x + handleMm + spreadMm, z: midZ };
      const m = measureCubicPlan(pointC, control1, control2, pointE);
      const widthMm = 2 * m.maxXmm;
      const barLengthMm = straightLenMm + 2 * m.lengthMm;
      const errWidth = (widthMm - targetWidth) / targetWidth;
      const errLength = (barLengthMm - targetBarLen) / targetBarLen;
      const cost = errWidth * errWidth + errLength * errLength;
      if (best === null || cost < best.cost) {
        best = { handleMm, spreadMm, cost, control1, control2, widthMm, barLengthMm };
      }
    };

    for (let handleMm = CURVE_HANDLE_MIN_MM; handleMm <= CURVE_HANDLE_MAX_MM; handleMm += CURVE_COARSE_STEP_MM) {
      for (let spreadMm = 0; spreadMm <= CURVE_SPREAD_MAX_MM; spreadMm += CURVE_COARSE_STEP_MM) {
        evaluate(handleMm, spreadMm);
      }
    }

    let step = CURVE_REFINE_START_MM;
    while (step >= CURVE_REFINE_END_MM) {
      let improved = true;
      while (improved) {
        const costBefore = best.cost;
        const { handleMm, spreadMm } = best;
        [
          [handleMm + step, spreadMm],
          [handleMm - step, spreadMm],
          [handleMm, spreadMm + step],
          [handleMm, spreadMm - step],
        ].forEach(([h, s]) => {
          if (h >= CURVE_HANDLE_MIN_MM && h <= CURVE_HANDLE_MAX_MM && s >= 0) evaluate(h, s);
        });
        improved = best.cost < costBefore;
      }
      step /= 2;
    }

    return best;
  }

  /**
   * @param {THREE.Group} grp
   * @param {THREE.CurvePath} path
   * @param {number} tubeRadius scene
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @returns {THREE.Mesh}
   */
  function addSweptTube(grp, path, tubeRadius, sources) {
    const tubularSegments = RENDER_CONFIG.PROTECTOR_CURVE_SEGMENTS * path.curves.length;
    const mesh = GeomBuild.mesh(
      new THREE.TubeGeometry(
        path,
        tubularSegments,
        tubeRadius,
        RENDER_CONFIG.TUBE_RADIAL_SEGMENTS,
        false
      ),
      sources
    );
    mesh.userData.partSection = 'round_bar';
    grp.add(mesh);
    return mesh;
  }

  /**
   * Coordinate-based protector plan at column axis; flat horizontal assembly.
   * @param {number} colRadiusMm
   * @returns {object}
   */
  function buildProtectorPlan(colRadiusMm) {
    const weldHalfAngleRad = Math.asin((dWeldSpacing.value * HALF) / colRadiusMm);
    const straightHalf = dCrossStraight.value * HALF;

    const pointA = { x: 0, z: colRadiusMm };
    const pointB = { x: 0, z: colRadiusMm + dStayLen.value };
    const pointC = { x: straightHalf, z: pointB.z };
    const pointD = { x: -straightHalf, z: pointB.z };
    const pointE = {
      x: colRadiusMm * Math.sin(weldHalfAngleRad),
      z: colRadiusMm * Math.cos(weldHalfAngleRad),
    };
    const pointF = { x: -pointE.x, z: pointE.z };

    const fit = solveOuterBarCurve(pointC, pointE, dCrossStraight.value);
    const stbdControl1 = fit.control1;
    const stbdControl2 = fit.control2;
    const portControl1 = { x: -stbdControl1.x, z: stbdControl1.z };
    const portControl2 = { x: -stbdControl2.x, z: stbdControl2.z };

    return {
      pointA,
      pointB,
      pointC,
      pointD,
      pointE,
      pointF,
      stbdControl1,
      stbdControl2,
      portControl1,
      portControl2,
      weldHalfAngleDeg: weldHalfAngleRad * RAD_TO_DEG,
      fittedWidthMm: fit.widthMm,
      fittedBarLengthMm: fit.barLengthMm,
      barDiameterMm: dBarDia.value,
    };
  }

  /**
   * Place the shared plan geometry at one elevation (constant Y).
   * @param {object} plan
   * @param {number} baseYmm
   * @returns {object}
   */
  function buildProtectorAtElevation(plan, baseYmm) {
    const {
      pointC, pointD, pointE, pointF,
      stbdControl1, stbdControl2, portControl1, portControl2,
    } = plan;

    const portCurve = new THREE.CubicBezierCurve3(
      planToScene(pointD, baseYmm),
      planToScene(portControl1, baseYmm),
      planToScene(portControl2, baseYmm),
      planToScene(pointF, baseYmm)
    );
    const straightCurve = new THREE.LineCurve3(
      planToScene(pointD, baseYmm),
      planToScene(pointC, baseYmm)
    );
    const stbdCurve = new THREE.CubicBezierCurve3(
      planToScene(pointC, baseYmm),
      planToScene(stbdControl1, baseYmm),
      planToScene(stbdControl2, baseYmm),
      planToScene(pointE, baseYmm)
    );

    const crossPath = new THREE.CurvePath();
    crossPath.add(portCurve);
    crossPath.add(straightCurve);
    crossPath.add(stbdCurve);

    return {
      ...plan,
      baseYmm,
      portCurve,
      straightCurve,
      stbdCurve,
      crossPath,
      crossBarLengthMm: toMm(crossPath.getLength()),
    };
  }

  /**
   * @param {{ x: number, z: number }} a
   * @param {{ x: number, z: number }} b
   * @returns {boolean}
   */
  function planPointsMatch(a, b) {
    return planDistanceMm(a, b) <= GEOMETRY_MATCH_TOLERANCE_MM;
  }

  /**
   * @param {object} reference
   * @param {object} candidate
   * @param {number} protectorIndex one-based
   */
  function validateProtectorUniformity(reference, candidate, protectorIndex) {
    const planKeys = [
      'pointA', 'pointB', 'pointC', 'pointD', 'pointE', 'pointF',
      'stbdControl1', 'stbdControl2', 'portControl1', 'portControl2',
    ];
    planKeys.forEach((key) => {
      if (!planPointsMatch(reference[key], candidate[key])) {
        console.error(
          `[mast_hoops] protector ${protectorIndex} ${key} differs from protector 1 `
          + `— reach or plan shape must be identical (only elevation may differ)`
        );
      }
    });

    if (Math.abs(reference.crossBarLengthMm - candidate.crossBarLengthMm) > GEOMETRY_MATCH_TOLERANCE_MM) {
      console.error(
        `[mast_hoops] protector ${protectorIndex} cross bar length `
        + `${candidate.crossBarLengthMm.toFixed(1)} mm differs from protector 1 `
        + `${reference.crossBarLengthMm.toFixed(1)} mm`
      );
    }

    if (Math.abs(reference.barDiameterMm - candidate.barDiameterMm) > GEOMETRY_MATCH_TOLERANCE_MM) {
      console.error(
        `[mast_hoops] protector ${protectorIndex} bar diameter differs from protector 1 `
        + `— all protectors must share protectorBarDiameter`
      );
    }

    const yShift = candidate.baseYmm - reference.baseYmm;
    const pathSteps = RENDER_CONFIG.PROTECTOR_CURVE_SEGMENTS * reference.crossPath.curves.length;
    for (let s = 0; s <= pathSteps; s += 1) {
      const t = s / pathSteps;
      const refPt = reference.crossPath.getPointAt(t);
      const candPt = candidate.crossPath.getPointAt(t);
      const dx = Math.abs(toMm(candPt.x - refPt.x));
      const dz = Math.abs(toMm(candPt.z - refPt.z));
      const dy = toMm(candPt.y - refPt.y);
      if (
        dx > GEOMETRY_MATCH_TOLERANCE_MM
        || dz > GEOMETRY_MATCH_TOLERANCE_MM
        || Math.abs(dy - yShift) > GEOMETRY_MATCH_TOLERANCE_MM
      ) {
        console.error(
          `[mast_hoops] protector ${protectorIndex} 3D geometry differs from protector 1 `
          + `beyond Y translation (ΔX ${dx.toFixed(2)} mm, ΔZ ${dz.toFixed(2)} mm, `
          + `ΔY ${dy.toFixed(2)} mm, expected ΔY ${yShift.toFixed(2)} mm)`
        );
        break;
      }
    }
  }

  /**
   * @param {THREE.Group} grp
   * @param {THREE.Curve} curve
   * @param {number} tubeRadius scene
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @param {string} role
   * @returns {THREE.Mesh}
   */
  function addProtectorBar(grp, curve, tubeRadius, sources, role) {
    const path = new THREE.CurvePath();
    path.add(curve);
    const mesh = addSweptTube(grp, path, tubeRadius, sources);
    mesh.userData.protectorRole = role;
    return mesh;
  }

  /**
   * @param {THREE.Group} grp
   * @returns {number}
   */
  function countProtectorBars(grp) {
    let barCount = 0;
    grp.traverse((obj) => {
      if (obj.isMesh && obj.userData && obj.userData.partSection === 'round_bar') {
        barCount += 1;
      }
    });
    return barCount;
  }

  /**
   * @param {THREE.Group} grp
   * @param {object} geom
   * @param {number} tubeRadius scene
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @returns {THREE.Mesh[]}
   */
  function addProtectorMeshes(grp, geom, tubeRadius, sources) {
    const beforeCount = countProtectorBars(grp);
    const { pointA, pointB, portCurve, straightCurve, stbdCurve, baseYmm } = geom;
    const stay = GeomBuild.pipe(
      planToScene(pointA, baseYmm),
      planToScene(pointB, baseYmm),
      tubeRadius,
      sources
    );
    stay.userData.partSection = 'round_bar';
    stay.userData.protectorRole = 'centre_stay';
    grp.add(stay);
    const parts = [
      stay,
      addProtectorBar(grp, portCurve, tubeRadius, sources, 'port_curve'),
      addProtectorBar(grp, straightCurve, tubeRadius, sources, 'straight_cross'),
      addProtectorBar(grp, stbdCurve, tubeRadius, sources, 'starboard_curve'),
    ];

    const barCount = countProtectorBars(grp) - beforeCount;
    if (barCount !== BARS_PER_PROTECTOR) {
      console.error(
        `[mast_hoops] protector must have exactly ${BARS_PER_PROTECTOR} bars, got ${barCount}`
      );
    }
    return parts;
  }

  /**
   * @param {{ x: number, z: number }} planPt
   * @param {Array<{ x: number, z: number }>} weldPoints
   * @returns {boolean}
   */
  function isColumnWeldPoint(planPt, weldPoints) {
    return weldPoints.some((weld) => planDistanceMm(planPt, weld) <= WELD_POINT_TOLERANCE_MM);
  }

  /**
   * @param {object} plan
   */
  function logProtectorPlanPoints(plan) {
    const rows = [
      ['A', plan.pointA],
      ['B', plan.pointB],
      ['C', plan.pointC],
      ['D', plan.pointD],
      ['E', plan.pointE],
      ['F', plan.pointF],
    ];
    rows.forEach(([label, pt]) => {
      console.info(
        `[mast_hoops] protector point ${label}: `
        + `x=${pt.x.toFixed(1)} z=${pt.z.toFixed(1)} mm`
      );
    });
    console.info(
      `[mast_hoops] derived weld azimuth: ${plan.weldHalfAngleDeg.toFixed(2)}° each side of the bow `
      + `(chord ${dWeldSpacing.value} mm on column radius ${(dColDia.value * HALF).toFixed(1)} mm)`
    );
    console.info(
      `[mast_hoops] outer bar curve fit: achieved overall width ${plan.fittedWidthMm.toFixed(1)} mm `
      + `(measured ${dOverallWidth.value} mm), achieved bar length ${plan.fittedBarLengthMm.toFixed(1)} mm `
      + `(measured ${dOuterBarLength.value} mm), straight portion ${dCrossStraight.value} mm`
    );
  }

  /**
   * @param {object} geom
   */
  function validateOuterBarFit(geom) {
    const deltaLen = Math.abs(geom.crossBarLengthMm - dOuterBarLength.value);
    if (deltaLen > OUTER_BAR_LENGTH_TOLERANCE_MM) {
      console.error(
        `[mast_hoops] outer bar swept length ${geom.crossBarLengthMm.toFixed(1)} mm is `
        + `${deltaLen.toFixed(1)} mm from the measured ${dOuterBarLength.value} mm `
        + `(tolerance ${OUTER_BAR_LENGTH_TOLERANCE_MM} mm)`
      );
    }
  }

  /**
   * Build-time checks for one protector instance (console.error on failure).
   * @param {object} geom
   * @param {number} colRadiusMm
   * @returns {number} cross bar centreline length mm
   */
  function validateProtector(geom, colRadiusMm) {
    const {
      pointA, pointB, pointC, pointD, pointE, pointF,
      portControl1, portControl2, stbdControl1, stbdControl2,
      crossPath, crossBarLengthMm, baseYmm, barDiameterMm,
    } = geom;

    const weldPoints = [pointA, pointE, pointF];
    const curveSteps = RENDER_CONFIG.PROTECTOR_CURVE_SEGMENTS;
    const planVertices = [];

    for (let s = 0; s <= curveSteps; s += 1) {
      const t = s / curveSteps;
      planVertices.push({
        x: pointA.x + (pointB.x - pointA.x) * t,
        z: pointA.z + (pointB.z - pointA.z) * t,
        yMm: baseYmm,
      });
    }

    const pathSteps = curveSteps * crossPath.curves.length;
    for (let s = 0; s <= pathSteps; s += 1) {
      const scenePt = crossPath.getPointAt(s / pathSteps);
      planVertices.push({
        ...sceneToPlan(scenePt),
        yMm: toMm(scenePt.y),
      });
    }

    planVertices.forEach((pt) => {
      if (pt.z <= PLAN_FORWARD_MIN_Z_MM) {
        console.error(
          `[mast_hoops] protector vertex (${pt.x.toFixed(1)}, ${pt.z.toFixed(1)}) `
          + `is not forward of column centre (z > 0 required)`
        );
      }
    });

    planVertices.forEach((pt) => {
      const radial = Math.hypot(pt.x, pt.z);
      if (radial + COLUMN_INSIDE_TOLERANCE_MM < colRadiusMm && !isColumnWeldPoint(pt, weldPoints)) {
        console.error(
          `[mast_hoops] protector vertex (${pt.x.toFixed(1)}, ${pt.z.toFixed(1)}) `
          + `lies inside column radius ${colRadiusMm.toFixed(1)} mm `
          + `(only weld points A, E, F may touch the wall)`
        );
      }
    });

    const yMin = planVertices.reduce((min, pt) => Math.min(min, pt.yMm), Infinity);
    const yMax = planVertices.reduce((max, pt) => Math.max(max, pt.yMm), -Infinity);
    if (yMax - yMin > barDiameterMm + COLUMN_INSIDE_TOLERANCE_MM) {
      console.error(
        `[mast_hoops] protector vertices span ${(yMax - yMin).toFixed(1)} mm in Y `
        + `(max ${barDiameterMm.toFixed(1)} mm for bar diameter)`
      );
    }

    for (let s = 0; s <= curveSteps; s += 1) {
      const t = s / curveSteps;
      const portPt = sampleCubicPlan(pointD, portControl1, portControl2, pointF, t);
      const stbdPt = sampleCubicPlan(pointC, stbdControl1, stbdControl2, pointE, t);
      const mirroredStbd = { x: -stbdPt.x, z: stbdPt.z };
      const dx = Math.abs(portPt.x - mirroredStbd.x);
      const dz = Math.abs(portPt.z - mirroredStbd.z);
      if (dx > MIRROR_PLAN_TOLERANCE_MM || dz > MIRROR_PLAN_TOLERANCE_MM) {
        console.error(
          `[mast_hoops] port and starboard curved ends are not mirror images `
          + `(Δx ${dx.toFixed(2)} mm, Δz ${dz.toFixed(2)} mm at t=${t.toFixed(3)})`
        );
        break;
      }
    }

    validateOuterBarFit(geom);

    return crossBarLengthMm;
  }

  /**
   * @returns {THREE.Group|null}
   */
  function build() {
    if (
      dColDia.value === null || dHoopCount.value === null || dDirection.value === null
      || dGeometryUniform.value === null
      || Object.values(dimMap).some((d) => d.value === null)
    ) {
      return null;
    }

    if (dGeometryUniform.value !== true) {
      console.error(
        '[mast_hoops] protectorGeometryUniform must be true — all protectors share identical geometry'
      );
    }

    if (dDirection.value !== 'bow') {
      console.error(
        `[mast_hoops] protectorDirection is "${dDirection.value}" — only bow (+Z) centre stay is implemented`
      );
    }

    const stayAzimuth = directionAzimuth(dDirection.value);
    if (stayAzimuth === null) {
      console.error('[mast_hoops] protectorDirection must be bow, aft, port, or starboard');
      return null;
    }

    const chain = AttachmentElevations.getChain();
    if (!chain) {
      return null;
    }

    const elevations = [chain.protector1, chain.protector2, chain.protector3];
    if (elevations.length !== EXPECTED_PROTECTOR_COUNT) {
      console.error(`[mast_hoops] protector count is ${elevations.length}, expected ${EXPECTED_PROTECTOR_COUNT}`);
    }
    if (dHoopCount.value !== EXPECTED_PROTECTOR_COUNT) {
      console.error(`[mast_hoops] mastHoopCount is ${dHoopCount.value}, expected ${EXPECTED_PROTECTOR_COUNT}`);
    }

    const colRadius = dColDia.value * HALF;
    const tubeR = scene(dBarDia.value / 2);
    const sources = Object.values(dimMap).map((d) => d.source);
    sources.push(dDirection.source, dGeometryUniform.source);

    const plan = buildProtectorPlan(colRadius);
    logProtectorPlanPoints(plan);
    let derivedCrossLengthMm = null;
    let referenceInstance = null;

    const grp = new THREE.Group();
    grp.name = 'MAST_HOOPS';
    let builtCount = 0;

    elevations.forEach((yMm, idx) => {
      if (GeomBuild.skipAboveLimitMm(yMm)) return;
      const instance = buildProtectorAtElevation(plan, yMm);
      if (idx === 0) {
        referenceInstance = instance;
        derivedCrossLengthMm = validateProtector(instance, colRadius);
      } else {
        validateProtectorUniformity(referenceInstance, instance, idx + 1);
      }
      const parts = addProtectorMeshes(grp, instance, tubeR, sources);
      if (AttachmentElevations.isCombinedElevation(yMm)) {
        parts.forEach((part) => {
          part.userData.combinedAssemblyElevationMm = yMm;
          part.userData.combinedAssemblyMember = 'protector';
        });
      }
      builtCount += 1;
    });

    if (builtCount !== EXPECTED_PROTECTOR_COUNT) {
      console.error(`[mast_hoops] built ${builtCount} protectors, expected ${EXPECTED_PROTECTOR_COUNT}`);
    }

    if (derivedCrossLengthMm != null) {
      console.info(
        `[mast_hoops] outer bar swept centreline length: ${derivedCrossLengthMm.toFixed(1)} mm `
        + `(straight ${dCrossStraight.value} mm plus two swept curves to the derived weld points)`
      );
    }

    grp.userData.protectorReport = {
      weldHalfAngleDeg: plan.weldHalfAngleDeg,
      overallWidthMm: plan.fittedWidthMm,
      outerBarLengthMm: derivedCrossLengthMm,
      elevations,
    };

    return grp;
  }

  return { name: 'mast_hoops', build, meta };
})();
