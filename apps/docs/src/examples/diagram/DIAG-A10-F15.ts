import { diagramAlign } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A10-F15',
  title: 'Align commands',
  description: 'diagramAlign() aligns to the selection bounds.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(['left', 'center', 'right', 'top', 'middle', 'bottom'].map((c) => diagramAlign([{ id: 'a', x: 0, y: 0, width: 10, height: 10 }, { id: 'b', x: 50, y: 20, width: 20, height: 20 }, { id: 'c', x: 200, y: 5, width: 10, height: 10 }], c as 'left').map((n) => [n.x, n.y])));
  },
});
