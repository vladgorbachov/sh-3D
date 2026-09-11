/**
 * Measurement registry — auto-built from DRAFT_REGISTRY in draft.js.
 * @type {Array<{module: string, parameter: string, description: string, datum: string, plane: string}>}
 */
const MISSING_DIMENSIONS = DRAFT_REGISTRY.slice().concat([
  {
    module: 'cage_ladder',
    parameter: 'cageHoop4Elevation',
    description: 'Cage hoop 4 elevation: two field references disagree by ~790 mm. Re-measure the gap from collar ring 4 to cage hoop 4, and from cage hoop 4 to the platform hatch.',
    datum: 'platform hatch / collar ring 4',
    plane: 'vertical (Y)',
  },
  {
    module: 'light_tiers',
    parameter: 'bracketAndUnusedBracketElevations',
    description: 'Measure the elevation above TOP DECK of the unused port bracket. It is currently carried as a gap above cage collar ring 1.',
    datum: 'platform TOP DECK',
    plane: 'vertical (Y)',
  },
  {
    module: 'platform',
    parameter: 'platformHatchOrientation',
    description: 'Confirm the orientation of the oval hatch on site: the long 600 mm axis is taken as fore-aft and the 400 mm axis as athwartships.',
    datum: 'platform deck top',
    plane: 'horizontal (XZ)',
  },
  {
    module: 'platform',
    parameter: 'platformWidthDiscrepancy',
    description: 'Overall width disagreement of about 100 mm: confirmed platformWidthAthwart is 8000 mm, the measured plan contour derives to 8098 mm. Both are field measurements; re-measure the overall width across the wing tips to settle it.',
    datum: 'column centreline',
    plane: 'horizontal (XZ), X axis',
  },
  {
    module: 'platform',
    parameter: 'columnToHatchClearance',
    description: 'Confirm the clearance from the aft face of the column to the forward edge of the platform hatch. Currently taken as 200 mm, derived from the 160 mm ladder standoff.',
    datum: 'column aft face',
    plane: 'horizontal (XZ), Z axis',
  },
  {
    module: 'platform',
    parameter: 'platformAftBarLayout',
    description: 'Establish the layout of the 50 mm bars in the aft area of the platform underside: how many, where they run, what they connect.',
    datum: 'platform deck underside',
    plane: 'horizontal (XZ)',
  },
  {
    module: 'equipment',
    parameter: 'intellianDomeEnvelope',
    description: 'determine installed Intellian dome model and measure envelope dimensions',
    datum: 'platform deck top',
    plane: 'XYZ',
  },
]);
