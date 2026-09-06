/**
 * Column attachment elevation chain — derived upward from gusset top.
 * Shared by protectors, cage collars, and light brackets.
 */
/* global CONFIRMED, RENDER_CONFIG */

const AttachmentElevations = (() => {
  /**
   * @returns {object|null}
   */
  function buildChain() {
    const c = CONFIRMED;
    if (
      c.gussetHeight == null
      || c.protector1AboveGussetTop == null
      || c.collar1AboveProtector1 == null
      || c.unusedBracketAboveCollar1 == null
      || c.collar2AboveUnusedBracket == null
      || c.protector2AboveCollar2 == null
      || c.bracketPair1AboveProtector2 == null
      || c.collar3AboveBracketPair1 == null
      || c.protector3AboveCollar3 == null
      || c.bracketPair2AboveProtector3 == null
      || c.collar4AboveBracketPair2 == null
    ) {
      return null;
    }

    let y = c.gussetHeight;
    const chain = { gussetTop: y };

    y += c.protector1AboveGussetTop;
    chain.protector1 = y;

    y += c.collar1AboveProtector1;
    chain.collar1 = y;

    y += c.unusedBracketAboveCollar1;
    chain.unusedBracket = y;

    y += c.collar2AboveUnusedBracket;
    chain.collar2 = y;

    y += c.protector2AboveCollar2;
    chain.protector2 = y;

    y += c.bracketPair1AboveProtector2;
    chain.bracketPair1 = y;

    y += c.collar3AboveBracketPair1;
    chain.collar3 = y;

    y += c.protector3AboveCollar3;
    chain.protector3 = y;

    y += c.bracketPair2AboveProtector3;
    chain.bracketPair2 = y;

    y += c.collar4AboveBracketPair2;
    chain.collar4 = y;

    return chain;
  }

  /**
   * @param {object|null} chain
   * @returns {object|null}
   */
  function validateChain(chain) {
    if (!chain) {
      console.error('[attachment_elevations] elevation chain cannot be built — missing confirmed values');
      return null;
    }

    const limit = RENDER_CONFIG.BUILD_ELEVATION_LIMIT_MM;
    if (chain.collar4 >= limit) {
      console.error(
        `[attachment_elevations] collar 4 elevation ${chain.collar4.toFixed(1)} mm `
        + `is not below BUILD_ELEVATION_LIMIT_MM ${limit} mm`
      );
    }

    const elements = [
      { name: 'protector 1', y: chain.protector1, family: 'protector' },
      { name: 'collar ring 1', y: chain.collar1, family: 'collar' },
      { name: 'unused bracket', y: chain.unusedBracket, family: 'bracket' },
      { name: 'collar ring 2', y: chain.collar2, family: 'collar' },
      { name: 'protector 2', y: chain.protector2, family: 'protector' },
      { name: 'light bracket pair 1', y: chain.bracketPair1, family: 'bracket' },
      { name: 'collar ring 3', y: chain.collar3, family: 'collar' },
      { name: 'protector 3', y: chain.protector3, family: 'protector' },
      { name: 'light bracket pair 2', y: chain.bracketPair2, family: 'bracket' },
      { name: 'collar ring 4', y: chain.collar4, family: 'collar' },
    ];

    /** @type {Map<string, Array<{name: string, family: string}>>} */
    const byElevation = new Map();
    elements.forEach(({ name, y, family }) => {
      const key = y.toFixed(3);
      if (!byElevation.has(key)) byElevation.set(key, []);
      byElevation.get(key).push({ name, family });
    });

    byElevation.forEach((items, key) => {
      if (items.length <= 1) return;
      const families = new Set(items.map((item) => item.family));
      if (families.size > 1) {
        console.error(
          `[attachment_elevations] elements at ${key} mm share elevation across families: `
          + `${items.map((item) => item.name).join(', ')}`
        );
      }
    });

    return chain;
  }

  /**
   * @returns {object|null}
   */
  function getChain() {
    return validateChain(buildChain());
  }

  /**
   * Ordered list for verification reporting.
   * @param {object} chain
   * @returns {Array<{label: string, elevationMm: number}>}
   */
  function reportElements(chain) {
    return [
      { label: 'protector 1', elevationMm: chain.protector1 },
      { label: 'cage collar ring 1', elevationMm: chain.collar1 },
      { label: 'unused bracket (port)', elevationMm: chain.unusedBracket },
      { label: 'cage collar ring 2', elevationMm: chain.collar2 },
      { label: 'protector 2', elevationMm: chain.protector2 },
      { label: 'light bracket pair 1', elevationMm: chain.bracketPair1 },
      { label: 'cage collar ring 3', elevationMm: chain.collar3 },
      { label: 'protector 3', elevationMm: chain.protector3 },
      { label: 'light bracket pair 2', elevationMm: chain.bracketPair2 },
      { label: 'cage collar ring 4', elevationMm: chain.collar4 },
    ];
  }

  return { buildChain, getChain, validateChain, reportElements };
})();
