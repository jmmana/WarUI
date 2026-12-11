import { DiagramKeymap } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A12-F20',
  title: 'Rebinding and conflicts',
  description: 'rebind() refuses reserved keys and conflicts unless stolen.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const k = new DiagramKeymap(); return [k.rebind('copy', 'Mod+z'), k.rebind('copy', 'Mod+t'), k.rebind('copy', 'Mod+z', { steal: true })]; })());
  },
});
