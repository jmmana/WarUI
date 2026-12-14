import { diagramAtomic } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F20',
  title: 'Atomic imports',
  description: 'diagramAtomic() applies all operations or none.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramAtomic(1, [(s) => s + 1, (s) => s * 3]), diagramAtomic(1, [(s) => s + 1, () => { throw new Error('x'); }])]);
  },
});
