/**
 * Draft dimensions — ONLY place for unconfirmed numeric values.
 * Each entry requires // DRAFT: with measurement task text.
 */
const DRAFT = {
  // --- base_cone ---
  gussetPlateThickness: 10, // DRAFT: gusset plate thickness, datum gusset plate cross-section
  baseStepLowestElevation: 450, // DRAFT: lowest base step centre elevation, datum platform TOP DECK vertical Y
  baseStepVerticalSpacing: 420, // DRAFT: vertical spacing between base steps, datum platform TOP DECK vertical Y
  baseStepReach: 320, // DRAFT: horizontal reach of base step tread from column outer surface, datum column surface at bow sector
  baseStepWidth: 280, // DRAFT: base step tread width along column arc, datum column surface at bow sector
  baseStepBarDiameter: 22, // DRAFT: base step bar diameter, datum step bar cross-section

  // --- platform ---
  platformDeckThickness: 120, // DRAFT: chequer deck plate thickness, datum platform TOP DECK, vertical downward
  platformOctagonFlatSideBow: 2400, // DRAFT: bow flat edge length of octagon plan, datum column centreline, horizontal X at max Z
  platformOctagonFlatSideStern: 3000, // DRAFT: stern flat edge length of octagon plan, datum column centreline, horizontal X at min Z
  platformOctagonFlatSideWing: 2200, // DRAFT: starboard/port wing flat edge length, datum column centreline, vertical Z at max |X|
  platformSpanForeAft: 4400, // DRAFT: overall fore-aft span of octagon plan, datum column centreline, horizontal Z
  platformSupportConeDropBelowDeck: 850, // DRAFT: support pyramid height from platform bottom at column to deck underside, datum COMP BR DECK vertical Y
  platformSupportConeBaseWidth: 1200, // DRAFT: support pyramid plan width at column at platform bottom, datum column centreline, horizontal XZ
  platformPerimeterBraceTubeDia: 48, // DRAFT: perimeter tube brace outer diameter under deck edge, datum platform deck underside
  platformRadialRibThickness: 12, // DRAFT: radial rib plate thickness under deck, datum rib cross-section
  platformRailingHeight: 1000, // DRAFT: railing height above platform TOP DECK, datum platform TOP DECK vertical Y
  platformRailingPostDia: 40, // DRAFT: railing post tube outer diameter, datum railing post cross-section
  platformRailingPostSpacing: 1200, // DRAFT: railing post spacing along deck perimeter, datum deck edge plan
  platformRailingRailCount: 2, // DRAFT: number of horizontal railing tubes above TOP DECK (CONFIRM ON SITE: third rail)
  platformHatchMinorAxis: 420, // DRAFT: oval deck hatch minor axis, datum column centreline, horizontal plan (CONFIRM ON SITE: orientation)
  platformHatchCenterX: 0, // DRAFT: oval hatch centre X from column axis, datum column centreline, horizontal X
  platformHatchCenterZ: -1600, // DRAFT: oval hatch centre Z from column axis, datum column centreline, horizontal Z (CONFIRM ON SITE: position)
  platformColumnGuardRingDia: 800, // DRAFT: column guard ring outer diameter on deck (separate from ladder cage), datum column centreline, horizontal XZ
  platformColumnGuardRingHeight: 100, // DRAFT: column guard ring height above TOP DECK, datum platform TOP DECK vertical Y

  // --- light_tiers ---
  lanternBodyDia: 130, // DRAFT: DHR70 lantern body outer diameter from datasheet
  lanternBodyHeight: 160, // DRAFT: DHR70 lantern body height from datasheet
  bracketAngleLegSize: 50, // DRAFT: angle profile leg dimension, datum light bracket horizontal angle
  bracketAngleThickness: 6, // DRAFT: angle profile material thickness, datum light bracket horizontal angle
  bracketAngleLength: 450, // DRAFT: column wall to vertical strap, horizontal outboard reach
  bracketStrapThickness: 6, // DRAFT: flat strap material thickness, datum light bracket vertical strap
  bracketStrapHeight: 700, // DRAFT: vertical distance between the two lantern plate centres
  bracketStrapReturnLength: 230, // DRAFT: bent-out horizontal return at each end of the vertical strap; increased by 150 mm on field observation, still needs measuring
  bracketPlateThickness: 10, // DRAFT: square lantern plate thickness
  bracketBraceTubeDiameter: 33.4, // DRAFT: one inch nominal round tube on lantern bracket diagonal brace
  unusedBracketDiscDiameter: 175, // DRAFT: flat round disc diameter at cross tube ends, 150-200 mm, needs measuring
  unusedBracketDiscThickness: 8, // DRAFT: flat round disc thickness on unused port bracket
  unusedBracketBraceTubeDiameter: 33.4, // DRAFT: one inch nominal round tube on unused bracket diagonal brace

  // --- cage_ladder ---
  ladderWidth: 400, // DRAFT: clear distance between ladder stiles, datum ladder centreline, horizontal perpendicular to ladder plane
  ladderRungSpacing: 300, // DRAFT: vertical spacing between ladder rungs, datum COMP BR DECK vertical Y
  ladderStileWidth: 22, // DRAFT: stile strip width normal to ladder plane, datum stile cross-section fore-aft
  ladderStileThickness: 6, // DRAFT: stile strip thickness on edge, datum stile cross-section athwart
  ladderRungSize: 22, // DRAFT: square rung bar side length, datum rung cross-section
  cageLadderWallGap: 80, // DRAFT: clearance from column aft wall to ladder back face, datum column surface aft sector
  cageCollarRingDiameter: 774, // DRAFT: collar ring centreline diameter on column; provisional, halved from prior stile-reach ring ~1061 mm
  cageCollarSpokeLength: 137, // DRAFT: radial spoke length from column surface to collar ring centreline; provisional, halved from prior ~274 mm
  cageCollarConnectingPlateWidth: 80, // DRAFT: connecting plate width athwartships; provisional
  cageCollarConnectingPlateLength: 120, // DRAFT: connecting plate length fore-aft from collar ring outer edge to stile bow face; provisional
  cageHoopArcRadius: 479, // DRAFT: cage hoop open-arc centreline radius from column axis; provisional, matches load-path geometry
  cageLadderHoopStripWidth: 40, // DRAFT: horizontal hoop strip width, datum hoop cross-section
  cageLadderHoopStripThickness: 6, // DRAFT: horizontal hoop strip thickness, datum hoop cross-section
  cageVerticalStripWidth: 35, // DRAFT: measure flat bar width on cage vertical strip
  cageVerticalStripThickness: 6, // DRAFT: measure flat bar thickness on cage vertical strip
  cageLadderBracketLength: 280, // DRAFT: mast bracket radial length from column surface to cage, datum column centreline horizontal radial
  cageLadderBracketWidth: 40, // DRAFT: mast bracket strip width, datum bracket cross-section
  cageLadderBracketThickness: 6, // DRAFT: mast bracket strip thickness, datum bracket cross-section
  cageCollarSpokeDiameter: 22, // DRAFT: radial spoke bar diameter on cage attachment collar ring, datum spoke cross-section

  // --- mast_hoops ---
  protectorCentreStayLength: 300, // DRAFT: column wall to cross bar along centre stay; original confirmed 500 mm produced a pointed plan shape — needs re-measuring
  protectorBarDiameter: 32, // DRAFT: round bar diameter on protector centre stay and cross bar, needs measuring
  protectorCurveControlDistance: 200, // DRAFT: plan offset from cross bar end to quadratic curve control point; increase for rounder swept ends — needs re-measuring
  protectorTiltAngle: 3, // DRAFT: tilt of the protector assembly plane from horizontal, degrees

  // --- topmast (photo / field measurement only) ---
  topmastFootElevationY: 7970, // DRAFT: elevation of pyramidal lattice foot above COMP BR DECK (platform TOP DECK)
  topmastFootOffsetX: 0, // DRAFT: lattice centre offset X from column axis on platform
  topmastFootOffsetZ: 0, // DRAFT: lattice centre offset Z from column axis on platform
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
  antennaFoundationPosX: 0, // DRAFT: antenna foundation node X on platform
  antennaFoundationPosY: 7970, // DRAFT: antenna foundation node Y on platform TOP DECK
  antennaFoundationPosZ: 800, // DRAFT: antenna foundation node Z on platform
  sBandScannerLength: 3040, // DRAFT: S-band radar scanner length
  sBandScannerHeight: 80, // DRAFT: S-band radar scanner height
  sBandScannerDepth: 140, // DRAFT: S-band radar scanner depth
  sBandPositionX: -2400, // DRAFT: S-band radar X on platform from column axis
  sBandPositionZ: 0, // DRAFT: S-band radar Z on platform from column axis
  xBandScannerLength: 2310, // DRAFT: X-band radar scanner length
  xBandScannerHeight: 60, // DRAFT: X-band radar scanner height
  xBandScannerDepth: 120, // DRAFT: measure X-band scanner depth fore-aft on platform
  xBandPedestalHeight: 1302, // DRAFT: measure X-band radar pedestal height from platform deck to scanner underside
  xBandPostDiameter: 220, // DRAFT: X-band radar pedestal diameter
  xBandPositionX: 2400, // DRAFT: X-band radar X on platform from column axis
  xBandPositionZ: 0, // DRAFT: X-band radar Z on platform from column axis
  gpsGpa016PosX: -1200, // DRAFT: Furuno GPA-016 mount X from column axis
  gpsGpa016PosY: 7970, // DRAFT: Furuno GPA-016 mount Y on platform TOP DECK
  gpsGpa016PosZ: 600, // DRAFT: Furuno GPA-016 mount Z from column axis
  gpsGr8PosX: 1200, // DRAFT: Furuno GR-8 mount X from column axis
  gpsGr8PosY: 7970, // DRAFT: Furuno GR-8 mount Y on platform TOP DECK
  gpsGr8PosZ: 600, // DRAFT: Furuno GR-8 mount Z from column axis
  navtexPosX: -800, // DRAFT: NAVTEX whip mount X from column axis
  navtexPosY: 7970, // DRAFT: NAVTEX whip mount Y on platform TOP DECK
  navtexPosZ: -400, // DRAFT: NAVTEX whip mount Z from column axis
  procomPosX: 800, // DRAFT: PROCOM whip mount X from column axis
  procomPosY: 7970, // DRAFT: PROCOM whip mount Y on platform TOP DECK
  procomPosZ: -400, // DRAFT: PROCOM whip mount Z from column axis
};

/**
 * Auto registry for missing.js — one row per DRAFT constant.
 * @type {Array<{module: string, parameter: string, description: string, datum: string, plane: string}>}
 */
const DRAFT_REGISTRY = [
  { module: 'base_cone', parameter: 'gussetPlateThickness', description: 'gusset plate thickness at column foot', datum: 'gusset plate', plane: 'cross-section' },
  { module: 'base_cone', parameter: 'baseStepLowestElevation', description: 'lowest base step centre elevation', datum: 'platform TOP DECK', plane: 'vertical (Y)' },
  { module: 'base_cone', parameter: 'baseStepVerticalSpacing', description: 'vertical spacing between base steps on column', datum: 'platform TOP DECK', plane: 'vertical (Y)' },
  { module: 'base_cone', parameter: 'baseStepReach', description: 'horizontal reach of base step tread from column surface', datum: 'platform TOP DECK', plane: 'horizontal at bow sector' },
  { module: 'base_cone', parameter: 'baseStepWidth', description: 'base step tread width along column arc', datum: 'platform TOP DECK', plane: 'horizontal at bow sector' },
  { module: 'base_cone', parameter: 'baseStepBarDiameter', description: 'base step bar diameter', datum: 'platform TOP DECK', plane: 'cross-section' },
  { module: 'platform', parameter: 'platformDeckThickness', description: 'chequer deck plate thickness from TOP DECK downward', datum: 'platform TOP DECK', plane: 'vertical (Y)' },
  { module: 'platform', parameter: 'platformOctagonFlatSideBow', description: 'bow flat edge length of octagon plan', datum: 'column centreline', plane: 'horizontal (XZ)' },
  { module: 'platform', parameter: 'platformOctagonFlatSideStern', description: 'stern flat edge length of octagon plan', datum: 'column centreline', plane: 'horizontal (XZ)' },
  { module: 'platform', parameter: 'platformOctagonFlatSideWing', description: 'starboard/port wing flat edge length', datum: 'column centreline', plane: 'horizontal (XZ)' },
  { module: 'platform', parameter: 'platformSpanForeAft', description: 'overall fore-aft span of octagon plan', datum: 'column centreline', plane: 'horizontal (XZ), Z axis' },
  { module: 'platform', parameter: 'platformSupportConeDropBelowDeck', description: 'support pyramid height from platform bottom at column to deck underside', datum: 'COMP BR DECK', plane: 'vertical (Y)' },
  { module: 'platform', parameter: 'platformSupportConeBaseWidth', description: 'support pyramid plan width at column at platform bottom', datum: 'column centreline', plane: 'horizontal (XZ)' },
  { module: 'platform', parameter: 'platformPerimeterBraceTubeDia', description: 'perimeter tube brace outer diameter under deck edge', datum: 'platform deck underside', plane: 'cross-section' },
  { module: 'platform', parameter: 'platformRadialRibThickness', description: 'radial rib plate thickness under deck', datum: 'radial rib', plane: 'cross-section' },
  { module: 'platform', parameter: 'platformRailingHeight', description: 'railing height above platform TOP DECK', datum: 'platform TOP DECK', plane: 'vertical (Y)' },
  { module: 'platform', parameter: 'platformRailingPostDia', description: 'railing post tube outer diameter', datum: 'railing post', plane: 'cross-section' },
  { module: 'platform', parameter: 'platformRailingPostSpacing', description: 'railing post spacing along deck perimeter', datum: 'deck edge', plane: 'plan' },
  { module: 'platform', parameter: 'platformRailingRailCount', description: 'number of horizontal railing tubes above TOP DECK', datum: 'platform TOP DECK', plane: 'vertical (Y)' },
  { module: 'platform', parameter: 'platformHatchMinorAxis', description: 'oval deck hatch minor axis (CONFIRM ON SITE: orientation)', datum: 'column centreline', plane: 'horizontal (XZ)' },
  { module: 'platform', parameter: 'platformHatchCenterX', description: 'oval hatch centre X from column axis', datum: 'column centreline', plane: 'horizontal (XZ)' },
  { module: 'platform', parameter: 'platformHatchCenterZ', description: 'oval hatch centre Z from column axis (CONFIRM ON SITE: position)', datum: 'column centreline', plane: 'horizontal (XZ)' },
  { module: 'platform', parameter: 'platformColumnGuardRingDia', description: 'column guard ring outer diameter on deck', datum: 'column centreline', plane: 'horizontal (XZ)' },
  { module: 'platform', parameter: 'platformColumnGuardRingHeight', description: 'column guard ring height above TOP DECK', datum: 'platform TOP DECK', plane: 'vertical (Y)' },
  { module: 'light_tiers', parameter: 'lanternBodyDia', description: 'DHR70 lantern body outer diameter from datasheet', datum: 'Den Haan Rotterdam DHR70', plane: 'catalogue' },
  { module: 'light_tiers', parameter: 'lanternBodyHeight', description: 'DHR70 lantern body height from datasheet', datum: 'Den Haan Rotterdam DHR70', plane: 'catalogue' },
  { module: 'light_tiers', parameter: 'bracketAngleLegSize', description: 'angle profile leg dimension on horizontal bracket member', datum: 'light bracket horizontal angle', plane: 'cross-section' },
  { module: 'light_tiers', parameter: 'bracketAngleThickness', description: 'angle profile material thickness on horizontal bracket member', datum: 'light bracket horizontal angle', plane: 'cross-section' },
  { module: 'light_tiers', parameter: 'bracketAngleLength', description: 'horizontal reach from column wall to vertical strap', datum: 'column surface', plane: 'horizontal plan' },
  { module: 'light_tiers', parameter: 'bracketStrapThickness', description: 'flat strap material thickness on vertical bracket member', datum: 'light bracket vertical strap', plane: 'cross-section' },
  { module: 'light_tiers', parameter: 'bracketStrapHeight', description: 'vertical distance between the two lantern plate centres', datum: 'light bracket vertical strap', plane: 'vertical (Y)' },
  { module: 'light_tiers', parameter: 'bracketStrapReturnLength', description: 'bent-out horizontal return at each end of the vertical strap', datum: 'light bracket vertical strap', plane: 'horizontal plan' },
  { module: 'light_tiers', parameter: 'bracketPlateThickness', description: 'square lantern plate thickness', datum: 'lantern mounting plate', plane: 'cross-section' },
  { module: 'light_tiers', parameter: 'bracketBraceTubeDiameter', description: 'one inch nominal round tube outside diameter on lantern bracket diagonal brace', datum: 'light bracket diagonal brace', plane: 'cross-section' },
  { module: 'light_tiers', parameter: 'unusedBracketDiscDiameter', description: 'flat round disc diameter at cross tube ends on unused port bracket (150-200 mm, needs measuring)', datum: 'unused port bracket cross tube end', plane: 'cross-section' },
  { module: 'light_tiers', parameter: 'unusedBracketDiscThickness', description: 'flat round disc thickness on unused port bracket', datum: 'unused port bracket disc', plane: 'cross-section' },
  { module: 'light_tiers', parameter: 'unusedBracketBraceTubeDiameter', description: 'one inch nominal round tube on unused port bracket diagonal brace', datum: 'unused port bracket diagonal brace', plane: 'cross-section' },
  { module: 'cage_ladder', parameter: 'ladderWidth', description: 'clear distance between ladder stiles', datum: 'ladder centreline', plane: 'horizontal perpendicular to ladder' },
  { module: 'cage_ladder', parameter: 'ladderRungSpacing', description: 'vertical spacing between ladder rungs', datum: 'COMP BR DECK', plane: 'vertical (Y)' },
  { module: 'cage_ladder', parameter: 'ladderStileWidth', description: 'stile strip width normal to ladder plane', datum: 'stile cross-section', plane: 'fore-aft' },
  { module: 'cage_ladder', parameter: 'ladderStileThickness', description: 'stile strip thickness on edge', datum: 'stile cross-section', plane: 'athwart' },
  { module: 'cage_ladder', parameter: 'ladderRungSize', description: 'square rung bar side length', datum: 'rung cross-section', plane: 'cross-section' },
  { module: 'cage_ladder', parameter: 'cageLadderWallGap', description: 'clearance from column aft wall to ladder back face', datum: 'column surface aft sector', plane: 'horizontal (XZ)' },
  { module: 'cage_ladder', parameter: 'cageCollarRingDiameter', description: 'collar ring centreline diameter on column (provisional halved value)', datum: 'column centreline', plane: 'horizontal (XZ)' },
  { module: 'cage_ladder', parameter: 'cageCollarSpokeLength', description: 'radial spoke length from column surface to collar ring centreline (provisional halved value)', datum: 'column surface', plane: 'horizontal radial' },
  { module: 'cage_ladder', parameter: 'cageCollarConnectingPlateWidth', description: 'connecting plate width athwartships between collar ring and stile', datum: 'collar connecting plate', plane: 'cross-section' },
  { module: 'cage_ladder', parameter: 'cageCollarConnectingPlateLength', description: 'connecting plate length fore-aft from collar ring outer edge to stile bow face', datum: 'collar connecting plate', plane: 'horizontal (XZ)' },
  { module: 'cage_ladder', parameter: 'cageHoopArcRadius', description: 'cage hoop open-arc centreline radius from column axis', datum: 'column centreline', plane: 'horizontal (XZ)' },
  { module: 'cage_ladder', parameter: 'cageLadderHoopStripWidth', description: 'horizontal hoop strip width', datum: 'cage hoop', plane: 'cross-section' },
  { module: 'cage_ladder', parameter: 'cageLadderHoopStripThickness', description: 'horizontal hoop strip thickness', datum: 'cage hoop', plane: 'cross-section' },
  { module: 'cage_ladder', parameter: 'cageVerticalStripWidth', description: 'flat bar width on cage vertical strip', datum: 'cage vertical strip', plane: 'cross-section' },
  { module: 'cage_ladder', parameter: 'cageVerticalStripThickness', description: 'flat bar thickness on cage vertical strip', datum: 'cage vertical strip', plane: 'cross-section' },
  { module: 'cage_ladder', parameter: 'cageLadderBracketLength', description: 'mast bracket radial length from column to cage', datum: 'column centreline', plane: 'horizontal radial' },
  { module: 'cage_ladder', parameter: 'cageLadderBracketWidth', description: 'mast bracket strip width', datum: 'mast bracket', plane: 'cross-section' },
  { module: 'cage_ladder', parameter: 'cageLadderBracketThickness', description: 'mast bracket strip thickness', datum: 'mast bracket', plane: 'cross-section' },
  { module: 'cage_ladder', parameter: 'cageCollarSpokeDiameter', description: 'radial spoke bar diameter on cage attachment collar ring', datum: 'collar spoke', plane: 'cross-section' },
  { module: 'mast_hoops', parameter: 'protectorCentreStayLength', description: 'column wall to cross bar along centre stay', datum: 'protector centre stay', plane: 'horizontal plan' },
  { module: 'mast_hoops', parameter: 'protectorBarDiameter', description: 'round bar diameter on protector centre stay and cross bar, needs measuring', datum: 'protector bar', plane: 'cross-section' },
  { module: 'mast_hoops', parameter: 'protectorCurveControlDistance', description: 'plan offset from cross bar end to quadratic curve control point', datum: 'protector cross bar curved end', plane: 'horizontal plan' },
  { module: 'mast_hoops', parameter: 'protectorTiltAngle', description: 'tilt of the protector assembly plane from horizontal', datum: 'protector assembly', plane: 'vertical (Y)' },
  { module: 'topmast', parameter: 'topmastFootElevationY', description: 'elevation of pyramidal lattice foot above COMP BR DECK (platform deck top)', datum: 'platform deck top', plane: 'vertical (Y)' },
  { module: 'topmast', parameter: 'topmastFootOffsetX', description: 'lattice centre offset X from column axis on platform', datum: 'column centreline', plane: 'horizontal (XZ)' },
  { module: 'topmast', parameter: 'topmastFootOffsetZ', description: 'lattice centre offset Z from column axis on platform', datum: 'column centreline', plane: 'horizontal (XZ)' },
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
  { module: 'equipment', parameter: 'antennaFoundationPosX', description: 'antenna foundation node X on platform', datum: 'column centreline', plane: 'horizontal (XZ)' },
  { module: 'equipment', parameter: 'antennaFoundationPosY', description: 'antenna foundation node Y on platform top', datum: 'COMP BR DECK', plane: 'vertical (Y)' },
  { module: 'equipment', parameter: 'antennaFoundationPosZ', description: 'antenna foundation node Z on platform', datum: 'column centreline', plane: 'horizontal (XZ)' },
  { module: 'equipment', parameter: 'sBandScannerLength', description: 'S-band radar scanner length', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'sBandScannerHeight', description: 'S-band radar scanner height', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'sBandScannerDepth', description: 'S-band radar scanner depth', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'sBandPositionX', description: 'S-band radar X on platform from column axis', datum: 'column centreline', plane: 'horizontal (XZ)' },
  { module: 'equipment', parameter: 'sBandPositionZ', description: 'S-band radar Z on platform from column axis', datum: 'column centreline', plane: 'horizontal (XZ)' },
  { module: 'equipment', parameter: 'xBandScannerLength', description: 'X-band radar scanner length', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'xBandScannerHeight', description: 'X-band radar scanner height', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'xBandScannerDepth', description: 'X-band scanner depth fore-aft on platform', datum: 'platform deck top', plane: 'horizontal (XZ)' },
  { module: 'equipment', parameter: 'xBandPedestalHeight', description: 'X-band radar pedestal height from platform deck to scanner underside', datum: 'platform TOP DECK', plane: 'vertical (Y)' },
  { module: 'equipment', parameter: 'xBandPostDiameter', description: 'X-band radar pedestal diameter', datum: 'platform deck top', plane: 'cross-section' },
  { module: 'equipment', parameter: 'xBandPositionX', description: 'X-band radar X on platform from column axis', datum: 'column centreline', plane: 'horizontal (XZ)' },
  { module: 'equipment', parameter: 'xBandPositionZ', description: 'X-band radar Z on platform from column axis', datum: 'column centreline', plane: 'horizontal (XZ)' },
  { module: 'equipment', parameter: 'gpsGpa016PosX', description: 'Furuno GPA-016 mount X from column axis', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'gpsGpa016PosY', description: 'Furuno GPA-016 mount Y on platform top', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'gpsGpa016PosZ', description: 'Furuno GPA-016 mount Z from column axis', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'gpsGr8PosX', description: 'Furuno GR-8 mount X from column axis', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'gpsGr8PosY', description: 'Furuno GR-8 mount Y on platform top', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'gpsGr8PosZ', description: 'Furuno GR-8 mount Z from column axis', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'navtexPosX', description: 'NAVTEX whip mount X from column axis', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'navtexPosY', description: 'NAVTEX whip mount Y on platform top', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'navtexPosZ', description: 'NAVTEX whip mount Z from column axis', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'procomPosX', description: 'PROCOM whip mount X from column axis', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'procomPosY', description: 'PROCOM whip mount Y on platform top', datum: 'platform deck top', plane: 'XYZ' },
  { module: 'equipment', parameter: 'procomPosZ', description: 'PROCOM whip mount Z from column axis', datum: 'platform deck top', plane: 'XYZ' },
];
