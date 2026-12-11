import { diagramImportDocument } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F14',
  title: 'Lenient import',
  description: 'diagramImportDocument() skips invalid items or rejects in strict mode.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['lenient', 'strict'] as const).map((m) => diagramImportDocument({ nodes: [{ id: 'a', x: 0, y: 0 }, { id: 'b', x: 'bad' }], edges: [{ from: 'a', to: 'b' }, { from: 'a', to: 'a' }] }, m)));
  },
});
