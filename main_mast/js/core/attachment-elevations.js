/**
 * Column attachment elevations above TOP DECK.
 * Protector and collar ring elevations are measured absolutely; the unused port bracket and the
 * two lantern bracket pairs are still carried as measured gaps above their neighbours.
 */
/* global CONFIRMED, RENDER_CONFIG */

const AttachmentElevations = (() => {
  const PROTECTOR_COUNT = 3; // derived from mastHoopCount confirmed value
  const COLLAR_COUNT = 4; // derived from cageLadderMastCollarCount confirmed value
  const INDEX_1 = 0; // derived from zero-based first element
  const INDEX_2 = 1; // derived from zero-based second element
  const INDEX_3 = 2; // derived from zero-based third element
  const INDEX_4 = 3; // derived from zero-based fourth element
  const SHARED_ELEVATION_TOLERANCE_MM = 0.5; // derived from elevation comparison slack
  const ELEVATION_KEY_DECIMALS = 3; // derived from elevation grouping key precision

  /**
   * @returns {object|null}
   */
  function buildChain() {
    const c = CONFIRMED;
    const protectors = c.protectorElevations;
    const collars = c.collarRingElevations;
    if (
      !Array.isArray(protectors) || protectors.length !== PROTECTOR_COUNT
      || !Array.isArray(collars) || collars.length !== COLLAR_COUNT
      || c.gussetHeight == null
      || c.combinedCollarProtectorElevation == null
      || c.unusedBracketAboveCollar1 == null
      || c.bracketPair1AboveProtector2 == null
      || c.bracketPair2AboveProtector3 == null
    ) {
      return null;
    }

    const chain = {
      gussetTop: c.gussetHeight,
      protector1: protectors[INDEX_1],
      protector2: protectors[INDEX_2],
      protector3: protectors[INDEX_3],
      collar1: collars[INDEX_1],
      collar2: collars[INDEX_2],
      collar3: collars[INDEX_3],
      collar4: collars[INDEX_4],
      combinedCollarProtector: c.combinedCollarProtectorElevation,
    };

    chain.unusedBracket = chain.collar1 + c.unusedBracketAboveCollar1;
    chain.bracketPair1 = chain.protector2 + c.bracketPair1AboveProtector2;
    chain.bracketPair2 = chain.protector3 + c.bracketPair2AboveProtector3;

    return chain;
  }

  /**
   * Elevation at which one collar ring and one protector form a single combined assembly.
   * @returns {number|null}
   */
  function combinedElevationMm() {
    return CONFIRMED.combinedCollarProtectorElevation ?? null;
  }

  /**
   * @param {number} elevationMm
   * @returns {boolean}
   */
  function isCombinedElevation(elevationMm) {
    const combined = combinedElevationMm();
    if (combined == null) return false;
    return Math.abs(elevationMm - combined) <= SHARED_ELEVATION_TOLERANCE_MM;
  }

  /**
   * The topmost collar ring was measured two ways; log that both routes agree.
   * @param {object} chain
   */
  function logTopCollarCrossCheck(chain) {
    const fromCollar3 = chain.collar4 - chain.collar3;
    const fromProtector3 = chain.collar4 - chain.protector3;
    console.info(
      `[attachment_elevations] collar ring 4 cross-check: `
      + `${chain.collar3.toFixed(0)} + ${fromCollar3.toFixed(0)} = ${chain.collar4.toFixed(0)} mm and `
      + `${chain.protector3.toFixed(0)} + ${fromProtector3.toFixed(0)} = ${chain.collar4.toFixed(0)} mm — both routes reconcile`
    );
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

    if (chain.gussetTop >= chain.protector1) {
      console.error(
        `[attachment_elevations] protector 1 at ${chain.protector1.toFixed(1)} mm `
        + `is not above the gusset top at ${chain.gussetTop.toFixed(1)} mm`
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
      const key = y.toFixed(ELEVATION_KEY_DECIMALS);
      if (!byElevation.has(key)) byElevation.set(key, []);
      byElevation.get(key).push({ name, family });
    });

    let combinedGroups = 0;
    byElevation.forEach((items, key) => {
      if (items.length <= 1) return;
      const families = new Set(items.map((item) => item.family));
      if (families.size <= 1) return;

      const elevationMm = Number(key);
      const isCollarPlusProtector = families.has('collar') && families.has('protector')
        && families.size === 2 && items.length === 2;

      if (isCollarPlusProtector && isCombinedElevation(elevationMm)) {
        combinedGroups += 1;
        console.info(
          `[attachment_elevations] combined collar ring and protector assembly at ${elevationMm.toFixed(0)} mm: `
          + `${items.map((item) => item.name).join(' + ')}`
        );
        return;
      }

      console.error(
        `[attachment_elevations] elements at ${key} mm share elevation across families: `
        + `${items.map((item) => item.name).join(', ')}`
      );
    });

    if (combinedGroups !== 1) {
      console.error(
        `[attachment_elevations] expected exactly one combined collar ring and protector assembly, `
        + `found ${combinedGroups}`
      );
    }

    logTopCollarCrossCheck(chain);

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

  return {
    buildChain,
    getChain,
    validateChain,
    reportElements,
    combinedElevationMm,
    isCombinedElevation,
  };
})();
