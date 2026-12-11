import { DiagramInstanceRegistry } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F22',
  title: 'Isolated instances',
  description: 'DiagramInstanceRegistry gives each diagram its own id space.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const r = new DiagramInstanceRegistry(); const a = r.create(), b = r.create(); return [a.domId('canvas'), b.domId('canvas')]; })());
  },
});
