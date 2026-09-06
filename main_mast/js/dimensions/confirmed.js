/**
 * Confirmed dimensions — SEAHORSE grotto mast.
 * All values in millimetres.
 */
const CONFIRMED = (() => {
  const GUSSET_BASE_LENGTH = 900; // src: field measurement
  const GUSSET_SLOPE_LENGTH = 2200; // src: field measurement

  return {
    // src: field measurement
    columnDiameter: 500,
    columnHeightToPlatform: 7000,
    gussetBaseLength: GUSSET_BASE_LENGTH,
    gussetSlopeLength: GUSSET_SLOPE_LENGTH,
    // derived from field measurements
    gussetHeight: Math.sqrt(
      GUSSET_SLOPE_LENGTH * GUSSET_SLOPE_LENGTH - GUSSET_BASE_LENGTH * GUSSET_BASE_LENGTH
    ),
    // src: field measurement — gusset group rotation from centreline, degrees
    baseGussetAngularOffset: 45,
    // src: field measurement — U-rung steps on column in bow sector at base
    baseStepRungCount: 4,
    // src: field measurement — bow sector location of base steps relative to centreline
    baseStepSector: 'bow',
    platformWidthAthwart: 8000,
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
    // src: field measurement — hoops on column only, purpose not established
    mastHoopCount: 3,
    // src: field measurement — protectors project forward, toward the bow
    mastHoopDirection: 'bow',
    // src: field measurement — column wall to the cross bar, straight, pointing forward
    protectorCentreStayLength: 500,
    // src: field measurement — straight portion of the cross bar, centred on the stay
    protectorCrossBarStraightLength: 700,
    // src: field measurement — the centre stay points straight forward
    protectorDirection: 'bow',
    // src: field measurement — all three protectors share identical geometry; they differ only in elevation
    protectorGeometryUniform: true,
    // src: field measurement — vertical gap from gusset top to 1st protector
    protector1AboveGussetTop: 200,
    // src: field measurement — vertical gap from protector 1 to collar ring 1
    collar1AboveProtector1: 300,
    // src: field measurement — vertical gap from collar ring 1 to unused port bracket
    unusedBracketAboveCollar1: 300,
    // src: field measurement — vertical gap from unused bracket to collar ring 2
    collar2AboveUnusedBracket: 1300,
    // src: field measurement — vertical gap from collar ring 2 to protector 2
    protector2AboveCollar2: 50,
    // src: field measurement — vertical gap from protector 2 to light bracket pair 1
    bracketPair1AboveProtector2: 30,
    // src: field measurement — vertical gap from bracket pair 1 to collar ring 3
    collar3AboveBracketPair1: 900,
    // src: field measurement — vertical gap from collar ring 3 to protector 3
    protector3AboveCollar3: 200,
    // src: field measurement — vertical gap from protector 3 to light bracket pair 2
    bracketPair2AboveProtector3: 200,
    // src: field measurement — vertical gap from bracket pair 2 to collar ring 4
    collar4AboveBracketPair2: 800,
    // src: field measurement — steel plates connecting the collar rings to the ladder stiles
    cageLadderConnectingPlateThickness: 30,
    // src: field measurement — steel strap from the aft end of a cage hoop arc forward to the ladder stile
    cageHoopStrapLength: 100,
    // src: field measurement — vertical gap from cage collar ring 1 to cage hoop 1
    cageHoop1AboveCollar1: 50,
    // src: field measurement — vertical gap from cage hoop 1 to cage hoop 2
    cageHoop2AboveHoop1: 600,
    // src: field measurement — vertical gap from cage collar ring 3 to cage hoop 3
    cageHoop3AboveCollar3: 300,
    // src: field measurement — vertical gap from platform hatch reference down to cage hoop 4
    cageHoop4BelowPlatformHatch: 200,
    // src: field measurement — side of the additional bracket with no lanterns fitted
    unusedBracketSide: 'port',
    // src: field measurement — bracket rotation from the athwartships axis toward the bow, degrees
    lightBracketForwardAngle: 35,
    // src: field measurement — vertical flat strap width, 30-40 mm
    bracketStrapWidth: 35,
    // src: field measurement — square lantern plate side
    bracketPlateSize: 100,
    // src: field measurement — diagonal brace angle to the horizontal angle section, degrees
    bracketBraceAngle: 45,
    // src: field measurement — main horizontal tube outside diameter on unused port bracket
    unusedBracketMainTubeDiameter: 50,
    // src: field measurement — column wall to cross tube on unused port bracket
    unusedBracketMainTubeLength: 1000,
    // src: field measurement — vertical cross tube, welded at midpoint on unused port bracket
    unusedBracketCrossTubeLength: 300,
    // src: field measurement — diagonal brace angle, downward to column on unused port bracket
    unusedBracketBraceAngle: 45,
    // src: field measurement — brace starts at the midpoint of the main tube, not at its outboard end
    unusedBracketBraceOrigin: 'main_tube_midpoint',
    // src: field measurement — discs cap the cross tube ends; the tube does not pass through them
    unusedBracketDiscMounting: 'end_face',
    // src: field measurement — oval hatch in deck, major axis
    platformHatchMajorAxis: 700,
    // src: field measurement — from TOP DECK (COMP BR DECK) to top of lattice frame,
    //      including column trunk and platform deck plate in the vertical span
    mastOverallHeight: 10000,
    sBandRadarHeightAboveDeck: 1900,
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
