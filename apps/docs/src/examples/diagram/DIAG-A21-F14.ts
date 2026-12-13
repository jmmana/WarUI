import { diagramAppendChunks } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F14',
  title: 'Streaming data',
  description: 'diagramAppendChunks() appends in chunks, yielding between them.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => ({ chunks: await diagramAppendChunks(Array.from({ length: 1000 }, (_, i) => i), 250, () => {}) }))());
    })();
  },
});
