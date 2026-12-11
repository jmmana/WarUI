import { DiagramResourceTracker } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F24',
  title: 'Leak tracking',
  description: 'DiagramResourceTracker lists resources left after destroy.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const t = new DiagramResourceTracker(); t.acquire('listener', 'resize'); t.acquire('timer', '1'); t.release('timer', '1'); return t.leaks; })());
  },
});
