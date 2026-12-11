import { diagramChunked } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F19',
  title: 'Chunked export',
  description: 'diagramChunked() processes items in chunks and reports the mode.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => ({ main: await diagramChunked(Array.from({ length: 10 }, (_, i) => i), 4, () => {}), worker: await diagramChunked([1], 4, () => {}, { worker: true }) }))());
    })();
  },
});
