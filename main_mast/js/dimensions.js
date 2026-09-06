/**
 * Main mast dimensions from annotated field photos (modified mast).
 * All values in metres. Millimetre-level precision is ignored.
 *
 * Measured (photos):
 *   Screenshot_1 / 024212 — base: column 0.5, each gusset 0.9, slope 2.2
 *   024427 / 024540     — overall height 10, platform width 8 (4 + 4)
 *   024935              — column diameter 0.5
 *   025429              — deck to platform underside 7
 *   023859              — S-band radar deck-to-scanner 1.9
 *   024056              — X-band radar deck-to-scanner 2.1
 *   025221 / 025124     — top lattice height 3, triangular base side 1
 *
 * Derived values are computed from the measured ones (Pythagoras, sums).
 */
const MAST_DIM = (() => {
  const COLUMN_DIA = 0.5;
  const GUSSET_BASE = 0.9;
  const GUSSET_SLOPE = 2.2;
  const GUSSET_HEIGHT = Math.sqrt(GUSSET_SLOPE * GUSSET_SLOPE - GUSSET_BASE * GUSSET_BASE);
  const COLUMN_RADIUS = COLUMN_DIA / 2;
  const COLUMN_TO_PLATFORM = 7.0;
  const PLATFORM_WIDTH = 8.0;
  const TOTAL_HEIGHT = 10.0;
  const LATTICE_HEIGHT = 3.0;
  const LATTICE_BASE = 1.0;
  const PLATE_T = 0.01;

  return {
    column: {
      diameter: COLUMN_DIA,
      radius: COLUMN_RADIUS,
      heightToPlatform: COLUMN_TO_PLATFORM,
    },

    base: {
      gussetBase: GUSSET_BASE,
      gussetSlope: GUSSET_SLOPE,
      gussetHeight: GUSSET_HEIGHT,
      totalWidth: GUSSET_BASE * 2 + COLUMN_DIA,
      plateThickness: PLATE_T,
      drainHoleRadius: 0.04,
      drainHoleInset: 0.12,
      rungCount: 4,
      rungWidth: 0.30,
      rungStickOut: 0.08,
      rungBarDia: 0.025,
      rungFirstHeight: 0.40,
      rungSpacing: 0.32,
    },

    /* Octagonal platform — plan view per user drawing (image f1b77914):
       total beam 8 m (X = ±4); bow flat 0.3 m; stern flat 0.5 m;
       wing tip flats 0.3 m (horizontal step before vertical wing edge);
       wing sides 0.3 m vertical at X = ±4; chamfer edges 3.6 m.
       Z extents are derived from the 3.6 m constraint (xi = 4 − 0.3). */
    platform: {
      width: PLATFORM_WIDTH,
      halfWidth: PLATFORM_WIDTH / 2,
      bowFlat: 0.3,
      sternFlat: 0.5,
      wingFlat: 0.3,
      chamferLen: 3.6,
      thickness: 0.12,
      railingHeight: 1.0,
      railingDia: 0.04,
      undersupportDrop: 0.85,
    },

    /* Four single lanterns per side, on TWO C-brackets per side
       (photo: stem from mast → vertical spine → two short outer arms).
       Each bracket holds two lanterns, one on each arm. Port red, stbd green. */
    signalLights: {
      countPerSide: 4,
      bracketsPerSide: 2,
      pairYs: [3.40, 5.15],
      lanternPairSpan: 0.70,  /* lantern-centre spacing on one bracket */
      stemLen: 0.48,          /* column wall → vertical spine */
      armLen: 0.22,           /* spine → lantern (short outer arm) */
      braceTube: 0.038,
      shelfLen: 0.13,
      shelfDepth: 0.15,
      shelfThick: 0.016,
      lanternDia: 0.13,
      lanternHeight: 0.16,
    },

    /* Cylindrical safety cage ("monkey barrel") welded around the top third
       of the column, just below the platform underside. Annotated in
       Screenshot_024935 as 0.5 m radial gap from the column wall. */
    monkeyBarrel: {
      innerY: 5.85,       /* barrel bottom elevation */
      height: 1.15,       /* total barrel height */
      radius: 0.50,       /* barrel radius from column axis */
      ringTube: 0.014,    /* horizontal ring pipe diameter */
      barCount: 10,       /* number of vertical bars around the barrel */
      barDia: 0.018,      /* vertical bar diameter */
      ringYFractions: [0, 0.5, 1], /* three horizontal rings: bottom / mid / top */
    },

    /* Two red foghorn cones hanging from a horizontal T-cross UNDER the
       forward edge of the platform. */
    foghorn: {
      crossY: 6.65,       /* elevation of the horizontal T-cross */
      crossZ: 1.0,        /* how far forward from column axis the cross sits */
      crossLen: 2.0,      /* full width of the T-cross (spans port-stbd) */
      crossDia: 0.05,     /* cross pipe diameter */
      pairSpacing: 1.30,  /* distance between the two foghorn axes */
      bellDia: 0.30,      /* mouth diameter of the tifon flare */
      bellThroat: 0.06,   /* throat diameter (opposite end) */
      bellLength: 0.55,   /* tifon length along Z (forward) */
      dropBelow: 0.18,    /* how far below the cross the cone hangs */
    },

    /* Day shape signalling — two black spheres on short vertical posts
       standing on the platform between the radars. */
    dayShapes: {
      count: 2,
      ballDia: 0.42,
      postDia: 0.04,
      postHeight: 0.60,   /* post length above platform top */
      spacingX: 1.10,     /* athwartships spacing between the balls */
      offsetZ: 0.35,      /* offset forward of the column */
    },

    /* Masthead all-round white light at the very top of the top-cage. */
    mastheadLantern: {
      lensDia: 0.15,
      lensHeight: 0.20,
      plateDia: 0.19,
      plateHeight: 0.024,
      handleDia: 0.06,
    },

    cageLadder: {
      startHeight: 0.20,
      endHeight: COLUMN_TO_PLATFORM,
      width: 0.40,
      hoopRadius: 0.62,
      hoopHalfArc: 1.15,
      hoopSpacing: 0.70,
      cageStart: 2.35,
      rungSpacing: 0.30,
      barDia: 0.022,
      strutYs: [0.70, 1.55, 2.55, 3.40, 4.25, 5.15],
      verticalBarAngles: [-1.05, -0.52, 0, 0.52, 1.05],
    },

    radars: {
      sBand: {
        totalHeight: 1.9,
        scannerLength: 1.9 * 1.6,
        scannerHeight: 0.08,
        scannerDepth: 0.14,
        housingW: 0.45,
        housingH: 0.55,
        housingD: 0.38,
        offsetX: -2.4,
      },
      xBand: {
        totalHeight: 2.1,
        scannerLength: 2.1 * 1.1,
        scannerHeight: 0.06,
        scannerDepth: 0.12,
        postDia: 0.22,
        offsetX: 2.4,
      },
    },

    lattice: {
      height: LATTICE_HEIGHT,
      baseSide: LATTICE_BASE,
      legDia: 0.10,
      rungDia: 0.05,
    },

    stayWires: {
      diameter: 0.012,
    },

    overall: {
      totalHeight: TOTAL_HEIGHT,
      platformWidth: PLATFORM_WIDTH,
      baseWidth: GUSSET_BASE * 2 + COLUMN_DIA,
    },
  };
})();
