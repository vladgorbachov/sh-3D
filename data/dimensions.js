/* ===========================================================================
 * Seahorse (IMO 8213744) - principal dimensions for viewer annotations.
 * Frame: X=0 stern, +X bow; Y=0 CL, +SB; Z=0 baseline, +up. Units: metres.
 * EXACT - from the spec sheet / GA / owner-supplied figures.
 * ========================================================================= */

const DIMENSIONS = {

  loa: 162.0,            // EXACT (length over all)
  lpp: 153.2,            // EXACT (length between perpendiculars)
  beam: 38.0,            // EXACT (moulded breadth)
  depth: 9.0,            // EXACT (moulded depth = main deck)

  draft_summer: 6.34,    // EXACT (summer load draft)

  // GA air-draft dimension: 38.0 m from keel (baseline) to the truck of the
  // MAIN mast. The main mast stands on the forward superstructure.
  // => highest point of the vessel is at z = 38.0 m above baseline.
  air_draft: { value: 38.0, datum: "keel_to_mainmast_truck" },   // EXACT (GA)
  top_z: 38.0,           // EXACT (= air_draft.value; tallest point = main mast truck)

  // Annotations to render in the viewer (beam + height), alongside the X ruler.
  annotate: {
    beam:   { label: "B = 38.0 m",                       axis: "Y", at_x: 76.0, z: 9.0 },
    height: { label: "Air draft 38.0 m (keel to mast)",  axis: "Z", from_z: 0.0, to_z: 38.0 }
  },

  note: "Air draft per GA = 38.0 m, keel to main-mast truck. Main mast is on the forward superstructure (not aft). Earlier 31 m @ 5.5 m figure superseded. Tallest structure (main mast) must reach z = 38.0; FP tower (30 m) stays below it."
};
