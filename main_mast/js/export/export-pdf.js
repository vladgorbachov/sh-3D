/**
 * PDF exporter — renders three orthographic views (front, side, top)
 * to a multi-page or single-page PDF using canvas snapshots.
 */

/* global MastViewer, jspdf, CONFIRMED, DRAFT_REGISTRY */

const PdfExporter = (() => {
  const VIEW_W = 800;
  const VIEW_H = 600;

  /**
   * @returns {string[]}
   */
  function buildPartialModelStampLines() {
    const confirmed = Object.keys(CONFIRMED).filter(
      (key) => CONFIRMED[key] !== null && CONFIRMED[key] !== undefined
    ).length;
    return [
      'AS-BUILT MODEL — PARTIAL',
      `Confirmed dimensions: ${confirmed}`,
      `Draft dimensions: ${DRAFT_REGISTRY.length} — layers with _DRAFT suffix`,
      'Draft values are not measured. Do not use for fabrication.',
    ];
  }

  /**
   * @param {object} doc
   * @param {number} pageW
   * @param {number} pageH
   */
  function addPartialModelStamp(doc, pageW, pageH) {
    doc.setFontSize(7);
    const lines = buildPartialModelStampLines();
    const x = pageW - 8;
    let y = pageH - 8;
    lines.reverse().forEach((line) => {
      doc.text(line, x, y, { align: 'right' });
      y -= 4;
    });
  }

  /**
   * @param {'single'|'multi'} mode
   */
  function download(mode) {
    if (typeof jspdf === 'undefined' && typeof window.jspdf === 'undefined') {
      alert('jsPDF library not loaded');
      return;
    }

    const { jsPDF } = window.jspdf;

    if (mode === 'multi') {
      downloadMultiPage(jsPDF);
    } else {
      downloadSinglePage(jsPDF);
    }
  }

  /**
   * @param {Function} jsPDF
   */
  function downloadSinglePage(jsPDF) {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a3' });

    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();

    doc.setFontSize(14);
    doc.text('MAIN MAST — ORTHOGRAPHIC VIEWS', 10, 12);
    doc.setFontSize(8);
    doc.text('Generated: ' + new Date().toISOString().slice(0, 10), 10, 18);

    const margin = 10;
    const titleH = 22;
    const availW = pageW - margin * 2;
    const availH = pageH - titleH - margin;

    const cellW = availW / 3;
    const cellH = availH;

    const views = [
      { name: 'FRONT VIEW', view: 'front' },
      { name: 'SIDE VIEW', view: 'side' },
      { name: 'TOP VIEW', view: 'top' },
    ];

    views.forEach((v, i) => {
      const canvas = MastViewer.renderViewToCanvas(v.view, VIEW_W, VIEW_H);
      const imgData = canvas.toDataURL('image/png');

      const x = margin + i * cellW;
      const y = titleH;

      doc.setDrawColor(150);
      doc.rect(x, y, cellW - 2, cellH - 2);

      const imgW = cellW - 6;
      const imgH = (VIEW_H / VIEW_W) * imgW;
      doc.addImage(imgData, 'PNG', x + 2, y + 10, imgW, Math.min(imgH, cellH - 20));

      doc.setFontSize(9);
      doc.text(v.name, x + cellW / 2, y + 6, { align: 'center' });
    });

    addPartialModelStamp(doc, pageW, pageH);

    doc.save('main_mast_views.pdf');
  }

  /**
   * @param {Function} jsPDF
   */
  function downloadMultiPage(jsPDF) {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();

    const views = [
      { name: 'FRONT VIEW (Bow)', view: 'front' },
      { name: 'SIDE VIEW (Starboard)', view: 'side' },
      { name: 'TOP VIEW (Plan)', view: 'top' },
    ];

    views.forEach((v, i) => {
      if (i > 0) doc.addPage();

      doc.setFontSize(14);
      doc.text('MAIN MAST — ' + v.name, 10, 12);
      doc.setFontSize(8);
      doc.text('Generated: ' + new Date().toISOString().slice(0, 10), 10, 18);

      const canvas = MastViewer.renderViewToCanvas(v.view, VIEW_W, VIEW_H);
      const imgData = canvas.toDataURL('image/png');

      const margin = 10;
      const imgAreaW = pageW - margin * 2;
      const imgAreaH = pageH - 25;
      const imgW = imgAreaW;
      const imgH = (VIEW_H / VIEW_W) * imgW;

      doc.addImage(imgData, 'PNG', margin, 22, imgW, Math.min(imgH, imgAreaH));

      doc.setDrawColor(150);
      doc.rect(margin - 1, 20, imgAreaW + 2, Math.min(imgH, imgAreaH) + 4);
      addPartialModelStamp(doc, pageW, pageH);
    });

    doc.save('main_mast_views_multi.pdf');
  }

  return { download };
})();
