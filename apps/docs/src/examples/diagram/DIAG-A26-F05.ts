import { DiagramMemoryHub, DiagramMemoryTransport } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F05',
  title: 'Transport adapter',
  description: 'DiagramMemoryTransport delivers messages between peers.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const hub = new DiagramMemoryHub(); const a = new DiagramMemoryTransport(hub), b = new DiagramMemoryTransport(hub); const got: unknown[] = []; b.onMessage((m) => got.push(m)); a.connect(); b.connect(); a.send({ hello: 'peer' }); return got; })());
  },
});
