/**
 * Module: platform — octagonal working deck, support pyramid, railings.
 * Equipment is not built here (separate modules).
 */

/* global THREE, CONFIRMED, DRAFT, UNITS, DimResolve, GeomBuild, ModuleMeta, RENDER_CONFIG */

const PlatformModule = (() => {
  const dWidth = DimResolve.resolve(CONFIRMED.platformWidthAthwart, null);
  const dColBottom = DimResolve.resolve(CONFIRMED.columnHeightToPlatform, null);
  const dDeckT = DimResolve.resolve(null, DRAFT.platformDeckThickness);
  const dBowFlat = DimResolve.resolve(null, DRAFT.platformOctagonFlatSideBow);
  const dSternFlat = DimResolve.resolve(null, DRAFT.platformOctagonFlatSideStern);
  const dWingFlat = DimResolve.resolve(null, DRAFT.platformOctagonFlatSideWing);
  const dSpanFA = DimResolve.resolve(null, DRAFT.platformSpanForeAft);
  const dConeDrop = DimResolve.resolve(null, DRAFT.platformSupportConeDropBelowDeck);
  const dConeBaseW = DimResolve.resolve(null, DRAFT.platformSupportConeBaseWidth);
  const dBraceDia = DimResolve.resolve(null, DRAFT.platformPerimeterBraceTubeDia);
  const dRibT = DimResolve.resolve(null, DRAFT.platformRadialRibThickness);
  const dRailH = DimResolve.resolve(null, DRAFT.platformRailingHeight);
  const dPostDia = DimResolve.resolve(null, DRAFT.platformRailingPostDia);
  const dPostSpace = DimResolve.resolve(null, DRAFT.platformRailingPostSpacing);
  const dRailCount = DimResolve.resolve(null, DRAFT.platformRailingRailCount);
  const dHatchMajor = DimResolve.resolve(CONFIRMED.platformHatchMajorAxis, null);
  const dHatchMinor = DimResolve.resolve(null, DRAFT.platformHatchMinorAxis);
  const dHatchCx = DimResolve.resolve(null, DRAFT.platformHatchCenterX);
  const dHatchCz = DimResolve.resolve(null, DRAFT.platformHatchCenterZ);
  const dGuardDia = DimResolve.resolve(null, DRAFT.platformColumnGuardRingDia);
  const dGuardH = DimResolve.resolve(null, DRAFT.platformColumnGuardRingHeight);

  const buildDimMap = {
    platformDeckThickness: dDeckT,
    platformOctagonFlatSideBow: dBowFlat,
    platformOctagonFlatSideStern: dSternFlat,
    platformOctagonFlatSideWing: dWingFlat,
    platformSpanForeAft: dSpanFA,
    platformSupportConeDropBelowDeck: dConeDrop,
    platformSupportConeBaseWidth: dConeBaseW,
    platformPerimeterBraceTubeDia: dBraceDia,
    platformRadialRibThickness: dRibT,
    platformRailingHeight: dRailH,
    platformRailingPostDia: dPostDia,
    platformRailingPostSpacing: dPostSpace,
    platformRailingRailCount: dRailCount,
    platformHatchMinorAxis: dHatchMinor,
    platformHatchCenterX: dHatchCx,
    platformHatchCenterZ: dHatchCz,
    platformColumnGuardRingDia: dGuardDia,
    platformColumnGuardRingHeight: dGuardH,
  };

  const meta = {
    ...ModuleMeta.fromDimMap(buildDimMap),
    usedConstants: Object.keys(buildDimMap),
  };

  /**
   * @param {number} mm
   * @returns {number}
   */
  function scene(mm) {
    return mm * UNITS.MM_TO_SCENE;
  }

  /**
   * Asymmetric octagon outline in XZ (mm), closed, first point repeated at end.
   * Max |X| equals platformWidthAthwart / 2.
   * @returns {number[][]|null}
   */
  function buildOutline() {
    if (
      dWidth.value === null || dBowFlat.value === null || dSternFlat.value === null
      || dWingFlat.value === null || dSpanFA.value === null
    ) {
      return null;
    }

    const halfW = dWidth.value / 2;
    const halfBow = dBowFlat.value / 2;
    const halfStern = dSternFlat.value / 2;
    const halfWingZ = dWingFlat.value / 2;
    const zMax = dSpanFA.value / 2;
    const zMin = -dSpanFA.value / 2;

    return [
      [-halfBow, zMax], [+halfBow, zMax],
      [+halfW, +halfWingZ], [+halfW, -halfWingZ],
      [+halfStern, zMin], [-halfStern, zMin],
      [-halfW, -halfWingZ], [-halfW, +halfWingZ],
      [-halfBow, zMax],
    ];
  }

  /**
   * @param {number[][]} outline mm XZ
   * @returns {THREE.Shape}
   */
  function buildDeckShape(outline) {
    const shape = new THREE.Shape();
    outline.forEach(([x, z], i) => {
      const sx = scene(x);
      const sy = scene(-z);
      if (i === 0) shape.moveTo(sx, sy);
      else shape.lineTo(sx, sy);
    });

    if (
      dHatchMajor.value !== null && dHatchMinor.value !== null
      && dHatchCx.value !== null && dHatchCz.value !== null
    ) {
      const hole = new THREE.Path();
      const cx = scene(dHatchCx.value);
      const cy = scene(-dHatchCz.value);
      const a = scene(dHatchMajor.value / 2);
      const b = scene(dHatchMinor.value / 2);
      hole.absellipse(cx, cy, a, b, 0, Math.PI * 2, false, 0);
      shape.holes.push(hole);
    }

    return shape;
  }

  /**
   * @param {number} ox mm
   * @param {number} oz mm
   * @param {number} baseHalf mm
   * @returns {{x: number, z: number}}
   */
  function pyramidBasePoint(ox, oz, baseHalf) {
    const len = Math.hypot(ox, oz);
    if (len < 1e-6) return { x: 0, z: 0 };
    const s = baseHalf / len;
    return { x: ox * s, z: oz * s };
  }

  /**
   * @param {THREE.Group} grp
   * @param {number[][]} outline
   * @param {number} yBottom mm support bottom at column
   * @param {number} yDeckBottom mm deck underside
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function buildSupportStructure(grp, outline, yBottom, yDeckBottom, sources) {
    const baseHalf = dConeBaseW.value / 2;
    const ribT = scene(dRibT.value);
    const braceR = scene(dBraceDia.value / 2);
    const yMid = yBottom + (yDeckBottom - yBottom) * 0.5;

    for (let i = 0; i < outline.length - 1; i++) {
      const [ox, oz] = outline[i];
      const base = pyramidBasePoint(ox, oz, baseHalf);
      const deckPt = new THREE.Vector3(scene(ox), scene(yDeckBottom), scene(oz));
      const basePt = new THREE.Vector3(scene(base.x), scene(yBottom), scene(base.z));

      const ribLen = Math.hypot(ox, oz);
      const ribBaseLen = Math.hypot(base.x, base.z);
      const ribShape = new THREE.Shape();
      ribShape.moveTo(0, 0);
      ribShape.lineTo(scene(ribLen), 0);
      ribShape.lineTo(scene(ribBaseLen), scene(yDeckBottom - yBottom));
      ribShape.closePath();
      const ribGeo = new THREE.ExtrudeGeometry(ribShape, { depth: ribT, bevelEnabled: false });
      ribGeo.translate(0, 0, -ribT / 2);
      const rib = GeomBuild.mesh(ribGeo, [dRibT.source, dConeDrop.source]);
      rib.position.set(0, scene(yBottom), 0);
      rib.rotation.y = -Math.atan2(oz, ox);
      grp.add(rib);

      const midOnPyramid = new THREE.Vector3().lerpVectors(basePt, deckPt, 0.5);
      grp.add(GeomBuild.pipe(deckPt, midOnPyramid, braceR, [dBraceDia.source]));
    }

    for (let i = 0; i < outline.length - 1; i++) {
      const a = outline[i];
      const b = outline[i + 1];
      const ax = scene(a[0]);
      const az = scene(a[1]);
      const bx = scene(b[0]);
      const bz = scene(b[1]);
      grp.add(GeomBuild.pipe(
        new THREE.Vector3(ax, scene(yDeckBottom), az),
        new THREE.Vector3(bx, scene(yDeckBottom), bz),
        braceR,
        [dBraceDia.source]
      ));

      const midX = (a[0] + b[0]) / 2;
      const midZ = (a[1] + b[1]) / 2;
      const inner = pyramidBasePoint(midX, midZ, baseHalf);
      grp.add(GeomBuild.pipe(
        new THREE.Vector3(scene(midX), scene(yDeckBottom), scene(midZ)),
        new THREE.Vector3(scene(inner.x), scene(yMid), scene(inner.z)),
        braceR,
        [dBraceDia.source]
      ));
    }
  }

  /**
   * @param {THREE.Group} grp
   * @param {number[][]} outline
   * @param {number} deckTopY mm
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function buildRailing(grp, outline, deckTopY, sources) {
    const postR = scene(dPostDia.value / 2);
    const railR = postR;
    const postH = dRailH.value;
    const spacing = dPostSpace.value;
    const railCount = Math.max(1, Math.round(dRailCount.value));

    /** @type {number[][]} */
    const posts = [];
    let distAcc = 0;
    let nextPost = 0;

    for (let i = 0; i < outline.length - 1; i++) {
      const a = outline[i];
      const b = outline[i + 1];
      const segLen = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let t = 0;
      while (distAcc + t * segLen >= nextPost) {
        const u = (nextPost - distAcc) / segLen;
        if (u >= 0 && u <= 1) {
          posts.push([
            a[0] + u * (b[0] - a[0]),
            a[1] + u * (b[1] - a[1]),
          ]);
        }
        nextPost += spacing;
      }
      distAcc += segLen;
    }

    posts.forEach(([px, pz]) => {
      const post = GeomBuild.mesh(
        new THREE.CylinderGeometry(postR, postR, scene(postH), RENDER_CONFIG.CYLINDER_LOW_SEGMENTS),
        sources
      );
      post.position.set(scene(px), scene(deckTopY + postH / 2), scene(pz));
      grp.add(post);
    });

    for (let r = 1; r <= railCount; r++) {
      const yRail = deckTopY + (postH * r) / (railCount + 1);
      for (let i = 0; i < outline.length - 1; i++) {
        const a = outline[i];
        const b = outline[i + 1];
        grp.add(GeomBuild.pipe(
          new THREE.Vector3(scene(a[0]), scene(yRail), scene(a[1])),
          new THREE.Vector3(scene(b[0]), scene(yRail), scene(b[1])),
          railR,
          sources
        ));
      }
    }
  }

  /**
   * @param {THREE.Group} grp
   * @param {number} deckTopY mm
   * @param {Array<'confirmed'|'draft'|null>} sources
   */
  function buildColumnGuard(grp, deckTopY, sources) {
    const outerR = scene(dGuardDia.value / 2);
    const h = scene(dGuardH.value);
    const guard = GeomBuild.mesh(
      new THREE.CylinderGeometry(outerR, outerR, h, RENDER_CONFIG.CYLINDER_RADIAL_SEGMENTS, 1, true),
      sources
    );
    guard.position.set(0, scene(deckTopY + dGuardH.value / 2), 0);
    grp.add(guard);
  }

  /**
   * @returns {THREE.Group|null}
   */
  function build() {
    const outline = buildOutline();
    if (outline === null) return null;
    if (Object.values(buildDimMap).some((d) => d.value === null)) return null;
    if (dColBottom.value === null || dWidth.value === null) return null;

    const yBottom = dColBottom.value;
    const yDeckBottom = yBottom + dConeDrop.value;
    const yDeckTop = yDeckBottom + dDeckT.value;
    const sources = Object.values(buildDimMap).map((d) => d.source);

    const grp = new THREE.Group();
    grp.name = 'PLATFORM';

    const shape = buildDeckShape(outline);
    const deckGeo = new THREE.ExtrudeGeometry(shape, { depth: scene(dDeckT.value), bevelEnabled: false });
    deckGeo.rotateX(-Math.PI / 2);
    const deck = GeomBuild.mesh(deckGeo, sources);
    deck.position.y = scene(yDeckBottom);
    grp.add(deck);

    buildSupportStructure(grp, outline, yBottom, yDeckBottom, sources);
    buildRailing(grp, outline, yDeckTop, sources);
    buildColumnGuard(grp, yDeckTop, sources);

    return grp;
  }

  return { name: 'platform', build, meta };
})();
