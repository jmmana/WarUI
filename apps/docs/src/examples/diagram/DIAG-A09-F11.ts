import { diagramGroupMove } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F11',
  title: 'Move group with descendants',
  description: 'diagramGroupMove() translates the whole subtree.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramGroupMove([{ id: 'g', x: 0, y: 0, width: 300, height: 300 }, { id: 'h', x: 10, y: 10, width: 200, height: 200, parentId: 'g' }, { id: 'a', x: 20, y: 20, width: 50, height: 30, parentId: 'h' }], 'h', 5, 5).map((n) => [n.id, n.x, n.y]));
  },
});
