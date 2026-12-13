import { DIAGRAM_BASIC_STENCIL, diagramPaletteFilter } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F05',
  title: 'Palette search',
  description: 'diagramPaletteFilter() matches label, keywords and tags and expands matching groups.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramPaletteFilter(DIAGRAM_BASIC_STENCIL, 'decision'));
  },
});
