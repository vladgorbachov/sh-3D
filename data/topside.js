/* ===========================================================================
 * Seahorse (IMO 8213744) - DP Fall Pipe Vessel.
 * Schematic topside data: accommodation, masts, FP tower, holds, excavators,
 * aft structures, moonpool + fall pipe. Numbers carry the ship's real scale.
 *
 * Marine frame (same as HULL): X=0 stern -> +X bow (stem at loa = 162.0 m);
 * Y=0 centreline, +SB; Z=0 baseline, +up. Units: metres.
 * Deck z-levels are the canonical DECKS arrangement (data/decks.js).
 *
 * CONFIDENCE per value:
 *   EXACT  - from ship particulars / anodes plan (calibrated).
 *   COARSE - proportion read off photographs, scaled to known particulars.
 *
 * No fabricated values: every number is EXACT or a COARSE photo-scaled estimate.
 * Open items are listed in TOPSIDE.open (not guessed into geometry).
 *
 * Top-level const (no ES modules; concatenated after hull-geometry.js).
 * ========================================================================= */

const TOPSIDE = {

  particulars: {                 // EXACT (DEEPROCK spec sheet)
    loa: 162.0, lpp: 153.2, beam_mld: 38.0, depth_mld: 9.0
  },

  main_deck_z: 9.0,              // EXACT (= DECKS.main; continuous working deck)

  /* -------------------------------------------------------------------------
   * Accommodation - two blocks, forward. Deck levels from DECKS.
   * OLD = bridge block, steps main -> B -> C -> bridge -> navigation.
   * NEW = block aft of the bridge; its roof is at C deck (winch evacuation point "Winch only").
   * ----------------------------------------------------------------------- */
  accommodation: {

    old: {
      x0: 130.0, x1: 150.0,                          // COARSE (X extent on main deck)
      deck_z: { b: 12.3, c: 14.8, bridge: 17.6, navigation: 20.3 }, // EXACT b/c/bridge; navigation COARSE
      beam_low: 26.0,                                // COARSE (width at B deck, lowest level)
      beam_top: 16.0,                                // COARSE (steps in toward navigation deck)
      // Bridge wings at bridge deck, extending outboard to near the hull side.
      bridge_wings: { z: 17.6, y_out: 18.0, x0: 132.0, x1: 140.0 }  // COARSE
    },

    new: {
      x0: 114.0, x1: 130.0,                 // COARSE
      beam: 28.0,                           // COARSE (near full superstructure width)
      top_z: 14.8,                          // C deck = roof of new accom (winch evacuation point "Winch only" - NOT a helideck)
      funnels: [                            // exhaust uptake casings on this block
        { x: 127.0, y: -3.0, top_z: 16.5, d: 1.6 },  // COARSE
        { x: 127.0, y:  3.0, top_z: 16.5, d: 1.6 }   // COARSE
      ]
    }
  },

  /* -------------------------------------------------------------------------
   * Masts (only two on the ship). Main mast truck = air draft (38.0 m).
   * ----------------------------------------------------------------------- */
  masts: {
    main:       { x: 138.0, base_z: 20.3, top_z: 38.0 },  // EXACT top_z (air draft); COARSE x; on the forward superstructure
    forecastle: { x: 156.0, base_z: 11.0, top_z: 24.0 }   // COARSE; smaller mast on the forecastle deck (bow)
  },

  /* -------------------------------------------------------------------------
   * FP Tower - tall rectangular box, near full beam, central-aft, stands ON
   * the main deck (holds/tower are not inside the hull). Fall pipe sections are
   * stored inside the tower (the box).
   * ----------------------------------------------------------------------- */
  fp_tower: {
    x0: 52.0, x1: 68.0,           // COARSE (X extent)
    y_half: 16.0,                 // COARSE (half-width; spans ~32 m of 38 m beam)
    base_z: 9.0,                  // sits on main deck
    top_z: 30.0                   // COARSE (top of the box; below the 38 m main mast)
  },

  /* -------------------------------------------------------------------------
   * Moonpool + fall pipe - confirmed through-hull (drawings + fire plan).
   * ----------------------------------------------------------------------- */
  // Moonpool: square opening reinforced by a circular ring (inner dia 6.7 m).
  // Centre 65 m from aft / 97 m from FP; offset +5 m to SB (DPFPV description).
  moonpool:  { x: 65.0, y: 5.0, circular_id: 6.7, deck_z: 9.0 },              // EXACT (DPFPV doc)
  fall_pipe: { x: 65.0, y: 5.0, diameter: 0.75, top_z: 9.0, bottom_z: -2.0 }, // EXACT (OD 750 mm, through moonpool)

  /* -------------------------------------------------------------------------
   * Cargo holds 1..4 (forward -> aft) - sit ON the main deck (coaming boxes),
   * not inside the hull. Defined by X span; common half-width and coaming top.
   * ----------------------------------------------------------------------- */
  holds: [
    { id: 1, x0: 88.0, x1: 110.0 },  // COARSE (forward, aft of accommodation)
    { id: 2, x0: 68.0, x1: 88.0  },  // COARSE (between excavator 1 and tower)
    { id: 3, x0: 32.0, x1: 52.0  },  // COARSE (between tower and excavator 2)
    { id: 4, x0: 12.0, x1: 32.0  }   // COARSE (aft)
  ],
  hold_y_half: 17.0,            // COARSE (hold half-width inside the side decks)
  hold_coaming_z: 11.0,         // COARSE (top of hold coaming above main deck)

  /* -------------------------------------------------------------------------
   * Excavators (2) - on the centreline, on pedestals, between the holds.
   * ----------------------------------------------------------------------- */
  excavators: [
    { id: 1, x: 88.0, y: 0.0, pedestal_z: 9.0, pedestal_h: 3.0, pivot_z: 12.0, reach_top_z: 25.0 }, // COARSE (fwd, holds 1/2)
    { id: 2, x: 32.0, y: 0.0, pedestal_z: 9.0, pedestal_h: 3.0, pivot_z: 12.0, reach_top_z: 25.0 }  // COARSE (aft, holds 3/4)
  ],

  /* -------------------------------------------------------------------------
   * Aft structures (stern working area).
   * ----------------------------------------------------------------------- */
  aft: {
    pipe_cases: [
      { x: 8.0, y: -15.0, base_z: 9.0, size: [4.0, 8.0, 3.0] },  // COARSE (PS exhaust casing)
      { x: 8.0, y:  15.0, base_z: 9.0, size: [4.0, 8.0, 3.0] }   // COARSE (SB exhaust casing)
    ],
    heila_crane: {
      x: 8.0, y: 0.0,             // COARSE (pedestal on CL)
      pedestal_z: 9.0, pedestal_h: 5.0,
      boom_reach_z: 22.0          // COARSE
    }
  },

  /* -------------------------------------------------------------------------
   * Open items - NOT guessed into geometry; refine when measured.
   * ----------------------------------------------------------------------- */
  open: {
    fp_tower_x:      "COARSE - exact tower X (central-aft) to measure",
    heila_x:         "COARSE - exact Heila X along the stern to confirm",
    moonpool_size:   "COARSE - moonpool opening size to confirm from plan/fire plan",
    main_mast_x:     "COARSE - main mast X on the superstructure to confirm (top_z 38.0 EXACT)",
    rsdu:            "deferred - not part of this pass"
  }
};
