import { diagramBatchUpdate } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F16',
  title: 'Batch updates',
  description: 'diagramBatchUpdate() flushes once after many operations.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { let renders = 0; diagramBatchUpdate(() => { for (let i = 0; i < 100; i++) { /* many operations */ } }, () => { renders++; }); return { renders }; })());
  },
});
