import { DiagramRemoteAnnouncer } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F25',
  title: 'Remote activity announcements',
  description: 'DiagramRemoteAnnouncer rate-limits summaries.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { let t = 0; const a = new DiagramRemoteAnnouncer(1000, () => t); const first = a.note('Ben', 'added node', 'Payment Service'); const second = a.note('Ann', 'moved', 'Gateway'); t = 2000; return [first, second, a.note('Ann', 'moved', 'Cache')]; })());
  },
});
