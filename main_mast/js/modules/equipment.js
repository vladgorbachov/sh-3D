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
  const dXbLen = DimResolve.resolve(null, DRAFT.xBandScannerLength);
  const dXbH = DimResolve.resolve(null, DRAFT.xBandScannerHeight);
  const dXbDepth = DimResolve.resolve(null, DRAFT.xBandScannerDepth);
  const dXbPedH = DimResolve.resolve(null, DRAFT.xBandPedestalHeight);
  const dXbPost = DimResolve.resolve(null, DRAFT.xBandPostDiameter);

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
    xBandScannerLength: dXbLen,
    xBandScannerHeight: dXbH,
    xBandScannerDepth: dXbDepth,
    xBandPedestalHeight: dXbPedH,
    xBandPostDiameter: dXbPost,
  };

  const meta = {
    ...ModuleMeta.fromDimMap(dimMap, {
      partialNote: 'partial — confirmed sizes only; plan positions removed pending coordinate migration',
    }),
    usedConstants: [
      ...Object.keys(dimMap),
      'catalogSaturnBm.radomeWidth',
      'catalogSaturnBm.radomeHeight',
    ],
  };

  /**
   * @returns {THREE.Group|null}
   */
  function build() {
    return null;
  }

  return { name: 'equipment', build, meta };
})();
