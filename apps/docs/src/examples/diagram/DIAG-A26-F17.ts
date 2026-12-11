import { DiagramLocks } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F17',
  title: 'Advisory locks',
  description: 'DiagramLocks lets one participant hold an element.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const l = new DiagramLocks(); return [l.acquire('n', 'ana'), l.acquire('n', 'bo'), l.holder('n')]; })());
  },
});
