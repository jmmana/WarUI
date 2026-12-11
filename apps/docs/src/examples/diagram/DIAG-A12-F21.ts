import { DiagramKeymap } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A12-F21',
  title: 'Contextual bindings',
  description: 'The same key resolves differently per context.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const k = new DiagramKeymap(); k.bind({ command: 'bold', key: 'b', context: 'label' }); return { canvas: k.resolve('b', 'canvas').command, label: k.resolve('b', 'label').command }; })());
  },
});
