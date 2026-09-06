/**
 * Module: antenna_supports — as-built dimensions.
 *
 * SOURCE (priority 1, drawing):
 *   Drawing no. 20-000047-01, sheet TGE01-019, rev. 2, dated 21.02.2014
 *   Title: "NEW ANTENNA SUPPORTS"
 *   Project: SEAHORSE
 *
 * UNITS: millimetres. Angles in degrees. No value is converted or rounded.
 */
const ANTENNA_SUPPORTS = (() => {
  return {
    meta: {
      drawingNumber: '20-000047-01',              // [READ] title block
      sheetNumber: 'TGE01-019',                   // [READ] title block
      revision: 2,                                // [READ] title block
      date: '2014-02-21',                         // [READ] title block
      projectName: 'SEAHORSE',                    // [READ] title block
      yard: 'Tuzla Gemi Endustrisi A.S.',         // [READ] title block
      workOrder: '425/A',                         // [READ] title block
      totalWeightKg: 180,                         // [READ] title block
      units: 'mm',
    },

    materials: {
      mastPole: 'ST-37',                          // [READ] drawing note
      supportsFrame: '304L',                      // [READ] drawing note
      platesAndBars: '316L',                      // [READ] parts list
      backingPlates: 'A GR',                      // [VERIFY] parts list, pos. 16-18
    },

    profile: {
      type: 'SHS',                                // square hollow section
      width: 60,                                  // [READ] parts list
      depth: 60,                                  // [READ] parts list
      wallThickness: 4,                           // [READ] parts list
      material: '304L',                           // [READ] parts list
    },

    heights: {
      overall: 3180,                              // [READ] section E-E
      toUpperYard: 3150,                          // [VERIFY] main view
      toLowerNode: 2110,                          // [READ] section E-E
      insulatorStackTop: 150,                     // [VERIFY] section E-E, top detail
    },

    upperYard: {
      overallLength: 3500,                        // [READ] main view / section D-D
      innerSpan: 3000,                            // [READ] section C-C / D-D
      midSpan: 2000,                              // [VERIFY] section D-D
      endOverhang: 100,                           // [VERIFY] section F-F
    },

    insulatorSpacing: {
      sectionBB: [700, 900, 700],                 // [READ] section B-B
      sectionCC: [700, 700],                      // [VERIFY] section C-C
      sectionFF: [700, 940, 700],                 // [VERIFY] section F-F
      sectionAA: [300, 300, 300],                 // [READ] section A-A
      diagonalMemberLength: 1414,                 // [VERIFY] section C-C
    },

    footPlan: {
      triangleSide: 1000,                         // [READ] section A-A, parts list pos. 1
      shape: 'triangular',                        // [READ] section F-F
      polePassesThroughCentre: true,              // [READ] section F-F (circle at centre)
      basePlateSize: 250,                         // [VERIFY] parts list pos. 12, 250x250x10
      basePlateThickness: 10,                     // [VERIFY] parts list pos. 12
    },

    insulatorMountDetail: {
      boltThread: 'M16',                          // [VERIFY] enlarged detail
      boltLength: 80,                             // [VERIFY] parts list pos. 14
      washerOuterDia: 30,                         // [VERIFY] enlarged detail
      holeDia: 20,                                // [VERIFY] enlarged detail
      bracketHeight: 100,                         // [VERIFY] enlarged detail
      bracketWidth: 60,                           // [VERIFY] enlarged detail
      plateThickness: 5,                          // [VERIFY] enlarged detail
      threadNote: '5/8"x11',                      // [VERIFY] enlarged detail
    },

    orientation: {
      foreArrowPresent: true,                     // [READ] section E-E
      foreDirectionRelativeToTriangle: 'MISSING', // which triangle vertex faces fore
    },

    partsList: [
      { pos: 1,  qty: 1,  name: 'SQUARE PROFIL', material: '304L', spec: '60x60x4', len: 1000 },
      { pos: 2,  qty: 1,  name: 'SQUARE PROFIL', material: '304L', spec: '60x60x4', len: 2500 },
      { pos: 3,  qty: 1,  name: 'SQUARE PROFIL', material: '304L', spec: '60x60x4', len: 3000 },
      { pos: 4,  qty: 1,  name: 'SQUARE PROFIL', material: '304L', spec: '60x60x4', len: null },
      { pos: 5,  qty: 8,  name: 'PLT',           material: '316L', spec: '60x60x10', len: null },
      { pos: 6,  qty: 2,  name: 'SQUARE PROFIL', material: '304L', spec: '60x60x4', len: 1300 },
      { pos: 7,  qty: 2,  name: 'SQUARE PROFIL', material: '304L', spec: '60x60x4', len: 1500 },
      { pos: 8,  qty: 2,  name: 'SQUARE PROFIL', material: '304L', spec: '60x80x4', len: 1200 },
      { pos: 9,  qty: 2,  name: 'PLT',           material: '316L', spec: '340x146x10', len: null },
      { pos: 10, qty: 2,  name: 'PLT',           material: '316L', spec: '340x146x10', len: null },
      { pos: 11, qty: 2,  name: 'PLT',           material: '316L', spec: '340x146x10', len: null },
      { pos: 12, qty: 2,  name: 'PLT',           material: '316L', spec: '250x250x10', len: null },
      { pos: 13, qty: 14, name: 'SOLID BAR',     material: '316L', spec: 'D50', len: 120 },
      { pos: 14, qty: 14, name: 'CIVATA (bolt)', material: '316L', spec: 'M16x80', len: null },
      { pos: 15, qty: 14, name: 'SOLID BAR',     material: '316L', spec: 'D5', len: 400 },
      { pos: 16, qty: 1,  name: 'PLT',           material: 'A GR', spec: null, len: null },
      { pos: 17, qty: 2,  name: 'PLT',           material: 'A GR', spec: '100x180x10', len: null },
      { pos: 18, qty: 2,  name: 'PLT',           material: 'A GR', spec: '105x202x10', len: null },
    ],

    missing: {
      footElevationAbovePlatformTop: 'MISSING',
      footOffsetFromColumnAxisX: 'MISSING',
      footOffsetFromColumnAxisZ: 'MISSING',
      polePassingThroughDia: 'MISSING',
      mastheadLanternElevation: 'MISSING',
    },
  };
})();
