/* ===========================================================================
 * SEA HORSE (IMO 8213744) - Stage 1 hull geometry (schematic, scaled).
 *
 * Coordinate frame (locked): X = 0 at stern extremity, +X forward to the bow
 * stem at X = loa. Y = 0 centreline, +Y to starboard. Z = 0 at baseline
 * (top of keel), +Z up. Units: metres.
 *
 * Scale calibration: anodes plan "181395-01" (Vuyk Engineering, 1:200).
 * Pixel->metre factor s = 0.0183 m/px, confirmed two independent ways:
 *   - vertical:  keel(y=3880) -> upper deck(y=3389) = 491 px = depth 9.0 m
 *   - horizontal: stern(x=545) -> bow stem(x=9390) = 8845 px = LOA 162.0 m
 *
 * CONFIDENCE:
 *   EXACT   - principal dims (ship particulars "PCAP") and deck Z-levels.
 *   COARSE  - plan half-beam taper and centreplane keel/stem/stern control
 *             points: traced by eye from the side view + 2nd-deck plan.
 *             Marked for refinement in a later pass.
 *
 * Top-level const so it is visible to scripts concatenated after it in the
 * offline build (no ES modules under file://).
 * ========================================================================= */

const HULL = {

  // --- Principal dimensions (EXACT, metres) -------------------------------
  principal: {
    loa: 162.0,   // length overall
    lpp: 153.2,   // length between perpendiculars
    beam: 38.0,   // breadth moulded
    depth: 9.0,   // depth moulded (baseline -> upper/main deck at side)
    draft: 6.34   // summer draft above base
  },

  // --- Deck levels above baseline (Z, metres) -----------------------------
  // Hull decks run full length; a/b/c belong to the forward house (Stage 2),
  // listed here for reference only.
  decks: {
    second_deck: 5.3,   // EXACT - anodes plan
    upper_deck:  9.0,   // EXACT - equals depth moulded (main deck at side)
    a_deck:      12.3,  // forward house (Stage 2)
    b_deck:      14.8,  // forward house (Stage 2)
    c_deck:      17.6   // forward house (Stage 2)
  },

  // --- Plan half-beam vs X (COARSE, metres) -------------------------------
  // [x, halfBeam]. Square-ish full stern, long parallel midbody at 19.0,
  // bow taper over the forward ~25% to a rounded point.
  halfBeam: [
    [0, 16.5], [8, 19.0], [120, 19.0], [134, 18.2],
    [146, 15.0], [154, 9.5], [159, 4.5], [162, 0.6]
  ],

  // --- Centreplane profile vs X (COARSE, metres) --------------------------
  // keel = bottom of hull; rises into the forefoot/stem at the bow and into
  // the counter at the stern. sheer = main-deck edge (flat at 9.0 m).
  keel:  [[0, 4.0], [3, 1.5], [6, 0.0], [150, 0.0],
          [155, 1.2], [159, 4.0], [161, 6.8], [162, 9.0]],
  sheer: [[0, 9.0], [162, 9.0]],

  // --- Bulbous bow (COARSE, optional schematic feature) -------------------
  bulb: { x: 160.0, z: 1.3, length: 3.0, radius: 1.4 },

  // --- Cross-section shape (COARSE) ---------------------------------------
  // Each station section is built in the (Y,Z) plane from halfBeam/keel/sheer
  // as a box with a rounded bilge and a slightly rounded deck edge:
  //   CL bottom -> flat bottom -> bilge arc -> vertical side -> deck-edge arc
  //   -> deck. Mirrored to port. Where halfBeam <= bilge_radius the flat
  //   bottom vanishes and the section rounds fully (bow/stern).
  section: {
    bilge_radius: 2.5,      // turn of bilge
    deck_edge_radius: 0.6,  // gunwale rounding
    arc_segments: 6         // points per arc (smoothness)
  }
};
