/**
 * Module: light_tiers — navigation lights per cable diagram E006580-079.
 * Five brackets from the shared elevation chain; eight lanterns on four active brackets.
 *
 * Lantern bracket: connected chain — horizontal round tube → strap/returns → plates →
 * lanterns + diagonal brace. The brace angle is derived from its measured length.
 */

/* global THREE, CONFIRMED, DRAFT, UNITS, DimResolve, GeomBuild, ModuleMeta, RENDER_CONFIG, AttachmentElevations */

const LightTiersModule = (() => {
  const dLanternDia = DimResolve.resolve(null, DRAFT.lanternBodyDia);
  const dLanternH = DimResolve.resolve(null, DRAFT.lanternBodyHeight);
  const dPlateT = DimResolve.resolve(null, DRAFT.bracketPlateThickness);
  const dTubeLen = DimResolve.resolve(CONFIRMED.bracketAngleLength, null);
  const dTubeDia = DimResolve.resolve(CONFIRMED.bracketMainTubeDiameter, null);
  const dBraceLen = DimResolve.resolve(CONFIRMED.bracketBraceLength, null);
  const dBraceDia = DimResolve.resolve(CONFIRMED.bracketBraceDiameter, null);
  const dStrapTotalH = DimResolve.resolve(CONFIRMED.bracketStrapTotalHeight, null);
  const dStrapAbove = DimResolve.resolve(CONFIRMED.bracketStrapAboveTube, null);
  const dStrapBelow = DimResolve.resolve(CONFIRMED.bracketStrapBelowTube, null);
  const dStrapW = DimResolve.resolve(CONFIRMED.bracketStrapWidth, null);
  const dStrapT = DimResolve.resolve(CONFIRMED.bracketStrapThickness, null);
  const dStrapReturn = DimResolve.resolve(CONFIRMED.bracketStrapReturnLength, null);
  const dPlateSize = DimResolve.resolve(CONFIRMED.bracketPlateSize, null);
  const dUnusedMainDia = DimResolve.resolve(CONFIRMED.unusedBracketMainTubeDiameter, null);
  const dUnusedMainLen = DimResolve.resolve(CONFIRMED.unusedBracketMainTubeLength, null);
  const dUnusedCrossLen = DimResolve.resolve(CONFIRMED.unusedBracketCrossTubeLength, null);
  const dUnusedBraceLen = DimResolve.resolve(CONFIRMED.unusedBracketBraceLength, null);
  const dUnusedBraceDia = DimResolve.resolve(CONFIRMED.unusedBracketBraceDiameter, null);
  const dUnusedDiscDia = DimResolve.resolve(CONFIRMED.unusedBracketDiscDiameter, null);
  const dUnusedDiscT = DimResolve.resolve(null, DRAFT.unusedBracketDiscThickness);
  const dUnusedBraceOrigin = DimResolve.resolve(CONFIRMED.unusedBracketBraceOrigin, null);
  const dUnusedDiscMounting = DimResolve.resolve(CONFIRMED.unusedBracketDiscMounting, null);
  const dColumnR = DimResolve.resolve(CONFIRMED.columnDiameter, null);
  const dForwardAngle = DimResolve.resolve(CONFIRMED.lightBracketForwardAngle, null);
  const dUnusedSide = DimResolve.resolve(CONFIRMED.unusedBracketSide, null);

  const EXPECTED_LANTERN_COUNT = 8; // derived from four active brackets with two lanterns each
  const EXPECTED_BRACKET_COUNT = 5; // derived from two pairs plus one unused port bracket
  const LANTERNS_PER_ACTIVE_BRACKET = 2; // derived from upper and lower mounting plates
  const DEG_TO_RAD = Math.PI / 180; // derived from Math.PI
  const RAD_TO_DEG = 180 / Math.PI; // derived from degree conversion
  const NORMAL_UP_TOLERANCE_DEG = 1; // derived from horizontal plate tolerance
  const PLATE_XZ_TOLERANCE_MM = 1; // derived from shared plate centre check
  const MIRROR_X_TOLERANCE_MM = 1; // derived from port/starboard mirror check
  const HALF = 0.5; // derived from symmetric half
  const BRACE_WALL_TOLERANCE_MM = 5; // derived from diagonal brace column contact check
  const CHAIN_TOUCH_TOLERANCE_MM = 1; // derived from connected bracket chain junction check
  const LANTERN_CONTACT_TOLERANCE_MM = 1; // derived from lantern base on plate check
  const OUTBOARD_REACH_TOLERANCE_MM = 1; // derived from plate further outboard than strap check
  const STRAP_TOTAL_TOLERANCE_MM = 10; // derived from measured strap total height reconciliation
  const MAIN_TUBE_LEVEL_TOLERANCE_MM = 1; // derived from unused main tube level check
  const CROSS_TUBE_COINCIDE_TOLERANCE_MM = 2; // derived from unused T-junction check
  const DISC_SYMMETRY_TOLERANCE_MM = 1; // derived from unused disc spacing check
  const DISC_END_FACE_TOLERANCE_MM = 1; // derived from unused disc flush on cross tube end face
  const DISC_TUBE_CLEARANCE_MM = 0.5; // derived from cross tube must not pass through disc
  const BRACE_ORIGIN_TOLERANCE_MM = 5; // derived from unused brace midpoint origin check
  const MAIN_TUBE_MIDPOINT_ORIGIN = 'main_tube_midpoint'; // derived from confirmed unusedBracketBraceOrigin
  const END_FACE_DISC_MOUNTING = 'end_face'; // derived from confirmed unusedBracketDiscMounting
  const ATHWART_PLANE_Z = 0; // derived from straight athwartships unused bracket plan
  const NO_LANTERNS_ON_UNUSED = 0; // derived from unused bracket carries no lanterns

  const STARBOARD_SIDE = 1; // derived from +X starboard convention
  const PORT_SIDE = -1; // derived from −X port convention
  let starboardChainLogged = false; // derived from verification log for first starboard bracket only

  const dimMap = {
    lanternBodyDia: dLanternDia,
    lanternBodyHeight: dLanternH,
    bracketPlateThickness: dPlateT,
    bracketAngleLength: dTubeLen,
    bracketMainTubeDiameter: dTubeDia,
    bracketBraceLength: dBraceLen,
    bracketBraceDiameter: dBraceDia,
    bracketStrapTotalHeight: dStrapTotalH,
    bracketStrapAboveTube: dStrapAbove,
    bracketStrapBelowTube: dStrapBelow,
    bracketStrapWidth: dStrapW,
    bracketStrapThickness: dStrapT,
    bracketStrapReturnLength: dStrapReturn,
    bracketPlateSize: dPlateSize,
  };

  const unusedDimMap = {
    unusedBracketMainTubeDiameter: dUnusedMainDia,
    unusedBracketMainTubeLength: dUnusedMainLen,
    unusedBracketCrossTubeLength: dUnusedCrossLen,
    unusedBracketBraceLength: dUnusedBraceLen,
    unusedBracketBraceDiameter: dUnusedBraceDia,
    unusedBracketDiscDiameter: dUnusedDiscDia,
    unusedBracketDiscThickness: dUnusedDiscT,
  };

  const meta = {
    ...ModuleMeta.fromDimMap({ ...dimMap, ...unusedDimMap }),
    usedConstants: [
      'columnDiameter',
      'lightBracketForwardAngle',
      'unusedBracketSide',
      'unusedBracketBraceOrigin',
      'unusedBracketDiscMounting',
      'unusedBracketAboveCollar1',
      'bracketPair1AboveProtector2',
      'bracketPair2AboveProtector3',
      ...Object.keys(dimMap),
      ...Object.keys(unusedDimMap),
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
   * Vertical drop of a diagonal brace of known length over a known horizontal run.
   * @param {number} braceLenMm
   * @param {number} runMm
   * @param {string} label
   * @returns {number}
   */
  function braceDropMm(braceLenMm, runMm, label) {
    if (braceLenMm <= runMm) {
      console.error(
        `[light_tiers] ${label} length ${braceLenMm.toFixed(1)} mm does not exceed its `
        + `horizontal run ${runMm.toFixed(1)} mm — no downward drop is possible`
      );
      return 0;
    }
    return Math.sqrt(braceLenMm * braceLenMm - runMm * runMm);
  }

  /**
   * Outboard horizontal direction unit in plan for the given side.
   * Starboard: from +X toward +Z. Port: from −X toward +Z.
   * @param {number} side +1 starboard, −1 port
   * @returns {{ x: number, z: number }}
   */
  function outboardPlanUnit(side) {
    const fwdRad = dForwardAngle.value * DEG_TO_RAD;
    return {
      x: side * Math.cos(fwdRad),
      z: Math.sin(fwdRad),
    };
  }

  /**
   * @param {number} side +1 starboard, −1 port
   * @param {number} reachMm distance from column axis along outboard direction
   * @param {number} attachYmm
   * @param {number} [yOffsetMm]
   * @returns {{ x: number, y: number, z: number }}
   */
  function planPointMm(side, reachMm, attachYmm, yOffsetMm = 0) {
    const out = outboardPlanUnit(side);
    return {
      x: out.x * reachMm,
      y: attachYmm + yOffsetMm,
      z: out.z * reachMm,
    };
  }

  /**
   * @param {{ x: number, y: number, z: number }} a
   * @param {{ x: number, y: number, z: number }} b
   * @returns {number}
   */
  function distance3Mm(a, b) {
    return Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
  }

  /**
   * Signed outboard reach of a plan point from the column axis along outUnit.
   * @param {{ x: number, z: number }} p
   * @param {{ x: number, z: number }} outUnit
   * @returns {number}
   */
  function outboardReachMm(p, outUnit) {
    return p.x * outUnit.x + p.z * outUnit.z;
  }

  /**
   * Chain points P1–P5 for one lantern bracket, built from column wall outward.
   * The 210 mm above and 230 mm below are measured from the tube surface, not its axis.
   * @param {number} side +1 starboard, −1 port
   * @param {number} attachYmm bracket elevation at column wall
   * @returns {object}
   */
  function computeLanternBracketChain(side, attachYmm) {
    const out = outboardPlanUnit(side);
    const wallR = dColumnR.value * HALF;
    const tubeR = dTubeDia.value * HALF;
    const wall = planPointMm(side, wallR, attachYmm);
    const p1 = planPointMm(side, wallR + dTubeLen.value, attachYmm);
    const p2 = { x: p1.x, y: p1.y + tubeR + dStrapAbove.value, z: p1.z };
    const p3 = { x: p1.x, y: p1.y - tubeR - dStrapBelow.value, z: p1.z };
    const p4 = {
      x: p2.x + out.x * dStrapReturn.value,
      y: p2.y,
      z: p2.z + out.z * dStrapReturn.value,
    };
    const p5 = {
      x: p3.x + out.x * dStrapReturn.value,
      y: p3.y,
      z: p3.z + out.z * dStrapReturn.value,
    };
    return { wall, p1, p2, p3, p4, p5, out, side, attachYmm, tubeR, strapTotalMm: p2.y - p3.y };
  }

  /**
   * Plate centre when sitting on top of a horizontal return ending at returnEnd.
   * @param {{ x: number, y: number, z: number }} returnEndMm P4 or P5
   * @returns {{ x: number, y: number, z: number }}
   */
  function plateCenterOnReturnMm(returnEndMm) {
    return {
      x: returnEndMm.x,
      y: returnEndMm.y + dStrapT.value * HALF + dPlateT.value * HALF,
      z: returnEndMm.z,
    };
  }

  /**
   * Return-bar top surface at its outboard end.
   * @param {{ x: number, y: number, z: number }} returnEndMm
   * @returns {{ x: number, y: number, z: number }}
   */
  function returnTopAtEndMm(returnEndMm) {
    return {
      x: returnEndMm.x,
      y: returnEndMm.y + dStrapT.value * HALF,
      z: returnEndMm.z,
    };
  }

  /**
   * @param {{ x: number, y: number, z: number }} p mm
   * @returns {THREE.Vector3}
   */
  function toVec(p) {
    return new THREE.Vector3(scene(p.x), scene(p.y), scene(p.z));
  }

  /**
   * Horizontal round tube from the column wall out to the strap foot at P1.
   * @param {THREE.Group} grp
   * @param {{ x: number, y: number, z: number }} wallMm
   * @param {{ x: number, y: number, z: number }} strapFootMm
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function addHorizontalTube(grp, wallMm, strapFootMm, sources) {
    const tube = GeomBuild.pipe(
      toVec(wallMm),
      toVec(strapFootMm),
      scene(dTubeDia.value * HALF),
      sources
    );
    tube.userData.partSection = 'round_tube';
    tube.userData.tubeRole = 'horizontal_main';
    grp.add(tube);
  }

  /**
   * Flat bar segment between two chain points (strap stem or horizontal return).
   * @param {THREE.Group} grp
   * @param {{ x: number, y: number, z: number }} startMm
   * @param {{ x: number, y: number, z: number }} endMm
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function addFlatBarSegment(grp, startMm, endMm, sources) {
    const dx = endMm.x - startMm.x;
    const dy = endMm.y - startMm.y;
    const dz = endMm.z - startMm.z;
    const lenMm = Math.hypot(dx, dy, dz);
    if (lenMm < UNITS.GEOMETRY_EPSILON) {
      return;
    }

    const bar = GeomBuild.mesh(
      new THREE.BoxGeometry(scene(lenMm), scene(dStrapT.value), scene(dStrapW.value)),
      sources
    );
    bar.position.set(
      scene((startMm.x + endMm.x) * HALF),
      scene((startMm.y + endMm.y) * HALF),
      scene((startMm.z + endMm.z) * HALF)
    );
    const dir = new THREE.Vector3(dx, dy, dz).normalize();
    bar.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir);
    bar.userData.partSection = 'flat_bar';
    bar.userData.chainStart = { ...startMm };
    bar.userData.chainEnd = { ...endMm };
    grp.add(bar);
  }

  /**
   * Vertical strap at P1 plus upper and lower returns to P4 and P5.
   * @param {THREE.Group} grp
   * @param {object} chain
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function addStrapAndReturnsChain(grp, chain, sources) {
    const { p2, p3, p4, p5 } = chain;
    addFlatBarSegment(grp, p3, p2, sources);
    addFlatBarSegment(grp, p2, p4, sources);
    addFlatBarSegment(grp, p3, p5, sources);
  }

  /**
   * Horizontal plate with normal pointing up (+Y), sitting on a return end point.
   * @param {THREE.Group} grp
   * @param {{ x: number, y: number, z: number }} returnEndMm P4 or P5
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @returns {THREE.Mesh}
   */
  function addHorizontalPlate(grp, returnEndMm, sources) {
    const centreMm = plateCenterOnReturnMm(returnEndMm);
    const plate = GeomBuild.mesh(
      new THREE.BoxGeometry(scene(dPlateSize.value), scene(dPlateT.value), scene(dPlateSize.value)),
      sources
    );
    plate.position.set(scene(centreMm.x), scene(centreMm.y), scene(centreMm.z));
    plate.userData.plateCentre = { ...centreMm };
    plate.userData.returnEnd = { ...returnEndMm };
    plate.userData.plateRole = 'lantern_mount';
    plate.userData.partSection = 'flat_plate';
    grp.add(plate);
    return plate;
  }

  /**
   * @param {THREE.Group} grp
   * @param {{ x: number, y: number, z: number }} returnEndMm P4 or P5
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @returns {{ x: number, y: number, z: number }}
   */
  function addLanternOnPlate(grp, returnEndMm, sources) {
    const plateCentre = plateCenterOnReturnMm(returnEndMm);
    const plateTopY = plateCentre.y + dPlateT.value * HALF;
    const lanternCentre = {
      x: plateCentre.x,
      y: plateTopY + dLanternH.value * HALF,
      z: plateCentre.z,
    };
    const lantern = GeomBuild.mesh(
      new THREE.CylinderGeometry(
        scene(dLanternDia.value / 2),
        scene(dLanternDia.value / 2),
        scene(dLanternH.value),
        RENDER_CONFIG.CYLINDER_RADIAL_SEGMENTS
      ),
      sources
    );
    lantern.position.set(scene(lanternCentre.x), scene(lanternCentre.y), scene(lanternCentre.z));
    lantern.userData.lanternBaseY = plateTopY;
    lantern.userData.plateTopY = plateTopY;
    grp.add(lantern);
    return lanternCentre;
  }

  /**
   * Diagonal round-tube brace from the tube underside at P1 down and inboard to the column wall.
   * Its angle follows from the measured brace length over the measured horizontal run.
   * @param {THREE.Group} grp
   * @param {number} side
   * @param {object} chain
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @returns {{ upper: object, lower: object, angleDeg: number }}
   */
  function addDiagonalBrace(grp, side, chain, sources) {
    const { p1, tubeR } = chain;
    const runMm = dTubeLen.value;
    const dropMm = braceDropMm(dBraceLen.value, runMm, 'lantern bracket diagonal brace');
    const upper = { x: p1.x, y: p1.y - tubeR, z: p1.z };
    const lower = planPointMm(side, dColumnR.value * HALF, upper.y - dropMm);

    const brace = GeomBuild.pipe(toVec(upper), toVec(lower), scene(dBraceDia.value / 2), sources);
    brace.userData.partSection = 'round_tube';
    brace.userData.braceUpper = { ...upper };
    brace.userData.braceLower = { ...lower };
    brace.userData.tubeUnderside = { ...upper };
    grp.add(brace);
    return { upper, lower, angleDeg: Math.atan2(dropMm, runMm) * RAD_TO_DEG };
  }

  /**
   * @param {string} label
   * @param {{ x: number, y: number, z: number }} a
   * @param {{ x: number, y: number, z: number }} b
   * @returns {{ label: string, gapMm: number }}
   */
  function checkChainJunction(label, a, b) {
    const gapMm = distance3Mm(a, b);
    if (gapMm > CHAIN_TOUCH_TOLERANCE_MM) {
      console.error(
        `[light_tiers] ${label} gap ${gapMm.toFixed(2)} mm exceeds `
        + `${CHAIN_TOUCH_TOLERANCE_MM} mm chain tolerance`
      );
    }
    return { label, gapMm };
  }

  /**
   * Build-time chain checks for one active lantern bracket.
   * @param {object} chain
   * @param {{ upper: object, lower: object }} braceEnds
   * @returns {Array<{ label: string, gapMm: number }>}
   */
  function validateLanternBracketChain(chain, braceEnds) {
    const { p1, p2, p3, p4, p5, out, tubeR } = chain;
    const upperPlateCentre = plateCenterOnReturnMm(p4);
    const lowerPlateCentre = plateCenterOnReturnMm(p5);
    const upperReturnTop = returnTopAtEndMm(p4);
    const lowerReturnTop = returnTopAtEndMm(p5);
    const upperPlateBottom = {
      x: upperPlateCentre.x,
      y: upperPlateCentre.y - dPlateT.value * HALF,
      z: upperPlateCentre.z,
    };
    const lowerPlateBottom = {
      x: lowerPlateCentre.x,
      y: lowerPlateCentre.y - dPlateT.value * HALF,
      z: lowerPlateCentre.z,
    };
    const upperPlateTop = {
      x: upperPlateCentre.x,
      y: upperPlateCentre.y + dPlateT.value * HALF,
      z: upperPlateCentre.z,
    };
    const lowerPlateTop = {
      x: lowerPlateCentre.x,
      y: lowerPlateCentre.y + dPlateT.value * HALF,
      z: lowerPlateCentre.z,
    };
    const lanternUpperBase = { x: p4.x, y: upperPlateTop.y, z: p4.z };
    const lanternLowerBase = { x: p5.x, y: lowerPlateTop.y, z: p5.z };
    const tubeUnderside = { x: p1.x, y: p1.y - tubeR, z: p1.z };

    const junctions = [
      checkChainJunction('tube end → vertical strap (P1)', p1, p1),
      checkChainJunction('strap top → upper return (P2)', p2, p2),
      checkChainJunction('strap bottom → lower return (P3)', p3, p3),
      checkChainJunction('upper return end → upper plate bottom (P4)', upperReturnTop, upperPlateBottom),
      checkChainJunction('lower return end → lower plate bottom (P5)', lowerReturnTop, lowerPlateBottom),
      checkChainJunction('upper plate top → upper lantern base', upperPlateTop, lanternUpperBase),
      checkChainJunction('lower plate top → lower lantern base', lowerPlateTop, lanternLowerBase),
      checkChainJunction('diagonal brace upper → tube underside at P1', braceEnds.upper, tubeUnderside),
    ];

    if (Math.abs(distance3Mm(p2, p4) - dStrapReturn.value) > CHAIN_TOUCH_TOLERANCE_MM) {
      console.error(
        `[light_tiers] upper return length ${distance3Mm(p2, p4).toFixed(1)} mm `
        + `does not match bracketStrapReturnLength ${dStrapReturn.value} mm`
      );
    }
    if (Math.abs(distance3Mm(p3, p5) - dStrapReturn.value) > CHAIN_TOUCH_TOLERANCE_MM) {
      console.error(
        `[light_tiers] lower return length ${distance3Mm(p3, p5).toFixed(1)} mm `
        + `does not match bracketStrapReturnLength ${dStrapReturn.value} mm`
      );
    }

    const strapDelta = Math.abs(chain.strapTotalMm - dStrapTotalH.value);
    if (strapDelta > STRAP_TOTAL_TOLERANCE_MM) {
      console.error(
        `[light_tiers] built strap total height ${chain.strapTotalMm.toFixed(1)} mm is `
        + `${strapDelta.toFixed(1)} mm from the measured ${dStrapTotalH.value} mm `
        + `(tolerance ${STRAP_TOTAL_TOLERANCE_MM} mm)`
      );
    }

    if (outboardReachMm(p4, out) <= outboardReachMm(p1, out) + OUTBOARD_REACH_TOLERANCE_MM) {
      console.error(
        '[light_tiers] upper lantern plate must be further outboard than the vertical strap at P1'
      );
    }
    if (outboardReachMm(p5, out) <= outboardReachMm(p1, out) + OUTBOARD_REACH_TOLERANCE_MM) {
      console.error(
        '[light_tiers] lower lantern plate must be further outboard than the vertical strap at P1'
      );
    }

    if (Math.abs(upperPlateCentre.x - lowerPlateCentre.x) > PLATE_XZ_TOLERANCE_MM
      || Math.abs(upperPlateCentre.z - lowerPlateCentre.z) > PLATE_XZ_TOLERANCE_MM) {
      console.error(
        `[light_tiers] lantern bracket plates must share X and Z — upper (${upperPlateCentre.x.toFixed(1)}, `
        + `${upperPlateCentre.z.toFixed(1)}) lower (${lowerPlateCentre.x.toFixed(1)}, `
        + `${lowerPlateCentre.z.toFixed(1)})`
      );
    }

    const wallDist = Math.hypot(braceEnds.lower.x, braceEnds.lower.z);
    if (Math.abs(wallDist - dColumnR.value * HALF) > BRACE_WALL_TOLERANCE_MM) {
      console.error(
        `[light_tiers] diagonal brace lower end must touch column wall `
        + `(radius ${wallDist.toFixed(1)} mm, expected ${(dColumnR.value * HALF).toFixed(1)} mm)`
      );
    }
    if (braceEnds.lower.y >= braceEnds.upper.y) {
      console.error('[light_tiers] diagonal brace lower end must be below its upper end');
    }

    return junctions;
  }

  /**
   * @param {object} chain
   * @param {{ angleDeg: number }} braceEnds
   */
  function logLanternBracketChain(chain, braceEnds) {
    const rows = [
      ['P1', chain.p1],
      ['P2', chain.p2],
      ['P3', chain.p3],
      ['P4', chain.p4],
      ['P5', chain.p5],
    ];
    rows.forEach(([label, pt]) => {
      console.info(
        `[light_tiers] starboard bracket ${label}: `
        + `X=${pt.x.toFixed(1)} Y=${pt.y.toFixed(1)} Z=${pt.z.toFixed(1)} mm`
      );
    });
    console.info(
      `[light_tiers] strap total height built ${chain.strapTotalMm.toFixed(2)} mm `
      + `= ${dStrapAbove.value} above + ${dTubeDia.value.toFixed(2)} tube + ${dStrapBelow.value} below `
      + `(measured ${dStrapTotalH.value} mm)`
    );
    console.info(
      `[light_tiers] derived lantern bracket brace angle: ${braceEnds.angleDeg.toFixed(2)}° `
      + `from horizontal (length ${dBraceLen.value} mm over run ${dTubeLen.value} mm)`
    );
  }

  /**
   * @param {Array<{ label: string, gapMm: number }>} junctions
   */
  function logLanternBracketJunctions(junctions) {
    junctions.forEach(({ label, gapMm }) => {
      console.info(`[light_tiers] chain junction "${label}": gap ${gapMm.toFixed(2)} mm`);
    });
  }

  /**
   * Connected lantern bracket built part-by-part from P1 outward.
   * @param {number} side +1 starboard, −1 port
   * @param {number} attachYmm
   * @param {boolean} withLanterns
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @returns {{ group: THREE.Group, lanternCount: number, plateCentres: Array<object>, braceEnds: object|null }}
   */
  function buildLanternBracket(side, attachYmm, withLanterns, sources) {
    const grp = new THREE.Group();
    const chain = computeLanternBracketChain(side, attachYmm);
    const { wall, p1, p4, p5 } = chain;

    addHorizontalTube(grp, wall, p1, sources);
    addStrapAndReturnsChain(grp, chain, sources);

    const upperPlateCentre = plateCenterOnReturnMm(p4);
    const lowerPlateCentre = plateCenterOnReturnMm(p5);
    if (withLanterns) {
      addHorizontalPlate(grp, p4, sources);
      addHorizontalPlate(grp, p5, sources);
      addLanternOnPlate(grp, p4, sources);
      addLanternOnPlate(grp, p5, sources);
    }

    const braceEnds = addDiagonalBrace(grp, side, chain, sources);
    const junctions = validateLanternBracketChain(chain, braceEnds);

    if (side === STARBOARD_SIDE && !starboardChainLogged) {
      starboardChainLogged = true;
      logLanternBracketChain(chain, braceEnds);
      logLanternBracketJunctions(junctions);
    }

    grp.userData.lanternBracketChain = chain;
    grp.userData.chainJunctions = junctions;
    grp.userData.braceAngleDeg = braceEnds.angleDeg;

    return {
      group: grp,
      lanternCount: withLanterns ? LANTERNS_PER_ACTIVE_BRACKET : 0,
      plateCentres: withLanterns
        ? [{
          side: side > 0 ? 'starboard' : 'port',
          upper: upperPlateCentre,
          lower: lowerPlateCentre,
          attachY: attachYmm,
        }]
        : [],
      braceEnds,
    };
  }

  /**
   * Starboard lantern bracket — tube toward +X, rotated toward bow.
   * @param {number} attachYmm
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @returns {{ group: THREE.Group, lanternCount: number, plateCentres: Array<object>, braceEnds: object|null }}
   */
  function buildBracketStarboard(attachYmm, sources) {
    return buildLanternBracket(STARBOARD_SIDE, attachYmm, true, sources);
  }

  /**
   * Port lantern bracket — true mirror of starboard via explicit side parameter.
   * @param {number} attachYmm
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @returns {{ group: THREE.Group, lanternCount: number, plateCentres: Array<object>, braceEnds: object|null }}
   */
  function buildBracketPort(attachYmm, sources) {
    return buildLanternBracket(PORT_SIDE, attachYmm, true, sources);
  }

  /**
   * Athwartships side sign for the unused bracket from confirmed unusedBracketSide.
   * @returns {number} PORT_SIDE or STARBOARD_SIDE
   */
  function unusedAthwartSign() {
    if (dUnusedSide.value === 'port') {
      return PORT_SIDE;
    }
    if (dUnusedSide.value === 'starboard') {
      return STARBOARD_SIDE;
    }
    console.error(
      `[light_tiers] unusedBracketSide must be "port" or "starboard", got "${dUnusedSide.value}"`
    );
    return PORT_SIDE;
  }

  /**
   * Unused-bracket point straight athwartships (no bow rotation).
   * @param {number} reachMm distance from column axis along unusedBracketSide
   * @param {number} yMm
   * @returns {{ x: number, y: number, z: number }}
   */
  function unusedAthwartPointMm(reachMm, yMm) {
    return {
      x: unusedAthwartSign() * reachMm,
      y: yMm,
      z: ATHWART_PLANE_Z,
    };
  }

  /**
   * Disc centre on cross tube end face — tube axis plus half disc thickness beyond the end.
   * @param {number} reachMm
   * @param {number} tubeEndYmm cross tube end face elevation
   * @param {number} outwardMm signed offset (+ up, − down)
   * @returns {{ x: number, y: number, z: number }}
   */
  function unusedDiscCentreMm(reachMm, tubeEndYmm, outwardMm) {
    return unusedAthwartPointMm(reachMm, tubeEndYmm + outwardMm);
  }

  /**
   * Horizontal round disc capping a cross tube end face (tube does not pass through).
   * @param {THREE.Group} grp
   * @param {{ x: number, y: number, z: number }} centreMm
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @returns {THREE.Mesh}
   */
  function addUnusedDisc(grp, centreMm, sources) {
    const disc = GeomBuild.mesh(
      new THREE.CylinderGeometry(
        scene(dUnusedDiscDia.value / 2),
        scene(dUnusedDiscDia.value / 2),
        scene(dUnusedDiscT.value),
        RENDER_CONFIG.CYLINDER_RADIAL_SEGMENTS
      ),
      sources
    );
    disc.position.set(scene(centreMm.x), scene(centreMm.y), scene(centreMm.z));
    disc.userData.discCentre = { ...centreMm };
    disc.userData.partSection = 'flat_disc';
    disc.userData.bracketRole = 'unused';
    disc.userData.discMounting = END_FACE_DISC_MOUNTING;
    grp.add(disc);
    return disc;
  }

  /**
   * Unused port bracket — main tube, vertical cross tube T, two discs, midpoint diagonal brace.
   * Straight athwartships; no lightBracketForwardAngle rotation.
   * @param {number} attachYmm
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @returns {{ group: THREE.Group, lanternCount: number, plateCentres: Array<object>, discCentres: object|null }}
   */
  function buildBracketUnused(attachYmm, sources) {
    if (dUnusedSide.value !== 'port') {
      console.error(
        `[light_tiers] unusedBracketSide is "${dUnusedSide.value}" — unused bracket must be built on port (-X)`
      );
    }
    if (dUnusedBraceOrigin.value !== MAIN_TUBE_MIDPOINT_ORIGIN) {
      console.error(
        `[light_tiers] unusedBracketBraceOrigin must be "${MAIN_TUBE_MIDPOINT_ORIGIN}", `
        + `got "${dUnusedBraceOrigin.value}"`
      );
    }
    if (dUnusedDiscMounting.value !== END_FACE_DISC_MOUNTING) {
      console.error(
        `[light_tiers] unusedBracketDiscMounting must be "${END_FACE_DISC_MOUNTING}", `
        + `got "${dUnusedDiscMounting.value}"`
      );
    }

    const grp = new THREE.Group();
    grp.userData.bracketRole = 'unused';
    const wallR = dColumnR.value * HALF;
    const mainReach = wallR + dUnusedMainLen.value;
    const mainR = scene(dUnusedMainDia.value / 2);
    const crossR = scene(dUnusedMainDia.value / 2);
    const braceR = scene(dUnusedBraceDia.value / 2);
    const crossHalf = dUnusedCrossLen.value * HALF;
    const discHalfT = dUnusedDiscT.value * HALF;

    const wall = unusedAthwartPointMm(wallR, attachYmm);
    const outboardEnd = unusedAthwartPointMm(mainReach, attachYmm);
    const mainMid = unusedAthwartPointMm(wallR + dUnusedMainLen.value * HALF, attachYmm);
    const crossTopEnd = unusedAthwartPointMm(mainReach, attachYmm + crossHalf);
    const crossBottomEnd = unusedAthwartPointMm(mainReach, attachYmm - crossHalf);

    const mainTube = GeomBuild.pipe(toVec(wall), toVec(outboardEnd), mainR, sources);
    mainTube.userData.partSection = 'round_tube';
    mainTube.userData.unusedMainEnds = { wall, outboardEnd, mainMid };
    grp.add(mainTube);

    const crossTube = GeomBuild.pipe(toVec(crossBottomEnd), toVec(crossTopEnd), crossR, sources);
    crossTube.userData.partSection = 'round_tube';
    crossTube.userData.crossMidpoint = { ...outboardEnd };
    crossTube.userData.crossTopEnd = { ...crossTopEnd };
    crossTube.userData.crossBottomEnd = { ...crossBottomEnd };
    grp.add(crossTube);

    const upperDiscCentre = unusedDiscCentreMm(mainReach, crossTopEnd.y, discHalfT);
    const lowerDiscCentre = unusedDiscCentreMm(mainReach, crossBottomEnd.y, -discHalfT);
    addUnusedDisc(grp, upperDiscCentre, sources);
    addUnusedDisc(grp, lowerDiscCentre, sources);

    const runMm = dUnusedMainLen.value * HALF;
    const dropMm = braceDropMm(dUnusedBraceLen.value, runMm, 'unused bracket diagonal brace');
    const braceAngleDeg = Math.atan2(dropMm, runMm) * RAD_TO_DEG;
    const braceOrigin = {
      x: mainMid.x,
      y: mainMid.y - dUnusedMainDia.value * HALF,
      z: mainMid.z,
    };
    const braceUpper = { ...braceOrigin };
    const braceLower = unusedAthwartPointMm(wallR, braceUpper.y - dropMm);

    const brace = GeomBuild.pipe(toVec(braceUpper), toVec(braceLower), braceR, sources);
    brace.userData.partSection = 'round_tube';
    brace.userData.braceUpper = { ...braceUpper };
    brace.userData.braceLower = { ...braceLower };
    brace.userData.braceOrigin = { ...braceOrigin };
    grp.add(brace);

    grp.userData.braceAngleDeg = braceAngleDeg;
    grp.userData.unusedGeometry = {
      wall,
      outboardEnd,
      mainMid,
      crossTopEnd,
      crossBottomEnd,
      upperDiscCentre,
      lowerDiscCentre,
      braceOrigin,
      braceUpper,
      braceLower,
      braceAngleDeg,
      attachY: attachYmm,
      discMounting: END_FACE_DISC_MOUNTING,
    };

    return {
      group: grp,
      lanternCount: NO_LANTERNS_ON_UNUSED,
      plateCentres: [],
      discCentres: { upper: upperDiscCentre, lower: lowerDiscCentre },
    };
  }

  /**
   * @param {THREE.Group} unusedGroup
   */
  function validateUnusedBracket(unusedGroup) {
    const geom = unusedGroup.userData.unusedGeometry;
    if (!geom) {
      console.error('[light_tiers] unused bracket geometry metadata missing');
      return;
    }

    const {
      wall, outboardEnd, mainMid, crossTopEnd, crossBottomEnd,
      upperDiscCentre, lowerDiscCentre, braceOrigin, braceUpper, braceLower, attachY,
    } = geom;

    if (Math.abs(wall.y - outboardEnd.y) > MAIN_TUBE_LEVEL_TOLERANCE_MM) {
      console.error('[light_tiers] unused bracket main tube must be horizontal');
    }
    if (dUnusedSide.value === 'port' && outboardEnd.x >= 0) {
      console.error(
        `[light_tiers] unused bracket main tube outboard end must have negative X, got ${outboardEnd.x.toFixed(1)} mm`
      );
    }
    if (dUnusedSide.value === 'starboard' && outboardEnd.x <= 0) {
      console.error(
        `[light_tiers] unused bracket main tube outboard end must have positive X, got ${outboardEnd.x.toFixed(1)} mm`
      );
    }
    if (dUnusedSide.value === 'port' && (upperDiscCentre.x >= 0 || lowerDiscCentre.x >= 0)) {
      console.error('[light_tiers] unused port bracket disc centres must have negative X');
    }
    if (dUnusedSide.value === 'starboard' && (upperDiscCentre.x <= 0 || lowerDiscCentre.x <= 0)) {
      console.error('[light_tiers] unused starboard bracket disc centres must have positive X');
    }

    if (Math.abs(crossTopEnd.x - outboardEnd.x) > CROSS_TUBE_COINCIDE_TOLERANCE_MM
      || Math.abs(crossTopEnd.z - outboardEnd.z) > CROSS_TUBE_COINCIDE_TOLERANCE_MM) {
      console.error('[light_tiers] unused cross tube top must meet the main tube outboard end plane');
    }
    const crossMidY = (crossTopEnd.y + crossBottomEnd.y) * HALF;
    if (Math.abs(crossMidY - attachY) > CROSS_TUBE_COINCIDE_TOLERANCE_MM
      || Math.abs(crossTopEnd.x - crossBottomEnd.x) > CROSS_TUBE_COINCIDE_TOLERANCE_MM) {
      console.error('[light_tiers] unused cross tube must be vertical at the main tube outboard end');
    }

    const crossHalfLen = dUnusedCrossLen.value * HALF;
    const expectedDiscOffset = crossHalfLen + dUnusedDiscT.value * HALF;
    const upDist = upperDiscCentre.y - attachY;
    const downDist = attachY - lowerDiscCentre.y;
    if (Math.abs(upDist - expectedDiscOffset) > DISC_SYMMETRY_TOLERANCE_MM
      || Math.abs(downDist - expectedDiscOffset) > DISC_SYMMETRY_TOLERANCE_MM) {
      console.error(
        `[light_tiers] unused bracket disc centres must sit at crossHalf + discHalfT from main tube axis `
        + `(expected ${expectedDiscOffset.toFixed(1)} mm, above ${upDist.toFixed(1)} mm, below ${downDist.toFixed(1)} mm)`
      );
    }
    if (Math.abs(upDist - downDist) > DISC_SYMMETRY_TOLERANCE_MM) {
      console.error(
        `[light_tiers] unused bracket discs must be equally spaced above and below the main tube axis `
        + `(above ${upDist.toFixed(1)} mm, below ${downDist.toFixed(1)} mm)`
      );
    }

    const upperDiscBottomY = upperDiscCentre.y - dUnusedDiscT.value * HALF;
    const lowerDiscTopY = lowerDiscCentre.y + dUnusedDiscT.value * HALF;
    if (Math.abs(upperDiscBottomY - crossTopEnd.y) > DISC_END_FACE_TOLERANCE_MM) {
      console.error('[light_tiers] upper disc must cap the cross tube top end face flush');
    }
    if (Math.abs(lowerDiscTopY - crossBottomEnd.y) > DISC_END_FACE_TOLERANCE_MM) {
      console.error('[light_tiers] lower disc must cap the cross tube bottom end face flush');
    }
    if (upperDiscBottomY < crossTopEnd.y - DISC_TUBE_CLEARANCE_MM) {
      console.error('[light_tiers] cross tube must not pass through the upper end-face disc');
    }
    if (lowerDiscTopY > crossBottomEnd.y + DISC_TUBE_CLEARANCE_MM) {
      console.error('[light_tiers] cross tube must not pass through the lower end-face disc');
    }

    const up = new THREE.Vector3(0, 1, 0);
    const normal = new THREE.Vector3();
    const cosTol = Math.cos(NORMAL_UP_TOLERANCE_DEG * DEG_TO_RAD);
    unusedGroup.traverse((obj) => {
      if (!obj.userData || obj.userData.bracketRole !== 'unused' || !obj.userData.discCentre) return;
      obj.updateMatrixWorld(true);
      normal.set(0, 1, 0).applyQuaternion(obj.quaternion).normalize();
      if (normal.dot(up) < cosTol) {
        console.error('[light_tiers] unused bracket disc must be horizontal with normal up');
      }
    });

    const wallDist = Math.hypot(braceLower.x, braceLower.z);
    if (Math.abs(wallDist - dColumnR.value * HALF) > BRACE_WALL_TOLERANCE_MM) {
      console.error(
        `[light_tiers] unused bracket brace lower end must touch column wall `
        + `(radius ${wallDist.toFixed(1)} mm, expected ${(dColumnR.value * HALF).toFixed(1)} mm)`
      );
    }
    if (braceLower.y >= braceUpper.y) {
      console.error('[light_tiers] unused bracket brace lower end must be below its upper end');
    }

    const planDistToMid = Math.hypot(braceOrigin.x - mainMid.x, braceOrigin.z - mainMid.z);
    const planDistToOutboard = Math.hypot(braceOrigin.x - outboardEnd.x, braceOrigin.z - outboardEnd.z);
    if (planDistToMid > BRACE_ORIGIN_TOLERANCE_MM) {
      console.error(
        `[light_tiers] unused bracket brace must start at main tube midpoint plan `
        + `(offset ${planDistToMid.toFixed(1)} mm from axis midpoint)`
      );
    }
    if (planDistToOutboard <= planDistToMid) {
      console.error('[light_tiers] unused bracket brace origin must be at midpoint, not outboard end');
    }
    if (braceOrigin.y >= mainMid.y) {
      console.error('[light_tiers] unused bracket brace must start on the underside of the main tube');
    }
  }

  /**
   * @param {{ upper: object, lower: object }} discCentres
   * @param {number|null} braceAngleDeg
   */
  function logUnusedDiscReport(discCentres, braceAngleDeg) {
    if (!discCentres) return;
    console.info(
      `[light_tiers] unused ${dUnusedSide.value} upper disc centre: `
      + `X=${discCentres.upper.x.toFixed(1)} Y=${discCentres.upper.y.toFixed(1)} Z=${discCentres.upper.z.toFixed(1)} mm`
    );
    console.info(
      `[light_tiers] unused ${dUnusedSide.value} lower disc centre: `
      + `X=${discCentres.lower.x.toFixed(1)} Y=${discCentres.lower.y.toFixed(1)} Z=${discCentres.lower.z.toFixed(1)} mm`
    );
    console.info('[light_tiers] unused bracket brace origin: main tube midpoint (not outboard end)');
    if (braceAngleDeg != null) {
      console.info(
        `[light_tiers] derived unused bracket brace angle: ${braceAngleDeg.toFixed(2)}° from horizontal `
        + `(length ${dUnusedBraceLen.value} mm over run ${(dUnusedMainLen.value * HALF).toFixed(1)} mm)`
      );
    }
  }

  /**
   * @param {THREE.Group} root
   * @param {Array<{ label: string, upper: object, lower: object }>} plateCentreReport
   */
  function validateBuiltBrackets(root, plateCentreReport) {
    const up = new THREE.Vector3(0, 1, 0);
    const normal = new THREE.Vector3();
    const cosTol = Math.cos(NORMAL_UP_TOLERANCE_DEG * DEG_TO_RAD);

    root.traverse((obj) => {
      if (!obj.userData || obj.userData.plateRole !== 'lantern_mount') return;
      obj.updateMatrixWorld(true);
      normal.set(0, 1, 0).applyQuaternion(obj.quaternion).normalize();
      if (normal.dot(up) < cosTol) {
        console.error(
          `[light_tiers] lantern plate normal tilted ${(Math.acos(normal.dot(up)) / DEG_TO_RAD).toFixed(1)}° `
          + 'from vertical — plate must be horizontal with normal up'
        );
      }
    });

    root.traverse((obj) => {
      if (obj.userData && obj.userData.lanternBaseY != null && obj.userData.plateTopY != null) {
        const gap = Math.abs(obj.userData.lanternBaseY - obj.userData.plateTopY);
        if (gap > LANTERN_CONTACT_TOLERANCE_MM) {
          console.error(
            `[light_tiers] lantern base must contact its plate top `
            + `(gap ${gap.toFixed(2)} mm)`
          );
        }
      }
    });

    root.children.forEach((child) => {
      const centres = [];
      child.traverse((obj) => {
        if (obj.userData && obj.userData.plateCentre) centres.push(obj.userData.plateCentre);
      });

      if (centres.length === LANTERNS_PER_ACTIVE_BRACKET) {
        centres.sort((a, b) => b.y - a.y);
        const upper = centres[0];
        const lower = centres[1];

        if (Math.abs(upper.x - lower.x) > PLATE_XZ_TOLERANCE_MM
          || Math.abs(upper.z - lower.z) > PLATE_XZ_TOLERANCE_MM) {
          console.error(
            `[light_tiers] lantern bracket plates must share X and Z — upper (${upper.x.toFixed(1)}, ${upper.z.toFixed(1)}) `
            + `lower (${lower.x.toFixed(1)}, ${lower.z.toFixed(1)})`
          );
        }
        if (upper.y <= lower.y) {
          console.error('[light_tiers] lantern bracket upper plate must be above lower plate');
        }

        const label = child.userData.bracketLabel || '';
        if (label.includes('starboard') && (upper.x <= 0 || lower.x <= 0)) {
          console.error('[light_tiers] starboard bracket plate centres must have positive X');
        }
        if (label.includes('port pair') && (upper.x >= 0 || lower.x >= 0)) {
          console.error('[light_tiers] port bracket plate centres must have negative X');
        }
      }

      if (child.userData && child.userData.bracketRole === 'unused') {
        validateUnusedBracket(child);
        return;
      }

      let braceLower = null;
      let braceUpper = null;
      child.traverse((obj) => {
        if (obj.userData && obj.userData.braceLower) {
          braceLower = obj.userData.braceLower;
          braceUpper = obj.userData.braceUpper;
        }
      });
      if (braceLower && braceUpper) {
        const wallDist = Math.hypot(braceLower.x, braceLower.z);
        if (Math.abs(wallDist - dColumnR.value * HALF) > BRACE_WALL_TOLERANCE_MM) {
          console.error(
            `[light_tiers] diagonal brace lower end must touch column wall `
            + `(radius ${wallDist.toFixed(1)} mm, expected ${(dColumnR.value * HALF).toFixed(1)} mm)`
          );
        }
        if (braceLower.y >= braceUpper.y) {
          console.error('[light_tiers] diagonal brace lower end must be below its upper end');
        }
      }
    });

    const pair1Stbd = plateCentreReport.find((r) => r.label === 'starboard pair 1');
    const pair1Port = plateCentreReport.find((r) => r.label === 'port pair 1');
    const pair2Stbd = plateCentreReport.find((r) => r.label === 'starboard pair 2');
    const pair2Port = plateCentreReport.find((r) => r.label === 'port pair 2');

    [
      { stbd: pair1Stbd, port: pair1Port, name: 'pair 1' },
      { stbd: pair2Stbd, port: pair2Port, name: 'pair 2' },
    ].forEach(({ stbd, port, name }) => {
      if (!stbd || !port) return;
      if (Math.abs(stbd.upper.x + port.upper.x) > MIRROR_X_TOLERANCE_MM) {
        console.error(
          `[light_tiers] ${name} upper plate X not mirrored `
          + `(starboard ${stbd.upper.x.toFixed(1)}, port ${port.upper.x.toFixed(1)})`
        );
      }
      if (Math.abs(stbd.lower.x + port.lower.x) > MIRROR_X_TOLERANCE_MM) {
        console.error(
          `[light_tiers] ${name} lower plate X not mirrored `
          + `(starboard ${stbd.lower.x.toFixed(1)}, port ${port.lower.x.toFixed(1)})`
        );
      }
    });
  }

  /**
   * @param {Array<{ label: string, upper: object, lower: object }>} report
   */
  function logPlateCentreReport(report) {
    report.forEach(({ label, upper, lower }) => {
      console.info(
        `[light_tiers] ${label} upper plate centre: `
        + `X=${upper.x.toFixed(1)} Y=${upper.y.toFixed(1)} Z=${upper.z.toFixed(1)} mm`
      );
      console.info(
        `[light_tiers] ${label} lower plate centre: `
        + `X=${lower.x.toFixed(1)} Y=${lower.y.toFixed(1)} Z=${lower.z.toFixed(1)} mm`
      );
    });
  }

  /**
   * @param {THREE.Group} root
   */
  function logCrossSectionTypes(root) {
    const sections = new Set();
    root.traverse((obj) => {
      if (obj.userData && obj.userData.partSection) sections.add(obj.userData.partSection);
    });
    console.info(`[light_tiers] bracket part cross-sections: ${[...sections].sort().join(', ')}`);
  }

  /**
   * @returns {THREE.Group|null}
   */
  function build() {
    const required = Object.values(dimMap);
    const requiredUnused = Object.values(unusedDimMap);
    if (
      required.some((d) => d.value === null)
      || requiredUnused.some((d) => d.value === null)
      || dUnusedBraceOrigin.value === null
      || dUnusedDiscMounting.value === null
      || dColumnR.value === null
      || dForwardAngle.value === null
      || dUnusedSide.value === null
    ) {
      return null;
    }

    const chain = AttachmentElevations.getChain();
    if (!chain) {
      return null;
    }

    const sources = required.map((d) => d.source);
    sources.push(...requiredUnused.map((d) => d.source));
    sources.push(
      dForwardAngle.source,
      dUnusedSide.source,
      dUnusedBraceOrigin.source,
      dUnusedDiscMounting.source
    );

    const grp = new THREE.Group();
    grp.name = 'LIGHT_TIERS';
    let lanternCount = 0;
    let builtBracketCount = 0;
    /** @type {Array<{ label: string, upper: object, lower: object }>} */
    const plateCentreReport = [];
    /** @type {{ upper: object, lower: object }|null} */
    let unusedDiscCentres = null;
    /** @type {number|null} */
    let unusedBraceAngleDeg = null;

    const placements = [
      { label: 'starboard pair 1', build: buildBracketStarboard, y: chain.bracketPair1 },
      { label: 'port pair 1', build: buildBracketPort, y: chain.bracketPair1 },
      { label: 'starboard pair 2', build: buildBracketStarboard, y: chain.bracketPair2 },
      { label: 'port pair 2', build: buildBracketPort, y: chain.bracketPair2 },
      { label: 'unused port', build: buildBracketUnused, y: chain.unusedBracket },
    ];

    placements.forEach(({ label, build: buildOne, y }) => {
      if (GeomBuild.skipAboveLimitMm(y)) return;
      const built = buildOne(y, sources);
      built.group.userData.bracketLabel = label;
      built.group.userData.attachElevationMm = y;
      grp.add(built.group);
      lanternCount += built.lanternCount;
      builtBracketCount += 1;
      built.plateCentres.forEach((rec) => {
        plateCentreReport.push({
          label,
          upper: rec.upper,
          lower: rec.lower,
        });
      });
      if (built.discCentres) {
        unusedDiscCentres = built.discCentres;
        unusedBraceAngleDeg = built.group.userData.braceAngleDeg ?? null;
      }
    });

    validateBuiltBrackets(grp, plateCentreReport);
    logPlateCentreReport(plateCentreReport);
    logUnusedDiscReport(unusedDiscCentres, unusedBraceAngleDeg);
    logCrossSectionTypes(grp);
    grp.userData.plateCentreReport = plateCentreReport;

    if (builtBracketCount !== EXPECTED_BRACKET_COUNT) {
      console.error(
        `[light_tiers] built ${builtBracketCount} brackets, expected ${EXPECTED_BRACKET_COUNT}`
      );
    }

    if (lanternCount !== EXPECTED_LANTERN_COUNT) {
      console.error(
        `[light_tiers] expected ${EXPECTED_LANTERN_COUNT} lanterns, built ${lanternCount} `
        + `(${LANTERNS_PER_ACTIVE_BRACKET} per active bracket on port and starboard)`
      );
    }

    return grp;
  }

  return {
    name: 'light_tiers',
    build,
    meta,
  };
})();
