import { DIAGRAM_BASIC_STENCIL, diagramPaletteCanDrop } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F21',
  title: 'Drop validation hook',
  description: 'diagramPaletteCanDrop() returns allowed or not-allowed feedback.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([0, 50].map((x) => diagramPaletteCanDrop(DIAGRAM_BASIC_STENCIL[0]!.symbols[0]!, { x, y: 0 }, (_s, p) => p.x > 10)));
  },
});
