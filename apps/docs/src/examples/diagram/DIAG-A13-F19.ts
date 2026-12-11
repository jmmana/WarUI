import { DiagramClipboardChannel } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A13-F19',
  title: 'Shared clipboard channel',
  description: 'Two instances share a channel with node-type mapping.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { new DiagramClipboardChannel('demo').put({ format: 'warui-diagram', version: 1, nodes: [{ id: 't', x: 0, y: 0, width: 1, height: 1, type: 'task' }], edges: [] }); return new DiagramClipboardChannel('demo', { task: 'step' }).take(); })());
  },
});
