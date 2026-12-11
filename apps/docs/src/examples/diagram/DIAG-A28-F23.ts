import { diagramDetectHostile } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F23',
  title: 'Hostile graphs',
  description: 'diagramDetectHostile() finds duplicates, dangling edges and cycles.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramDetectHostile([{ id: 'a', parentId: 'b' }, { id: 'b', parentId: 'a' }, { id: 'c' }, { id: 'c' }], [{ from: 'a', to: 'zz' }, { from: 'c', to: 'c' }]));
  },
});
