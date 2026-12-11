import { diagramMatchSize } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A10-F19',
  title: 'Match size',
  description: 'diagramMatchSize() equalises width and height within min/max.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramMatchSize([{ id: 'a', x: 0, y: 0, width: 10, height: 10 }, { id: 'b', x: 50, y: 20, width: 20, height: 20 }, { id: 'c', x: 200, y: 5, width: 10, height: 10 }], 'both').map((n) => [n.width, n.height]));
  },
});
