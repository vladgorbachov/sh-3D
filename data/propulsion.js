/* ===========================================================================
 * Seahorse (IMO 8213744) - underwater stern propulsion.
 * Twin-screw CPP arrangement: 2 controllable-pitch propellers, 2 spade rudders,
 * 2 stern tubes (faired bossings) and a central skeg.
 *
 * Sources: General Arrangement (side view + lower floor aft) for the layout;
 * drydock photographs for shapes (4-blade CPP, spade rudders, ducted thrusters).
 *
 * Marine frame (same as HULL): X=0 stern -> +X bow; Y=0 centreline, +SB;
 * Z=0 baseline, +up. Units: metres.
 *
 * CONFIDENCE:
 *   EXACT  - counts/types confirmed from GA, photos and the spec sheet.
 *   COARSE - dimensions/positions: GA is low resolution, so scaled to known
 *            particulars (loa 162.0, beam 38.0, depth 9.0, draft 6.34).
 *
 * No fabricated values: every number is EXACT or a COARSE scaled estimate.
 * Items that could not be located on the low-res GA are in PROPULSION.open.
 *
 * Top-level const (no ES modules; concatenated after hull-geometry.js).
 * ========================================================================= */

const PROPULSION = {

  shaft_y: 9.0,          // COARSE (half-spacing of the two shaft lines from CL)
  shaft_z: 2.5,          // MEASURED from drydock photos (prop in lower third; bottom blade ~0.3 m over keel)

  // 2x controllable-pitch propellers, 4 blades each. Mirrored at y = +-shaft_y.
  // Realistic form: large CPP hub with a rounded aft cap, skewed/raked/twisted
  // blades that taper from root to tip (not flat plates).
  propellers: {
    count: 2,            // EXACT (port + starboard, twin screw)
    blades: 4,           // EXACT (drydock photos)
    type: "CPP",         // EXACT (spec: pitch propellers)
    diameter: 4.4,       // MEASURED from drydock photos (~lower-third fit)
    hub_d: 1.4,          // COARSE (large CPP boss)
    hub_len: 2.0,        // COARSE (axial length of the boss)
    hub_cap_len: 0.8,    // COARSE (rounded aft cap)
    root_chord: 1.4,     // COARSE (blade chord at the root)
    tip_chord: 0.7,      // COARSE (blade chord at the tip)
    skew_deg: 22.0,      // COARSE (blade skew)
    rake_deg: 8.0,       // COARSE (blade rake aft)
    pitch_ratio: 0.9,    // COARSE (P/D -> blade twist along the span)
    x: 8.0               // COARSE (propeller plane, near AP)
    // y = +-shaft_y, z = shaft_z
  },

  // 2x spade rudders behind each propeller: foil section (rounded leading edge,
  // tapered trailing edge), tapering in planform, with a rudder stock.
  rudders: {
    count: 2,            // EXACT
    type: "spade",       // COARSE (from photos)
    x: 3.5,              // COARSE (aft of the propellers)
    top_z: 6.5,          // COARSE
    bottom_z: 0.8,       // COARSE
    root_chord: 3.5,     // COARSE (fore-aft chord at the top)
    tip_chord: 2.4,      // COARSE (chord at the bottom -> planform taper)
    max_thickness: 0.7,  // COARSE (foil max thickness)
    foil: true,          // rounded LE, tapered TE cross-section
    stock_d: 0.6,        // COARSE (rudder stock diameter)
    stock_top_z: 9.0     // COARSE (stock runs up into the hull)
    // y = +-shaft_y
  },

  // 2x stern tubes / shaft bossings: a cylinder around each shaft, blended into
  // the hull by a fairing cone at the forward end.
  stern_tubes: {
    count: 2,            // EXACT
    diameter: 1.3,       // COARSE
    x_aft: 8.0,          // COARSE (at the propeller hub)
    x_fwd: 20.0,         // COARSE (hull entry)
    fairing_cone: true   // faired blend into the hull at x_fwd
    // y = +-shaft_y, z = shaft_z
  },

  // Central skeg between the two shaft lines (carries the twin-screw stern form).
  skeg: {
    y: 0.0,              // centreline
    x_aft: 3.0, x_fwd: 22.0,   // COARSE
    top_z: 5.0, bottom_z: -0.5, // COARSE (reaches just below baseline)
    thickness: 1.2       // COARSE (Y thickness of the skeg)
  },

  /* -------------------------------------------------------------------------
   * Documented but NOT built this pass; positions not resolvable on low-res GA.
   * ----------------------------------------------------------------------- */
  open: {
    azimuth_thrusters: "4x retractable ducted (spec + photos) - wells/positions not located on low-res GA; need layout (fwd/aft, Y) to add",
    bow_thruster:      "1x transverse tunnel in the bulb (photos) - x~150 COARSE; add with bulb refinement",
    dims_coarse:       "all dimensions/positions COARSE from low-res GA + photo scaling; refine from a higher-res GA / lines plan / measurement"
  }
};
