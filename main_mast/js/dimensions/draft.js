/**
 * Draft dimensions — ONLY place for unconfirmed numeric values.
 * Each entry requires // DRAFT: with measurement task text.
 */
const DRAFT = {
  // --- base_cone ---
  gussetPlateThickness: 10, // DRAFT: gusset plate thickness, datum gusset plate cross-section
  gussetTopFlangeThickness: 10, // DRAFT: flange plate thickness on the gusset sloping edge, datum flange cross-section
  baseStepBarDiameter: 22, // DRAFT: base step bar diameter, datum step bar cross-section

  // --- platform ---
  platformDeckThickness: 120, // DRAFT: chequer deck plate thickness, datum platform TOP DECK, vertical downward
  platformSupportConeDropBelowDeck: 850, // DRAFT: support pyramid height from platform bottom at column to deck underside, datum COMP BR DECK vertical Y
  platformPerimeterBraceTubeDia: 48, // DRAFT: perimeter tube brace outer diameter under deck edge, datum platform deck underside
  platformRailingHeight: 1000, // DRAFT: railing height above platform TOP DECK, datum platform TOP DECK vertical Y
  platformRailingPostDia: 40, // DRAFT: railing post tube outer diameter, datum railing post cross-section
  platformRailingPostSpacing: 1200, // DRAFT: railing post spacing along deck perimeter, datum deck edge plan
  platformRailingRailCount: 2, // DRAFT: number of horizontal railing tubes above TOP DECK (CONFIRM ON SITE: third rail)
  platformColumnGuardRingDia: 800, // DRAFT: column guard ring outer diameter on deck (separate from ladder cage), datum column centreline, horizontal XZ
  platformColumnGuardRingHeight: 100, // DRAFT: column guard ring height above TOP DECK, datum platform TOP DECK vertical Y
  platformGussetPlateThickness: 12, // DRAFT: main radial gusset plate thickness under the deck, datum gusset plate, cross-section
  platformCrossGussetLength: 1800, // DRAFT: length of the fore-and-aft gusset crossing an athwartships gusset, datum crossing point, horizontal Z
  platformCrossGussetDepth: 400, // DRAFT: depth of the fore-and-aft cross gusset, datum platform deck underside, vertical Y
  platformCrossGussetThickness: 12, // DRAFT: fore-and-aft cross gusset plate thickness, datum gusset plate, cross-section
  platformCrossGussetOutboardX: 1800, // DRAFT: athwartships offset of the inboard fore-and-aft cross gusset from the column axis, datum column centreline, horizontal X
  platformCrossGussetSpacingX: 900, // DRAFT: athwartships gap from the inboard to the outboard cross gusset on the same side, datum column centreline, horizontal X
  platformLowerGussetCount: 8, // DRAFT: number of lower small gussets at the column, datum column centreline, horizontal plan
  platformLowerGussetAngularSpacing: 45, // DRAFT: degrees between lower small gussets, datum column centreline, horizontal plan
  platformLowerGussetPlateThickness: 10, // DRAFT: lower small gusset plate thickness, datum gusset plate, cross-section
  platformLowerGussetElevationBelowDeck: 900, // DRAFT: top of the lower gusset set below the deck underside, datum platform deck underside, vertical Y
  platformFrameMainTubeDiameter: 60, // DRAFT: main frame tube outer diameter running outward from each lower gusset, datum tube cross-section
  platformFramePyramidTubeDiameter: 34, // DRAFT: pyramid tube outer diameter, datum tube cross-section
  platformFramePyramidBaseWidth: 700, // DRAFT: plan width of the inboard (largest) inverted pyramid, datum main tube axis, horizontal plan
  platformFramePyramidDepth: 450, // DRAFT: vertical drop of the inboard inverted pyramid below its main tube, datum main tube axis, vertical Y
  platformFramePyramidTaperRatio: 0.7, // DRAFT: size ratio of each pyramid to the one inboard of it, datum pyramid series, dimensionless
  platformHatchSidePlateThickness: 10, // DRAFT: thickness of the 300 mm plates flanking the hatch, datum plate, cross-section
  platformHatchSidePlateFlareY: 700, // DRAFT: athwartships offset the hatch side plates reach before running parallel to the centreline, datum column centreline, athwartships Y

  // --- light_tiers ---
  lanternBodyDia: 130, // DRAFT: DHR70 lantern body outer diameter from datasheet
  lanternBodyHeight: 160, // DRAFT: DHR70 lantern body height from datasheet
  bracketPlateThickness: 10, // DRAFT: square lantern plate thickness
  unusedBracketDiscThickness: 8, // DRAFT: flat round disc thickness on unused port bracket

  // --- cage_ladder ---
  ladderWidth: 400, // DRAFT: clear distance between ladder stiles, datum ladder centreline, horizontal perpendicular to ladder plane
  ladderRungSpacing: 300, // DRAFT: vertical spacing between ladder rungs, datum COMP BR DECK vertical Y
  ladderStileThickness: 6, // DRAFT: stile strip thickness on edge, datum stile cross-section athwart
  ladderRungSize: 22, // DRAFT: square rung bar side length, datum rung cross-section
  cageLadderWallGap: 80, // DRAFT: clearance from column aft wall to ladder back face, datum column surface aft sector
  cageLadderHoopStripWidth: 40, // DRAFT: horizontal hoop strip width, datum hoop cross-section
  cageLadderHoopStripThickness: 6, // DRAFT: horizontal hoop strip thickness, datum hoop cross-section
  cageVerticalStripWidth: 35, // DRAFT: measure flat bar width on cage vertical strip
  cageVerticalStripThickness: 6, // DRAFT: measure flat bar thickness on cage vertical strip
  cageLadderBracketLength: 280, // DRAFT: mast bracket radial length from column surface to cage, datum column centreline horizontal radial
  cageLadderBracketWidth: 40, // DRAFT: mast bracket strip width, datum bracket cross-section
  cageLadderBracketThickness: 6, // DRAFT: mast bracket strip thickness, datum bracket cross-section
  cageCollarSpokeDiameter: 22, // DRAFT: radial spoke bar diameter on cage attachment collar ring, datum spoke cross-section

  // --- mast_hoops ---
  protectorBarDiameter: 32, // DRAFT: round bar diameter on protector centre stay and cross bar, needs measuring
  protectorTiltAngle: 3, // DRAFT: tilt of the protector assembly plane from horizontal, degrees

  // --- cable_tray ---
  cableTrayBracketSpacing: 1200, // DRAFT: vertical spacing between cable tray support brackets on the column, datum platform TOP DECK vertical Y
  cableTrayDepth: 60, // DRAFT: cable tray side wall depth, datum tray cross-section
  cableTrayThickness: 3, // DRAFT: cable tray material thickness, datum tray cross-section
  cableTrayBracketWidth: 50, // DRAFT: support bracket bar width on edge, datum bracket cross-section
  cableTrayBracketThickness: 8, // DRAFT: support bracket bar thickness, datum bracket cross-section

  // --- topmast (photo / field measurement only) ---
  topmastFootElevationY: 7970, // DRAFT: elevation of pyramidal lattice foot above COMP BR DECK (platform TOP DECK)
  topmastBaseSide: 4000, // DRAFT: square plan side length at lattice base on platform TOP DECK
  topmastTopSide: 1100, // DRAFT: square plan side length at lattice top cross-beam level
  topmastBraceTierCount: 5, // DRAFT: number of horizontal bracing belt tiers between base and top
  topmastLegTubeDiameter: 60, // DRAFT: vertical corner post tube outer diameter
  topmastBraceTubeDiameter: 40, // DRAFT: horizontal and diagonal brace tube outer diameter
  topmastTopLightBodyDia: 130, // DRAFT: topmast navigation light body outer diameter
  topmastTopLightHeight: 160, // DRAFT: topmast navigation light body height above cross-beam
  topmastLadderWidth: 450, // DRAFT: clear width between ladder stiles inside lattice
  topmastLadderRungSpacing: 300, // DRAFT: vertical spacing between ladder rungs inside lattice
  topmastLadderBarDiameter: 22, // DRAFT: ladder rung and stile bar diameter
  topmastCageHoopSpacing: 700, // DRAFT: vertical spacing between cage hoops on ladder
  topmastCageHoopRadius: 520, // DRAFT: cage hoop arc radius from ladder centreline

  // --- equipment ---
  sBandScannerLength: 3040, // DRAFT: S-band radar scanner length
  sBandScannerHeight: 80, // DRAFT: S-band radar scanner height
  sBandScannerDepth: 140, // DRAFT: S-band radar scanner depth
  xBandScannerLength: 2310, // DRAFT: X-band radar scanner length
  xBandScannerHeight: 60, // DRAFT: X-band radar scanner height
  xBandScannerDepth: 120, // DRAFT: measure X-band scanner depth fore-aft on platform
  xBandPedestalHeight: 1302, // DRAFT: measure X-band radar pedestal height from platform deck to scanner underside
  xBandPostDiameter: 220, // DRAFT: X-band radar pedestal diameter
};

/**
 * Auto registry for missing.js — one row per DRAFT constant.
 * @type {Array<{module: string, parameter: string, description: string, datum: string, plane: string}>}
 */
const DRAFT_REGISTRY = [
  { module: 'base_cone', parameter: 'gussetPlateThickness', description: 'gusset plate thickness at column foot', datum: 'gusset plate', plane: 'cross-section' },
  { module: 'base_cone', parameter: 'gussetTopFlangeThickness', description: 'flange plate thickness on the gusset sloping edge', datum: 'gusset top flange', plane: 'cross-section' },
  { module: 'base_cone', parameter: 'baseStepBarDiameter', description: 'base step bar diameter', datum: 'platform TOP DECK', plane: 'cross-section' },
  { module: 'platform', parameter: 'platformDeckThickness', description: 'chequer deck plate thickness from TOP DECK downward', datum: 'platform TOP DECK', plane: 'vertical (Y)' },
  { module: 'platform', parameter: 'platformSupportConeDropBelowDeck', description: 'support pyramid height from platform bottom at column to deck underside', datum: 'COMP BR DECK', plane: 'vertical (Y)' },
  { module: 'platform', parameter: 'platformPerimeterBraceTubeDia', description: 'perimeter tube brace outer diameter under deck edge', datum: 'platform deck underside', plane: 'cross-section' },
  { module: 'platform', parameter: 'platformRailingHeight', description: 'railing height above platform TOP DECK', datum: 'platform TOP DECK', plane: 'vertical (Y)' },
  { module: 'platform', parameter: 'platformRailingPostDia', description: 'railing post tube outer diameter', datum: 'railing post', plane: 'cross-section' },
  { module: 'platform', parameter: 'platformRailingPostSpacing', description: 'railing post spacing along deck perimeter', datum: 'deck edge', plane: 'plan' },
  { module: 'platform', parameter: 'platformRailingRailCount', description: 'number of horizontal railing tubes above TOP DECK', datum: 'platform TOP DECK', plane: 'vertical (Y)' },
  { module: 'platform', parameter: 'platformColumnGuardRingDia', description: 'column guard ring outer diameter on deck', datum: 'column centreline', plane: 'horizontal (XZ)' },
  { module: 'platform', parameter: 'platformColumnGuardRingHeight', description: 'column guard ring height above TOP DECK', datum: 'platform TOP DECK', plane: 'vertical (Y)' },
  { module: 'platform', parameter: 'platformGussetPlateThickness', description: 'main radial gusset plate thickness under the deck', datum: 'gusset plate', plane: 'cross-section' },
  { module: 'platform', parameter: 'platformCrossGussetLength', description: 'length of each fore-and-aft gusset crossing an athwartships gusset', datum: 'crossing point', plane: 'horizontal (XZ), Z axis' },
  { module: 'platform', parameter: 'platformCrossGussetDepth', description: 'depth of the fore-and-aft cross gussets', datum: 'platform deck underside', plane: 'vertical (Y)' },
  { module: 'platform', parameter: 'platformCrossGussetThickness', description: 'fore-and-aft cross gusset plate thickness', datum: 'gusset plate', plane: 'cross-section' },
  { module: 'platform', parameter: 'platformCrossGussetOutboardX', description: 'athwartships offset of the inboard fore-and-aft cross gusset from the column axis', datum: 'column centreline', plane: 'horizontal (XZ), X axis' },
  { module: 'platform', parameter: 'platformCrossGussetSpacingX', description: 'athwartships gap from the inboard to the outboard cross gusset on the same side', datum: 'column centreline', plane: 'horizontal (XZ), X axis' },
  { module: 'platform', parameter: 'platformLowerGussetCount', description: 'number of lower small gussets at the column', datum: 'column centreline', plane: 'horizontal (XZ)' },
  { module: 'platform', parameter: 'platformLowerGussetAngularSpacing', description: 'degrees between lower small gussets', datum: 'column centreline', plane: 'horizontal (XZ)' },
  { module: 'platform', parameter: 'platformLowerGussetPlateThickness', description: 'lower small gusset plate thickness', datum: 'gusset plate', plane: 'cross-section' },
  { module: 'platform', parameter: 'platformLowerGussetElevationBelowDeck', description: 'top of the lower gusset set below the deck underside', datum: 'platform deck underside', plane: 'vertical (Y)' },
  { module: 'platform', parameter: 'platformFrameMainTubeDiameter', description: 'main frame tube outer diameter running outward from each lower gusset', datum: 'tube', plane: 'cross-section' },
  { module: 'platform', parameter: 'platformFramePyramidTubeDiameter', description: 'pyramid tube outer diameter', datum: 'tube', plane: 'cross-section' },
  { module: 'platform', parameter: 'platformFramePyramidBaseWidth', description: 'plan width of the inboard, largest inverted pyramid', datum: 'main tube axis', plane: 'horizontal (XZ)' },
  { module: 'platform', parameter: 'platformFramePyramidDepth', description: 'vertical drop of the inboard inverted pyramid below its main tube', datum: 'main tube axis', plane: 'vertical (Y)' },
  { module: 'platform', parameter: 'platformFramePyramidTaperRatio', description: 'size ratio of each pyramid to the one inboard of it', datum: 'pyramid series', plane: 'dimensionless' },
  { module: 'platform', parameter: 'platformHatchSidePlateThickness', description: 'thickness of the 300 mm plates flanking the hatch', datum: 'plate', plane: 'cross-section' },
  { module: 'platform', parameter: 'platformHatchSidePlateFlareY', description: 'athwartships offset the hatch side plates reach before running parallel to the centreline', datum: 'column centreline', plane: 'athwartships (Y)' },
  { module: 'light_tiers', parameter: 'lanternBodyDia', description: 'DHR70 lantern body outer diameter from datasheet', datum: 'Den Haan Rotterdam DHR70', plane: 'catalogue' },
  { module: 'light_tiers', parameter: 'lanternBodyHeight', description: 'DHR70 lantern body height from datasheet', datum: 'Den Haan Rotterdam DHR70', plane: 'catalogue' },
  { module: 'light_tiers', parameter: 'bracketPlateThickness', description: 'square lantern plate thickness', datum: 'lantern mounting plate', plane: 'cross-section' },
  { module: 'light_tiers', parameter: 'unusedBracketDiscThickness', description: 'flat round disc thickness on unused port bracket', datum: 'unused port bracket disc', plane: 'cross-section' },
  { module: 'cage_ladder', parameter: 'ladderWidth', description: 'clear distance between ladder stiles', datum: 'ladder centreline', plane: 'horizontal perpendicular to ladder' },
  { module: 'cage_ladder', parameter: 'ladderRungSpacing', description: 'vertical spacing between ladder rungs', datum: 'COMP BR DECK', plane: 'vertical (Y)' },
  { module: 'cage_ladder', parameter: 'ladderStileThickness', description: 'stile strip thickness on edge', datum: 'stile cross-section', plane: 'athwart' },
  { module: 'cage_ladder', parameter: 'ladderRungSize', description: 'square rung bar side length', datum: 'rung cross-section', plane: 'cross-section' },
  { module: 'cage_ladder', parameter: 'cageLadderWallGap', description: 'clearance from column aft wall to ladder back face', datum: 'column surface aft sector', plane: 'horizontal (XZ)' },
  { module: 'cage_ladder', parameter: 'cageLadderHoopStripWidth', description: 'horizontal hoop strip width', datum: 'cage hoop', plane: 'cross-section' },
  { module: 'cage_ladder', parameter: 'cageLadderHoopStripThickness', description: 'horizontal hoop strip thickness', datum: 'cage hoop', plane: 'cross-section' },
  { module: 'cage_ladder', parameter: 'cageVerticalStripWidth', description: 'flat bar width on cage vertical strip', datum: 'cage vertical strip', plane: 'cross-section' },
  { module: 'cage_ladder', parameter: 'cageVerticalStripThickness', description: 'flat bar thickness on cage vertical strip', datum: 'cage vertical strip', plane: 'cross-section' },
  { module: 'cage_ladder', parameter: 'cageLadderBracketLength', description: 'mast bracket radial length from column to cage', datum: 'column centreline', plane: 'horizontal radial' },
  { module: 'cage_ladder', parameter: 'cageLadderBracketWidth', description: 'mast bracket strip width', datum: 'mast bracket', plane: 'cross-section' },
  { module: 'cage_ladder', parameter: 'cageLadderBracketThickness', description: 'mast bracket strip thickness', datum: 'mast bracket', plane: 'cross-section' },
  { module: 'cage_ladder', parameter: 'cageCollarSpokeDiameter', description: 'radial spoke bar diameter on cage attachment collar ring', datum: 'collar spoke', plane: 'cross-section' },
  { module: 'mast_hoops', parameter: 'protectorBarDiameter', description: 'round bar diameter on protector centre stay and cross bar, needs measuring', datum: 'protector bar', plane: 'cross-section' },
  { module: 'mast_hoops', parameter: 'protectorTiltAngle', description: 'tilt of the protector assembly plane from horizontal', datum: 'protector assembly', plane: 'vertical (Y)' },
  { module: 'cable_tray', parameter: 'cableTrayBracketSpacing', description: 'vertical spacing between cable tray support brackets on the column', datum: 'platform TOP DECK', plane: 'vertical (Y)' },
  { module: 'cable_tray', parameter: 'cableTrayDepth', description: 'cable tray side wall depth', datum: 'cable tray', plane: 'cross-section' },
  { module: 'cable_tray', parameter: 'cableTrayThickness', description: 'cable tray material thickness', datum: 'cable tray', plane: 'cross-section' },
  { module: 'cable_tray', parameter: 'cableTrayBracketWidth', description: 'support bracket bar width on edge', datum: 'cable tray bracket', plane: 'cross-section' },
  { module: 'cable_tray', parameter: 'cableTrayBracketThickness', description: 'support bracket bar thickness', datum: 'cable tray bracket', plane: 'cross-section' },
  { module: 'topmast', parameter: 'topmastFootElevationY', description: 'elevation of pyramidal lattice foot above COMP BR DECK (platform deck top)', datum: 'platform deck top', plane: 'vertical (Y)' },
  { module: 'topmast', parameter: 'topmastBaseSide', description: 'square plan side length at lattice base on platform', datum: 'platform deck top', plane: 'horizontal (XZ)' },
  { module: 'topmast', parameter: 'topmastTopSide', description: 'square plan side length at lattice top cross-beam level', datum: 'platform deck top', plane: 'horizontal (XZ)' },
  { module: 'topmast', parameter: 'topmastBraceTierCount', description: 'number of horizontal bracing belt tiers between base and top', datum: 'lattice', plane: 'vertical (Y)' },
  { module: 'topmast', parameter: 'topmastLegTubeDiameter', description: 'vertical corner post tube outer diameter', datum: 'lattice corner post', plane: 'cross-section' },
  { module: 'topmast', parameter: 'topmastBraceTubeDiameter', description: 'horizontal and diagonal brace tube outer diameter', datum: 'lattice brace', plane: 'cross-section' },
  { module: 'topmast', parameter: 'topmastTopLightBodyDia', description: 'topmast navigation light body outer diameter', datum: 'top cross-beam centre', plane: 'cross-section' },
  { module: 'topmast', parameter: 'topmastTopLightHeight', description: 'topmast navigation light body height above cross-beam', datum: 'top cross-beam', plane: 'vertical (Y)' },
  { module: 'topmast', parameter: 'topmastLadderWidth', description: 'clear width between ladder stiles inside lattice', datum: 'lattice interior', plane: 'horizontal perpendicular to ladder' },
  { module: 'topmast', parameter: 'topmastLadderRungSpacing', description: 'vertical spacing between ladder rungs inside lattice', datum: 'COMP BR DECK', plane: 'vertical (Y)' },
  { module: 'topmast', parameter: 'topmastLadderBarDiameter', description: 'ladder rung and stile bar diameter', datum: 'ladder', plane: 'cross-section' },
  { module: 'topmast', parameter: 'topmastCageHoopSpacing', description: 'vertical spacing between cage hoops on ladder', datum: 'COMP BR DECK', plane: 'vertical (Y)' },
  { module: 'topmast', parameter: 'topmastCageHoopRadius', description: 'cage hoop arc radius from ladder centreline', datum: 'ladder centreline', plane: 'cross-section' },
  { module: 'equipment', parameter: 'sBandScannerLength', description: 'S-band radar scanner length', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'sBandScannerHeight', description: 'S-band radar scanner height', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'sBandScannerDepth', description: 'S-band radar scanner depth', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'xBandScannerLength', description: 'X-band radar scanner length', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'xBandScannerHeight', description: 'X-band radar scanner height', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'xBandScannerDepth', description: 'X-band scanner depth fore-aft on platform', datum: 'platform deck top', plane: 'horizontal (XZ)' },
  { module: 'equipment', parameter: 'xBandPedestalHeight', description: 'X-band radar pedestal height from platform deck to scanner underside', datum: 'platform TOP DECK', plane: 'vertical (Y)' },
  { module: 'equipment', parameter: 'xBandPostDiameter', description: 'X-band radar pedestal diameter', datum: 'platform deck top', plane: 'cross-section' },
];
