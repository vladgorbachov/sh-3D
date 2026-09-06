/**
 * Module meta display helpers for status panel.
 */
/* global DimResolve */

const ModuleMeta = (() => {
  /**
   * @param {Record<string, {value: *, source: string|null}>} dimMap
   * @param {{partialNote?: string}} [options]
   * @returns {object}
   */
  function fromDimMap(dimMap, options = {}) {
    const counts = DimResolve.countSources(dimMap);
    let displayStatus = 'confirmed';
    let displayText = 'confirmed';

    if (counts.draft > 0 && counts.confirmed === 0) {
      displayStatus = 'draft';
      displayText = `draft — ${counts.draft} из ${counts.draft} размеров черновые`;
    } else if (counts.draft > 0 && counts.confirmed > 0) {
      displayStatus = 'partial';
      displayText = options.partialNote
        || `partial — ${counts.draft} из ${counts.total} размеров черновые`;
    }

    return {
      displayStatus,
      displayText,
      confirmedCount: counts.confirmed,
      draftCount: counts.draft,
      totalCount: counts.total,
    };
  }

  return { fromDimMap };
})();
