import { diagramAriaTree } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F14',
  title: 'ARIA tree view',
  description: 'diagramAriaTree() builds a hierarchical text view.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramAriaTree([{ id: 'g', text: 'Group', x: 0, y: 0, width: 1, height: 1 }, { id: 'n', text: 'Node', parentId: 'g', x: 0, y: 0, width: 1, height: 1 }, { id: 'm', text: 'Next', parentId: 'g', x: 0, y: 0, width: 1, height: 1 }], [{ id: 'e', from: 'n', to: 'm', label: 'next' }]));
  },
});
