import { diagramAlign } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A10-F16',
  title: 'Align reference targets',
  description: 'Align to a key object, the first or last node, or the page.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['key', 'first', 'last', 'page'] as const).map((r) => diagramAlign([{ id: 'a', x: 0, y: 0, width: 10, height: 10 }, { id: 'b', x: 50, y: 20, width: 20, height: 20 }, { id: 'c', x: 200, y: 5, width: 10, height: 10 }], 'left', r, { keyId: 'b', page: { x: 5, y: 0, width: 100, height: 100 } }).map((n) => n.x)));
  },
});
