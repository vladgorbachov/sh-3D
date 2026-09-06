/**
 * Module: equipment — radars, antennas, horns.
 * Saturn-Bm catalogue values are reference only (replaced on site by Intellian).
 */

/* global THREE, CONFIRMED, DRAFT, UNITS, DimResolve, GeomBuild, ModuleMeta, RENDER_CONFIG */

const EquipmentModule = (() => {
  const dSbHeight = DimResolve.resolve(CONFIRMED.sBandRadarHeightAboveDeck, null);
  const dXbHeight = DimResolve.resolve(CONFIRMED.xBandRadarHeightAboveDeck, null);
  const dPlateSize = DimResolve.resolve(CONFIRMED.antennaFoundationPlateSize, null);
  const dSbLen = DimResolve.resolve(null, DRAFT.sBandScannerLength);
  const dSbH = DimResolve.resolve(null, DRAFT.sBandScannerHeight);
  const dSbDepth = DimResolve.resolve(null, DRAFT.sBandScannerDepth);
  const dSbX = DimResolve.resolve(null, DRAFT.sBandPositionX);
  const dSbZ = DimResolve.resolve(null, DRAFT.sBandPositionZ);
  const dXbLen = DimResolve.resolve(null, DRAFT.xBandScannerLength);
  const dXbH = DimResolve.resolve(null, DRAFT.xBandScannerHeight);
  const dXbDepth = DimResolve.resolve(null, DRAFT.xBandScannerDepth);
  const dXbPedH = DimResolve.resolve(null, DRAFT.xBandPedestalHeight);
  const dXbPost = DimResolve.resolve(null, DRAFT.xBandPostDiameter);
  const dXbX = DimResolve.resolve(null, DRAFT.xBandPositionX);
  const dXbZ = DimResolve.resolve(null, DRAFT.xBandPositionZ);
  const dColBottom = DimResolve.resolve(CONFIRMED.columnHeightToPlatform, null);
  const dConeDrop = DimResolve.resolve(null, DRAFT.platformSupportConeDropBelowDeck);
  const dPlatT = DimResolve.resolve(null, DRAFT.platformDeckThickness);
  const dGpsX = DimResolve.resolve(null, DRAFT.gpsGpa016PosX);
  const dGpsY = DimResolve.resolve(null, DRAFT.gpsGpa016PosY);
  const dGpsZ = DimResolve.resolve(null, DRAFT.gpsGpa016PosZ);
  const dGr8X = DimResolve.resolve(null, DRAFT.gpsGr8PosX);
  const dGr8Z = DimResolve.resolve(null, DRAFT.gpsGr8PosZ);

  const catalogGpa016 = { bodyDia: 62, bodyHeight: 57.4 }; // src: E006584-078
  const catalogGr8 = { bodyDia: 64, bodyHeight: 212 }; // src: E006584-079
  const catalogSaturnBm = { radomeWidth: 1085, radomeHeight: 960 }; // src: E006585-002 ABB NERA Inmarsat-B Saturn-Bm — reference only, not rendered

  const dimMap = {
    sBandRadarHeightAboveDeck: dSbHeight,
    xBandRadarHeightAboveDeck: dXbHeight,
    antennaFoundationPlateSize: dPlateSize,
    sBandScannerLength: dSbLen,
    sBandScannerHeight: dSbH,
    sBandScannerDepth: dSbDepth,
    sBandPositionX: dSbX,
    sBandPositionZ: dSbZ,
    xBandScannerLength: dXbLen,
    xBandScannerHeight: dXbH,
    xBandScannerDepth: dXbDepth,
    xBandPedestalHeight: dXbPedH,
    xBandPostDiameter: dXbPost,
    xBandPositionX: dXbX,
    xBandPositionZ: dXbZ,
    gpsGpa016PosX: dGpsX,
    gpsGr8PosX: dGr8X,
  };

  const meta = {
    ...ModuleMeta.fromDimMap(dimMap, {
      partialNote: 'partial — 4 прибора confirmed, радары draft',
    }),
    usedConstants: [
      ...Object.keys(dimMap),
      'catalogSaturnBm.radomeWidth',
      'catalogSaturnBm.radomeHeight',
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
   * @returns {number|null}
   */
  function platformTopY() {
    if (dColBottom.value === null || dConeDrop.value === null || dPlatT.value === null) return null;
    return dColBottom.value + dConeDrop.value + dPlatT.value;
  }

  /**
   * @returns {THREE.Group|null}
   */
  function build() {
    const deckY = platformTopY();
    if (deckY === null) return null;

    const grp = new THREE.Group();
    grp.name = 'EQUIPMENT';

    if (
      dSbHeight.value !== null && dSbLen.value !== null && dSbH.value !== null
      && dSbDepth.value !== null && dSbX.value !== null && dSbZ.value !== null
    ) {
      const radarSources = [dSbHeight.source, dSbLen.source, dSbH.source, dSbDepth.source, dSbX.source, dSbZ.source];
      const scan = GeomBuild.mesh(
        new THREE.BoxGeometry(scene(dSbLen.value), scene(dSbH.value), scene(dSbDepth.value)),
        radarSources
      );
      scan.position.set(
        scene(dSbX.value),
        scene(deckY + dSbHeight.value - dSbH.value / 2),
        scene(dSbZ.value)
      );
      grp.add(scan);
    }

    if (
      dXbHeight.value !== null && dXbLen.value !== null && dXbH.value !== null
      && dXbDepth.value !== null && dXbPedH.value !== null && dXbPost.value !== null
      && dXbX.value !== null && dXbZ.value !== null
    ) {
      const radarSources = [
        dXbHeight.source, dXbLen.source, dXbH.source, dXbDepth.source,
        dXbPedH.source, dXbPost.source, dXbX.source, dXbZ.source,
      ];
      const post = GeomBuild.mesh(
        new THREE.CylinderGeometry(scene(dXbPost.value / 2), scene(dXbPost.value / 2), scene(dXbPedH.value), RENDER_CONFIG.CYLINDER_RADIAL_SEGMENTS),
        radarSources
      );
      post.position.set(scene(dXbX.value), scene(deckY + dXbPedH.value / 2), scene(dXbZ.value));
      grp.add(post);
      const scan = GeomBuild.mesh(
        new THREE.BoxGeometry(scene(dXbLen.value), scene(dXbH.value), scene(dXbDepth.value)),
        radarSources
      );
      scan.position.set(
        scene(dXbX.value),
        scene(deckY + dXbHeight.value - dXbH.value / 2),
        scene(dXbZ.value)
      );
      grp.add(scan);
    }

    if (dGpsX.value !== null && dGpsY.value !== null && dGpsZ.value !== null) {
      const devSources = ['confirmed', dGpsX.source, dGpsY.source, dGpsZ.source];
      const gps = GeomBuild.mesh(
        new THREE.CylinderGeometry(scene(catalogGpa016.bodyDia / 2), scene(catalogGpa016.bodyDia / 2), scene(catalogGpa016.bodyHeight), RENDER_CONFIG.CYLINDER_RADIAL_SEGMENTS),
        devSources
      );
      gps.position.set(scene(dGpsX.value), scene(dGpsY.value + catalogGpa016.bodyHeight / 2), scene(dGpsZ.value));
      grp.add(gps);
    }

    if (dGr8X.value !== null && dGpsY.value !== null && dGr8Z.value !== null) {
      const devSources = ['confirmed', dGr8X.source, dGpsY.source, dGr8Z.source];
      const gr8 = GeomBuild.mesh(
        new THREE.CylinderGeometry(scene(catalogGr8.bodyDia / 2), scene(catalogGr8.bodyDia / 2), scene(catalogGr8.bodyHeight), RENDER_CONFIG.CYLINDER_RADIAL_SEGMENTS),
        devSources
      );
      gr8.position.set(scene(dGr8X.value), scene(dGpsY.value + catalogGr8.bodyHeight / 2), scene(dGr8Z.value));
      grp.add(gr8);
    }

    if (grp.children.length === 0) return null;
    return grp;
  }

  return { name: 'equipment', build, meta };
})();
