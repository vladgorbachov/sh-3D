/**
 * DXF exporter — generates AutoCAD-compatible DXF files
 * with orthographic projections (front, side, top) of the mast.
 *
 * Outputs DXF R12 (AC1009) for maximum compatibility.
 */

/* global MastViewer */

const DxfExporter = (() => {
  const SCALE = 1000;
  const VIEW_SPACING = 400;

  /**
   * @param {string} layerName
   * @param {number} color - AutoCAD color index (ACI)
   * @returns {string}
   */
  function layerEntry(layerName, color) {
    return [
      '0', 'LAYER',
      '2', layerName,
      '70', '0',
      '62', String(color),
      '6', 'CONTINUOUS',
    ].join('\n');
  }

  /** @returns {string} */
  function header() {
    return [
      '0', 'SECTION',
      '2', 'HEADER',
      '9', '$ACADVER', '1', 'AC1009',
      '9', '$INSUNITS', '70', '4',
      '0', 'ENDSEC',
    ].join('\n');
  }

  /** @returns {string} */
  function tables() {
    return [
      '0', 'SECTION',
      '2', 'TABLES',
      '0', 'TABLE',
      '2', 'LAYER',
      '70', '4',
      layerEntry('FRONT_VIEW', 7),
      layerEntry('SIDE_VIEW', 5),
      layerEntry('TOP_VIEW', 3),
      layerEntry('TITLE', 1),
      '0', 'ENDTAB',
      '0', 'ENDSEC',
    ].join('\n');
  }

  /**
   * @param {number} x1
   * @param {number} y1
   * @param {number} x2
   * @param {number} y2
   * @param {string} layer
   * @returns {string}
   */
  function lineEntity(x1, y1, x2, y2, layer) {
    return [
      '0', 'LINE',
      '8', layer,
      '10', x1.toFixed(4),
      '20', y1.toFixed(4),
      '30', '0',
      '11', x2.toFixed(4),
      '21', y2.toFixed(4),
      '31', '0',
    ].join('\n');
  }

  /**
   * @param {string} text
   * @param {number} x
   * @param {number} y
   * @param {number} height
   * @param {string} layer
   * @returns {string}
   */
  function textEntity(text, x, y, height, layer) {
    return [
      '0', 'TEXT',
      '8', layer,
      '10', x.toFixed(4),
      '20', y.toFixed(4),
      '30', '0',
      '40', height.toFixed(2),
      '1', text,
    ].join('\n');
  }

  /**
   * @param {{lines: Array<{x1:number,y1:number,x2:number,y2:number}>}} projection
   * @param {number} offsetX
   * @param {number} offsetY
   * @param {string} layer
   * @returns {string}
   */
  function projectionToEntities(projection, offsetX, offsetY, layer) {
    const parts = [];
    projection.lines.forEach((l) => {
      parts.push(lineEntity(
        l.x1 * SCALE / 100 + offsetX,
        l.y1 * SCALE / 100 + offsetY,
        l.x2 * SCALE / 100 + offsetX,
        l.y2 * SCALE / 100 + offsetY,
        layer
      ));
    });
    return parts.join('\n');
  }

  /**
   * @param {number} x
   * @param {number} y
   * @param {number} w
   * @param {number} h
   * @param {string} layer
   * @returns {string}
   */
  function borderRect(x, y, w, h, layer) {
    return [
      lineEntity(x, y, x + w, y, layer),
      lineEntity(x + w, y, x + w, y + h, layer),
      lineEntity(x + w, y + h, x, y + h, layer),
      lineEntity(x, y + h, x, y, layer),
    ].join('\n');
  }

  /** @returns {string} */
  function generate() {
    const frontProj = MastViewer.projectEdgesForView('front');
    const sideProj = MastViewer.projectEdgesForView('side');
    const topProj = MastViewer.projectEdgesForView('top');

    const viewW = 300;
    const viewH = 400;

    const entities = [];

    entities.push(projectionToEntities(frontProj, 0, 0, 'FRONT_VIEW'));
    entities.push(textEntity('FRONT VIEW (Bow)', 0, -30, 8, 'TITLE'));
    entities.push(borderRect(-viewW / 2, -viewH / 2, viewW, viewH, 'TITLE'));

    entities.push(projectionToEntities(sideProj, viewW + VIEW_SPACING, 0, 'SIDE_VIEW'));
    entities.push(textEntity('SIDE VIEW (Stbd)', viewW + VIEW_SPACING, -30, 8, 'TITLE'));
    entities.push(borderRect(viewW / 2 + VIEW_SPACING, -viewH / 2, viewW, viewH, 'TITLE'));

    entities.push(projectionToEntities(topProj, 0, -(viewH + VIEW_SPACING), 'TOP_VIEW'));
    entities.push(textEntity('TOP VIEW (Plan)', 0, -(viewH + VIEW_SPACING) - 30, 8, 'TITLE'));
    entities.push(borderRect(-viewW / 2, -(viewH + VIEW_SPACING) - viewH / 2, viewW, viewH, 'TITLE'));

    entities.push(textEntity('MAIN MAST — 3-VIEW DRAWING', -viewW / 2, viewH / 2 + 20, 12, 'TITLE'));
    entities.push(textEntity('Scale 1:1 (mm) | All dimensions in millimeters', -viewW / 2, viewH / 2 + 8, 5, 'TITLE'));

    const dxf = [
      header(),
      tables(),
      '0', 'SECTION',
      '2', 'ENTITIES',
      entities.join('\n'),
      '0', 'ENDSEC',
      '0', 'EOF',
    ].join('\n');

    return dxf;
  }

  function download() {
    const content = generate();
    const blob = new Blob([content], { type: 'application/dxf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'main_mast_3view.dxf';
    a.click();
    URL.revokeObjectURL(url);
  }

  return { generate, download };
})();
