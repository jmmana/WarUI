import { diagramStagger } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F12',
  title: 'Staggered reveal',
  description: 'diagramStagger() delays children by level or sibling.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramStagger([{ id: 'a', level: 0, index: 0 }, { id: 'b', level: 1, index: 0 }, { id: 'c', level: 1, index: 1 }], 60, 'level'), diagramStagger([{ id: 'a', level: 0, index: 0 }, { id: 'b', level: 1, index: 0 }, { id: 'c', level: 1, index: 1 }], 60, 'sibling')]);
  },
});
