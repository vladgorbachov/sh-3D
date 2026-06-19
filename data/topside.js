/* ===========================================================================
 * Seahorse (IMO 8213744) - DP Fall Pipe Vessel.
 * Stage 2 + 3 topside: superstructure, working-deck structures, thrusters.
 *
 * Same frame as HULL: X=0 stern -> +X bow (stem at loa=162); Y=0 CL, +SB;
 * Z=0 baseline, +up. Units: metres. Scale s=0.0183 m/px (anodes plan).
 *
 * CONFIDENCE per field:
 *   EXACT  - deck Z-levels A/B/C and structure X-positions read off the side
 *            view at the calibrated scale.
 *   COARSE - all sizes/widths/heights marked below; schematic primitives only
 *            ("as feasible"), to be refined from plan views later.
 *
 * Top-level const (visible to later-concatenated scripts; no ES modules).
 * ========================================================================= */

const TOPSIDE = {

  // --- Forward accommodation house (stepped block on main deck, bow region) ---
  house: {
    x0: 123, x1: 141,           // X extent on main deck (COARSE)
    deck_z: {
      a: 12.3, b: 14.8, c: 17.6, // EXACT (anodes plan)
      nav_bridge: 20.3, top: 22.9 // COARSE (estimated ~2.6 m spacing)
    },
    beam_a: 28.0,               // COARSE (house width at A-deck)
    beam_wheelhouse: 15.0,      // COARSE (steps in toward the top)
    mast_top_z: 29.0            // COARSE (radar/signal mast)
  },

  // --- Stone Dumping Unit / fall-pipe tower (central) ----------------------
  sdu_tower: {
    x: 53.0,                    // EXACT-ish (centre)
    footprint: [8.0, 9.0],     // COARSE [dX, dY]
    base_z: 9.0,               // sits on main deck
    top_z: 33.0                // COARSE (top of gantry)
  },
  moonpool: { x: 53.0, size: [7.0, 9.0] }, // COARSE opening at CL under the tower

  // --- Excavators feeding the tower hopper (2 off) -------------------------
  excavators: [
    { x: 34.0, pedestal_z: 9.0, pivot_z: 11.5, reach_top_z: 30.0 }, // aft  (EXACT x, COARSE z)
    { x: 72.0, pedestal_z: 9.0, pivot_z: 11.5, reach_top_z: 30.0 }  // fwd
  ],

  // --- Longitudinal rock hoppers / storage sponsons (PS & SB) --------------
  hoppers: { x0: 10.0, x1: 115.0, top_z: 11.5, y_inner: 13.0, y_outer: 19.0 }, // COARSE

  // --- Propulsion & DP thrusters ------------------------------------------
  // Particulars: 2x CPP main propellers; 4x 1000 kW azimuth; 1x 600 kW bow.
  propulsion: {
    main_props: [                                 // stern CPP (from stern view)
      { x: 6.0, y: -5.0, z: 0.5, diameter: 4.2 }, // EXACT-ish
      { x: 6.0, y:  5.0, z: 0.5, diameter: 4.2 }
    ],
    azimuth: [                                    // 4x 1000 kW (COARSE - refine from thruster rooms)
      { x: 18.0,  y: -13.0, z: -1.0 }, { x: 18.0,  y: 13.0, z: -1.0 },
      { x: 140.0, y: -13.0, z: -1.0 }, { x: 140.0, y: 13.0, z: -1.0 }
    ],
    bow_thruster: { x: 150.0, y: 0.0, z: 2.5, diameter: 2.0 } // 600 kW tunnel (COARSE)
  }
};
