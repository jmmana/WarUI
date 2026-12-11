import { diagramPaletteToggleGroup } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F04',
  title: 'Collapsible groups',
  description: 'diagramPaletteToggleGroup() supports single-open and multi-open.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramPaletteToggleGroup(['a'], 'b'), diagramPaletteToggleGroup(['a'], 'b', 'single')]);
  },
});
