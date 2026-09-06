/**
 * Dimension resolution: confirmed first, then draft.
 */
const DimResolve = (() => {
  /**
   * @param {*} confirmedVal
   * @param {*} draftVal
   * @returns {{value: *, source: 'confirmed'|'draft'|null}}
   */
  function resolve(confirmedVal, draftVal) {
    if (confirmedVal !== null && confirmedVal !== undefined) {
      return { value: confirmedVal, source: 'confirmed' };
    }
    if (draftVal !== null && draftVal !== undefined) {
      return { value: draftVal, source: 'draft' };
    }
    return { value: null, source: null };
  }

  /**
   * @param {Array<'confirmed'|'draft'|null>} sources
   * @returns {'confirmed'|'draft'}
   */
  function mergeSource(sources) {
    return sources.some((s) => s === 'draft') ? 'draft' : 'confirmed';
  }

  /**
   * @param {Record<string, {value: *, source: string|null}>} dimMap
   * @returns {{confirmed: number, draft: number, total: number}}
   */
  function countSources(dimMap) {
    let confirmed = 0;
    let draft = 0;
    Object.values(dimMap).forEach((entry) => {
      if (entry.value === null || entry.value === undefined) return;
      if (entry.source === 'confirmed') confirmed += 1;
      if (entry.source === 'draft') draft += 1;
    });
    return { confirmed, draft, total: confirmed + draft };
  }

  return { resolve, mergeSource, countSources };
})();
