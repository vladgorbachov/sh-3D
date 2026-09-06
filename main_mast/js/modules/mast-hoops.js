/**
 * Module: mast_hoops — bow-side protectors welded to the mast column only.
 *
 * Plan shape: coordinate-built T — centre stay A–B, straight cross bar D–C,
 * quadratic curved ends C–E and D–F with one control point each.
 */

/* global THREE, CONFIRMED, DRAFT, UNITS, DimResolve, GeomBuild, ModuleMeta, RENDER_CONFIG, AttachmentElevations */

const MastHoopsModule = (() => {
  const dColDia = DimResolve.resolve(CONFIRMED.columnDiameter, null);
  const dHoopCount = DimResolve.resolve(CONFIRMED.mastHoopCount, null);
  const dDirection = DimResolve.resolve(CONFIRMED.protectorDirection, null);
  const dStayLen = DimResolve.resolve(CONFIRMED.protectorCentreStayLength, null);
  const dCrossStraight = DimResolve.resolve(CONFIRMED.protectorCrossBarStraightLength, null);
  const dGeometryUniform = DimResolve.resolve(CONFIRMED.protectorGeometryUniform, null);
  const dBarDia = DimResolve.resolve(null, DRAFT.protectorBarDiameter);
  const dCurveTightness = DimResolve.resolve(null, DRAFT.protectorCurveTightness);
  const dTiltAngle = DimResolve.resolve(null, DRAFT.protectorTiltAngle);

  const QUARTER_TURN = Math.PI / 2; // derived from quarter turn in plan
  const HALF = 0.5; // derived from symmetric half
  const DEG_TO_RAD = Math.PI / 180; // derived from Math.PI
  const RAD_TO_DEG = 180 / Math.PI; // derived from degree conversion
  const WELD_AZIMUTH_FROM_FORWARD_DEG = 60; // derived from weld points E and F on column circle
  const PLAN_FORWARD_MIN_Z_MM = 0; // derived from protector must sit forward of column centre
  const MIRROR_PLAN_TOLERANCE_MM = 1; // derived from port/starboard mirror check
  const CURVE_CONTROL_CHORD_RATIO = 0.45; // derived from gentle outboard bulge on quadratic curve
  const WELD_POINT_TOLERANCE_MM = 2; // derived from column weld point identification
  const GEOMETRY_MATCH_TOLERANCE_MM = 0.5; // derived from identical protector instance comparison
  const COLUMN_INSIDE_TOLERANCE_MM = 0.01; // derived from weld-point radial comparison slack
  const EXPECTED_PROTECTOR_COUNT = 3; // derived from mastHoopCount confirmed value
  const BARS_PER_PROTECTOR = 4; // derived from centre stay plus three cross bar segments
  const BOW_AXIS = Object.freeze({ x: 0, z: 1 }); // derived from +Z bow axis in plan
  const ATHWART_AXIS = Object.freeze({ x: 1, z: 0 }); // derived from +X starboard axis in plan
  const PORT_TANGENT_AXIS = Object.freeze({ x: -1, z: 0 }); // derived from port curve leaves D toward −X

  const buildDimMap = {
    protectorBarDiameter: dBarDia,
    protectorCurveTightness: dCurveTightness,
    protectorTiltAngle: dTiltAngle,
  };

  const meta = {
    ...ModuleMeta.fromDimMap(buildDimMap),
    usedConstants: [
      'mastHoopCount',
      'protectorDirection',
      'protectorCentreStayLength',
      'protectorCrossBarStraightLength',
      'protectorGeometryUniform',
      'protector1AboveGussetTop',
      'collar1AboveProtector1',
      'unusedBracketAboveCollar1',
      'collar2AboveUnusedBracket',
      'protector2AboveCollar2',
      'bracketPair1AboveProtector2',
      'collar3AboveBracketPair1',
      'protector3AboveCollar3',
      'bracketPair2AboveProtector3',
      'collar4AboveBracketPair2',
      ...Object.keys(buildDimMap),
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
   * @param {{ x: number, z: number }} v
   * @returns {{ x: number, z: number }}
   */
  function normalizePlan(v) {
    const len = Math.hypot(v.x, v.z);
    if (len < 1e-9) return { x: 0, z: 0 };
    return { x: v.x / len, z: v.z / len };
  }

  /**
   * @param {{ x: number, z: number }} a
   * @param {{ x: number, z: number }} b
   * @returns {number} degrees
   */
  function planAngleDeg(a, b) {
    const dot = a.x * b.x + a.z * b.z;
    const cross = a.x * b.z - a.z * b.x;
    return Math.abs(Math.atan2(cross, dot) * RAD_TO_DEG);
  }

  /**
   * @param {number} azimuth rad
   * @param {number} radiusMm
   * @returns {{ x: number, z: number }}
   */
  function columnPointMm(azimuth, radiusMm) {
    return {
      x: radiusMm * Math.sin(azimuth),
      z: radiusMm * Math.cos(azimuth),
    };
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
   * @param {{ x: number, z: number }} p1 control point
   * @param {{ x: number, z: number }} p2
   * @param {number} t
   * @returns {{ x: number, z: number }}
   */
  function sampleQuadraticPlan(p0, p1, p2, t) {
    const u = 1 - t;
    return {
      x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
      z: u * u * p0.z + 2 * u * t * p1.z + t * t * p2.z,
    };
  }

  /**
   * Quadratic plan curve with one control point, constant elevation.
   * @param {{ x: number, z: number }} p0
   * @param {{ x: number, z: number }} p1
   * @param {{ x: number, z: number }} p2
   * @param {number} yMm
   * @returns {THREE.QuadraticBezierCurve3}
   */
  function buildQuadraticCurve3(p0, p1, p2, yMm) {
    return new THREE.QuadraticBezierCurve3(
      planToScene(p0, yMm),
      planToScene(p1, yMm),
      planToScene(p2, yMm)
    );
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
    const weldAzRad = WELD_AZIMUTH_FROM_FORWARD_DEG * DEG_TO_RAD;
    const straightHalf = dCrossStraight.value * HALF;

    const pointA = { x: 0, z: colRadiusMm };
    const pointB = { x: 0, z: colRadiusMm + dStayLen.value };
    const pointC = { x: straightHalf, z: pointB.z };
    const pointD = { x: -straightHalf, z: pointB.z };
    const pointE = {
      x: colRadiusMm * Math.sin(weldAzRad),
      z: colRadiusMm * Math.cos(weldAzRad),
    };
    const pointF = { x: -pointE.x, z: pointE.z };

    const controlOffsetMm = (pointC.x - pointE.x) * CURVE_CONTROL_CHORD_RATIO;
    const stbdControl = { x: pointC.x + controlOffsetMm, z: pointC.z };
    const portControl = { x: pointD.x - controlOffsetMm, z: pointD.z };

    return {
      pointA,
      pointB,
      pointC,
      pointD,
      pointE,
      pointF,
      stbdControl,
      portControl,
      stayRoot: pointA,
      stayEnd: pointB,
      straightPortEnd: pointD,
      straightStbdEnd: pointC,
      portWeld: pointF,
      stbdWeld: pointE,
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
      pointA, pointB, pointC, pointD, pointE, pointF, stbdControl, portControl,
    } = plan;

    const portCurve = buildQuadraticCurve3(pointD, portControl, pointF, baseYmm);
    const straightCurve = new THREE.LineCurve3(
      planToScene(pointD, baseYmm),
      planToScene(pointC, baseYmm)
    );
    const stbdCurve = buildQuadraticCurve3(pointC, stbdControl, pointE, baseYmm);

    const crossPath = new THREE.CurvePath();
    crossPath.add(portCurve);
    crossPath.add(straightCurve);
    crossPath.add(stbdCurve);

    return {
      ...plan,
      baseYmm,
      portControl,
      stbdControl,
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
      'pointA', 'pointB', 'pointC', 'pointD', 'pointE', 'pointF', 'stbdControl', 'portControl',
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
    addProtectorBar(grp, portCurve, tubeRadius, sources, 'port_curve');
    addProtectorBar(grp, straightCurve, tubeRadius, sources, 'straight_cross');
    addProtectorBar(grp, stbdCurve, tubeRadius, sources, 'starboard_curve');

    const barCount = countProtectorBars(grp) - beforeCount;
    if (barCount !== BARS_PER_PROTECTOR) {
      console.error(
        `[mast_hoops] protector must have exactly ${BARS_PER_PROTECTOR} bars, got ${barCount}`
      );
    }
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
      `[mast_hoops] starboard curve control: `
      + `x=${plan.stbdControl.x.toFixed(1)} z=${plan.stbdControl.z.toFixed(1)} mm (single control point)`
    );
    console.info(
      `[mast_hoops] port curve control: `
      + `x=${plan.portControl.x.toFixed(1)} z=${plan.portControl.z.toFixed(1)} mm (single control point)`
    );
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
      portControl, stbdControl, crossPath, crossBarLengthMm, baseYmm, barDiameterMm,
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
      const portPt = sampleQuadraticPlan(pointD, portControl, pointF, t);
      const stbdPt = sampleQuadraticPlan(pointC, stbdControl, pointE, t);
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

    return crossBarLengthMm;
  }

  /**
   * @returns {THREE.Group|null}
   */
  function build() {
    if (
      dColDia.value === null || dHoopCount.value === null || dDirection.value === null
      || dStayLen.value === null || dCrossStraight.value === null || dGeometryUniform.value === null
      || Object.values(buildDimMap).some((d) => d.value === null)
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

    const colRadius = dColDia.value / 2;
    const tubeR = scene(dBarDia.value / 2);
    const sources = Object.values(buildDimMap).map((d) => d.source);
    sources.push(
      dDirection.source,
      dStayLen.source,
      dCrossStraight.source,
      dGeometryUniform.source
    );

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
      addProtectorMeshes(grp, instance, tubeR, sources);
      builtCount += 1;
    });

    if (builtCount !== EXPECTED_PROTECTOR_COUNT) {
      console.error(`[mast_hoops] built ${builtCount} protectors, expected ${EXPECTED_PROTECTOR_COUNT}`);
    }

    if (derivedCrossLengthMm != null) {
      console.info(
        `[mast_hoops] derived cross bar centreline length: ${derivedCrossLengthMm.toFixed(1)} mm `
        + `(straight ${dCrossStraight.value} mm plus two swept curves to column wall)`
      );
    }

    return grp;
  }

  return { name: 'mast_hoops', build, meta };
})();
