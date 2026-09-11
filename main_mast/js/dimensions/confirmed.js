/**
 * Confirmed dimensions — SEAHORSE grotto mast.
 * All values in millimetres.
 */
const CONFIRMED = (() => {
  const COLUMN_CIRCUMFERENCE = 1660; // src: field measurement 2026-09-09 — tape around the column
  const COLUMN_DIAMETER = COLUMN_CIRCUMFERENCE / Math.PI; // derived from columnCircumference
  const COLLAR_PIN_LENGTH = 160; // src: field measurement 2026-09-09 — column surface to collar ring
  const CAGE_DIAMETER = 710; // src: field measurement 2026-09-09 — cage hoop circle at the ladder

  return {
    // --- column ---
    // src: field measurement 2026-09-09 — tape around the column
    columnCircumference: COLUMN_CIRCUMFERENCE,
    // derived from columnCircumference — the circumference is the measured value, the diameter is not
    columnDiameter: COLUMN_DIAMETER,
    // src: field measurement
    columnHeightToPlatform: 7000,

    // --- base_cone ---
    // src: field measurement — gusset base along the deck
    gussetBaseLength: 900,
    // src: field measurement — gusset sloping edge
    gussetSlopeLength: 2200,
    // src: field measurement 2026-09-09 — vertical height at the column.
    //      The earlier derivation sqrt(2200^2 - 900^2) gave 2007.5 mm; the measured value is
    //      1980 mm, a difference of 27.5 mm. The measurement governs.
    gussetHeight: 1980,
    // src: field measurement 2026-09-09 — flange plate on the gusset sloping edge,
    //      full length, T section
    gussetTopFlangeWidth: 100,
    // src: field measurement — gusset group rotation from centreline, degrees
    baseGussetAngularOffset: 45,
    // src: field measurement — U-rung steps on column in bow sector at base
    baseStepRungCount: 4,
    // src: field measurement — bow sector location of base steps relative to centreline
    baseStepSector: 'bow',
    // src: field measurement 2026-09-09 — above TOP DECK, bottom to top; spacing is not uniform
    baseStepElevations: [340, 680, 1020, 1380],
    // src: field measurement 2026-09-09 — step width across
    baseStepWidth: 320,
    // src: field measurement 2026-09-09 — column surface to the step
    baseStepReach: 200,
    // src: field measurement 2026-09-09 — downward bend at the free end
    baseStepEndDrop: 30,

    // --- platform ---
    // src: field measurement
    platformWidthAthwart: 8000,

    // Plan contour: octagon plus two wings, symmetric about the centreline.
    // src: field measurement 2026-09-09, plan sketch — short flat edge at the bow
    platformBowFlatWidth: 300,
    // src: field measurement 2026-09-09, plan sketch — short flat edge at the stern
    platformSternFlatWidth: 400,
    // src: field measurement 2026-09-09, plan sketch — bow flat out to the wing root, each side
    platformBowSlopingEdge: 2600,
    // src: field measurement 2026-09-09, plan sketch — stern flat out to the wing root, each
    //      side; not equal to the bow edge, so a single octagon diagonal no longer applies
    platformSternSlopingEdge: 2720,
    // src: field measurement 2026-09-09, plan sketch — fore-aft depth of the wing at its
    //      inboard end
    platformWingRootDepth: 1000,
    // src: field measurement 2026-09-09, plan sketch — forward edge of the wing, root to tip
    platformWingTopEdge: 1630,
    // src: field measurement 2026-09-09, plan sketch — aft edge of the wing, root to tip
    platformWingBottomEdge: 1530,
    // src: field measurement 2026-09-09, plan sketch — fore-aft depth at the outboard tip
    platformWingTipDepth: 200,

    // Oval hatch, located from the platform edges rather than from the column.
    // src: field measurement 2026-09-09 — oval hatch, straight-line dimension along the
    //      fore-aft axis; an earlier field report gave 700 mm, the later measurement gave 600 mm
    platformHatchLengthForeAft: 600,
    // src: field measurement 2026-09-09 — oval hatch, straight-line dimension athwartships
    platformHatchWidthAthwart: 400,
    // src: field measurement 2026-09-09 — forward edge of the hatch to the bow edge of the platform
    platformHatchToBowEdge: 1700,
    // src: field measurement 2026-09-09 — aft edge of the hatch to the stern edge of the platform
    platformHatchToSternEdge: 1140,
    // src: field measurement 2026-09-09 — aft face of the column to the forward edge of the
    //      platform hatch, along the centreline; established from the 160 mm ladder standoff
    //      rather than measured directly, so it is carried as provisional until confirmed
    columnToHatchClearance: 200,

    // Main gussets under the deck.
    // src: field measurement 2026-09-09
    platformGussetCount: 8,
    // src: field measurement 2026-09-09 — degrees between gussets
    platformGussetAngularSpacing: 45,
    // src: field measurement 2026-09-09 — depth at the column on the two athwartships gussets
    platformGussetDepthAthwart: 1000,
    // src: field measurement 2026-09-09 — depth at the column on the six smaller gussets
    platformGussetDepthOthers: 500,
    // src: field measurement 2026-09-09 — two each side, parallel to the centreline, crossing
    //      the athwartships gussets at their midpoint
    platformCrossGussetCount: 4,

    // Lower gussets and the tubular frame they root.
    // src: field measurement 2026-09-09 — depth at the column
    platformLowerGussetDepth: 400,
    // src: field measurement 2026-09-09 — small horizontal plate at the column
    platformLowerGussetHorizontalPlateSize: 300,
    // src: field measurement 2026-09-09 — inverted tube pyramids per main tube, largest
    //      inboard, smallest outboard
    platformFramePyramidCount: 3,

    // Aft area under the deck.
    // src: field measurement 2026-09-09 — plates flanking the hatch, running aft to the deck edge
    platformHatchSidePlateWidth: 300,
    // src: field measurement 2026-09-09 — light bars in the aft area, layout not yet established
    platformAftBarWidth: 50,

    // --- cage_ladder ---
    // src: field measurement — cage ends below platform deck underside gap
    cageLadderTopGapBelowDeck: 500,
    // src: field measurement — cage in aft sector between base gussets
    cageLadderSectorPosition: 'aft_between_gussets',
    // src: field measurement — ladder bottom above TOP DECK
    cageLadderBottomHeight: 50,
    // src: field measurement — ladder top at platform deck edge elevation
    cageLadderTopReference: 'platform_deck_edge',
    // src: field measurement — cage bottom elevation above TOP DECK
    cageLadderCageStartHeight: 2500,
    // src: field measurement — vertical cage strip count
    cageLadderVerticalStripCount: 5,
    // src: field measurement — horizontal cage hoop count
    cageLadderHoopCount: 4,
    // src: field measurement — mast collar ring count around column
    cageLadderMastCollarCount: 4,
    // src: field measurement — radial spokes on cage attachment collar ring at column
    cageCollarSpokeCount: 6,
    // src: field measurement — straight brackets from cage to column
    cageLadderMastBracketCount: 2,
    // src: field measurement 2026-09-10 — ladder stile flat bar width,
    //      measured fore-aft, normal to the ladder plane
    ladderStileWidth: 50,
    // src: field measurement 2026-09-09 — column surface to collar ring
    collarPinLength: COLLAR_PIN_LENGTH,
    // derived from collarPinLength — the pin spans column surface to ring centreline
    cageCollarSpokeLength: COLLAR_PIN_LENGTH,
    // derived from columnDiameter and collarPinLength
    cageCollarRingDiameter: COLUMN_DIAMETER + 2 * COLLAR_PIN_LENGTH,
    // src: field measurement 2026-09-09 — cage hoop circle at the ladder
    cageDiameter: CAGE_DIAMETER,
    // derived from cageDiameter
    cageHoopArcRadius: CAGE_DIAMETER / 2,
    // src: field measurement 2026-09-09 — horizontal strap from the hoop arc end forward
    //      to the ladder stile
    cageHoopStrapLength: 170,
    // src: field measurement 2026-09-09 — arc gaps between vertical strips, measured from one
    //      arc end to the other; the 320 mm gaps are the ones adjacent to the ladder
    cageStripSpacings: [320, 210, 210, 210, 210, 320],
    // src: field measurement — vertical gap from cage collar ring 1 to cage hoop 1
    cageHoop1AboveCollar1: 50,
    // src: field measurement — vertical gap from cage hoop 1 to cage hoop 2
    cageHoop2AboveHoop1: 600,
    // src: field measurement — vertical gap from cage collar ring 3 to cage hoop 3
    cageHoop3AboveCollar3: 300,
    // src: field measurement — vertical gap from platform hatch reference down to cage hoop 4
    cageHoop4BelowPlatformHatch: 200,

    // --- mast_hoops (protectors) ---
    // src: field measurement — hoops on column only, purpose not established
    mastHoopCount: 3,
    // src: field measurement — protectors project forward, toward the bow
    mastHoopDirection: 'bow',
    // src: field measurement — the centre stay points straight forward
    protectorDirection: 'bow',
    // src: field measurement — all three protectors share identical geometry; they differ only in elevation
    protectorGeometryUniform: true,
    // src: field measurement 2026-09-09 — column to the cross bar, pointing forward
    protectorCentreStayLength: 600,
    // src: field measurement — straight portion of the cross bar, centred on the stay
    protectorCrossBarStraightLength: 700,
    // src: field measurement 2026-09-09 — across the widest points
    protectorOverallWidth: 1150,
    // src: field measurement 2026-09-09 — total length of the outer bar
    protectorOuterBarLength: 2600,
    // src: field measurement 2026-09-09 — chord between the two weld points on the column
    protectorWeldSpacing: 400,

    // --- light_tiers ---
    // src: field measurement — bracket rotation from the athwartships axis toward the bow, degrees
    lightBracketForwardAngle: 35,
    // src: field measurement 2026-09-09 — column to the vertical strap
    bracketAngleLength: 380,
    // src: field measurement 2026-09-09 — tape around the horizontal round tube
    bracketMainTubeCircumference: 260,
    // derived from bracketMainTubeCircumference
    bracketMainTubeDiameter: 260 / Math.PI,
    // src: field measurement 2026-09-09 — diagonal tube from the column
    bracketBraceLength: 450,
    // src: field measurement 2026-09-09 — tape around the diagonal brace tube
    bracketBraceCircumference: 150,
    // derived from bracketBraceCircumference
    bracketBraceDiameter: 150 / Math.PI,
    // src: field measurement 2026-09-09 — full vertical height of the flat strap
    bracketStrapTotalHeight: 520,
    // src: field measurement 2026-09-09 — strap height above the horizontal tube surface
    bracketStrapAboveTube: 210,
    // src: field measurement 2026-09-09 — strap height below the horizontal tube surface
    bracketStrapBelowTube: 230,
    // src: field measurement 2026-09-09 — vertical flat strap width
    bracketStrapWidth: 60,
    // src: field measurement 2026-09-09 — vertical flat strap thickness
    bracketStrapThickness: 15,
    // src: field measurement 2026-09-09 — horizontal return at each end of the strap
    bracketStrapReturnLength: 140,
    // src: field measurement 2026-09-09 — square lantern plate side
    bracketPlateSize: 160,
    // src: field measurement — side of the additional bracket with no lanterns fitted
    unusedBracketSide: 'port',
    // src: field measurement 2026-09-09 — tape around the main horizontal tube
    unusedBracketMainTubeCircumference: 260,
    // derived from unusedBracketMainTubeCircumference
    unusedBracketMainTubeDiameter: 260 / Math.PI,
    // src: field measurement 2026-09-09 — column wall to cross tube
    unusedBracketMainTubeLength: 650,
    // src: field measurement 2026-09-09 — vertical tube at the outboard end
    unusedBracketCrossTubeLength: 280,
    // src: field measurement 2026-09-09 — diagonal support tube
    unusedBracketBraceLength: 460,
    // src: field measurement 2026-09-09 — tape around the diagonal support tube
    unusedBracketBraceCircumference: 150,
    // derived from unusedBracketBraceCircumference
    unusedBracketBraceDiameter: 150 / Math.PI,
    // src: field measurement 2026-09-09 — steel disc at each cross tube end
    unusedBracketDiscDiameter: 180,
    // src: field measurement — brace starts at the midpoint of the main tube, not at its outboard end
    unusedBracketBraceOrigin: 'main_tube_midpoint',
    // src: field measurement — discs cap the cross tube ends; the tube does not pass through them
    unusedBracketDiscMounting: 'end_face',

    // --- column attachment elevations, above TOP DECK ---
    // src: field measurement 2026-09-09 — above TOP DECK
    protectorElevations: [2000, 3200, 4200],
    // src: field measurement 2026-09-09 — above TOP DECK
    collarRingElevations: [2200, 3200, 4100, 5100],
    // src: field measurement 2026-09-09 — collar ring and protector form a single combined
    //      assembly at this elevation
    combinedCollarProtectorElevation: 3200,
    // src: field measurement — vertical gap from collar ring 1 to unused port bracket
    unusedBracketAboveCollar1: 300,
    // src: field measurement 2026-09-10 — cage collar ring 1 up to the centre of the
    //      bracket horizontal tube
    bracketPair1AboveCollar1: 1300,
    // src: field measurement 2026-09-10 — cage collar ring 1 up to the centre of the
    //      bracket horizontal tube
    bracketPair2AboveCollar1: 2300,

    // --- cable_tray ---
    // src: field measurement 2026-09-09 — deck to the bottom of the tray
    cableTrayBottomElevation: 900,
    // src: field measurement 2026-09-09 — tray width
    cableTrayWidth: 250,
    // src: field measurement 2026-09-09 — points straight to starboard, horizontal
    cableTrayBracket1Length: 180,
    // src: field measurement 2026-09-09 — rotated aft of bracket 1
    cableTrayBracket2Length: 200,
    // src: field measurement 2026-09-09 — degrees aft from athwartships
    cableTrayBracket2AngleAft: 30,
    // src: field measurement 2026-09-09 — the tray runs all the way up to the platform
    cableTrayTopReference: 'platform',

    // --- overall / equipment ---
    // src: field measurement — from TOP DECK (COMP BR DECK) to top of lattice frame,
    //      including column trunk and platform deck plate in the vertical span
    mastOverallHeight: 10000,
    // src: field measurement
    sBandRadarHeightAboveDeck: 1900,
    // src: field measurement
    xBandRadarHeightAboveDeck: 2100,

    // src: 20-000061-01, section A-A
    antennaFoundationPlateSize: 550,
    antennaFoundationPlateThickness: 12,
    antennaFoundationBoltSquare: 460,
    antennaFoundationBoltHoleDia: 22,
    // src: 20-000061-01, main view
    antennaFoundationConeHeight: 889,
    antennaFoundationOverallHeight: 1720,

    // --- antenna_supports (drawing 20-000047-01) ---
    latticeProfileWidth: 60, // src: 20-000047-01, parts list
    latticeProfileDepth: 60, // src: 20-000047-01, parts list
    latticeProfileWall: 4, // src: 20-000047-01, parts list
    latticeProfileMaterial: '304L', // src: 20-000047-01, parts list
    mastPoleMaterial: 'ST-37', // src: 20-000047-01, drawing note
    // src: 20-000047-01, section E-E
    antennaYardOverallHeight: 3180,
    // src: 20-000047-01, section E-E
    antennaYardLowerNodeHeight: 2110,
    // src: 20-000047-01, main view / section D-D
    antennaYardLength: 3500,
    // src: 20-000047-01, section A-A [VERIFY]
    antennaYardFootTriangleSide: 1000,
  };
})();
