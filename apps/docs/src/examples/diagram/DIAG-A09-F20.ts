import { diagramCompoundLayout } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F20',
  title: 'Compound layout',
  description: 'diagramCompoundLayout() lays out children inside containers.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([...diagramCompoundLayout([{ id: 'g', x: 0, y: 0, width: 1, height: 1 }, { id: 'c', parentId: 'g', x: 0, y: 0, width: 50, height: 20 }])]);
  },
});
