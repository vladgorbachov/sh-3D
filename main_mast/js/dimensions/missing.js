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
    description: 'Measure the elevation above TOP DECK of: lantern bracket pair 1, lantern bracket pair 2, and the unused port bracket. They are currently carried as measured gaps above protector 2, protector 3 and collar ring 1.',
    datum: 'platform TOP DECK',
    plane: 'vertical (Y)',
  },
  {
    module: 'equipment',
    parameter: 'intellianDomeEnvelope',
    description: 'determine installed Intellian dome model and measure envelope dimensions',
    datum: 'platform deck top',
    plane: 'XYZ',
  },
]);
