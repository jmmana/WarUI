import { diagramPaletteSnippet } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F23',
  title: 'Multi-node snippets',
  description: 'diagramPaletteSnippet() inserts several nodes and edges with fresh ids.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramPaletteSnippet({ id: 's', label: 'Decision', snippet: { nodes: [{ id: 'd', x: 0, y: 0, width: 80, height: 80 }, { id: 'y', x: 120, y: 0, width: 80, height: 40 }], edges: [{ from: 'd', to: 'y' }] } }, { x: 100, y: 100 }, 'p'));
  },
});
