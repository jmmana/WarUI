import { DiagramEventRecorder } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F14',
  title: 'Announcement recorder',
  description: 'DiagramEventRecorder collects announcements with politeness.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const r = new DiagramEventRecorder(); r.record('announce', 'Connected A to B', 'polite'); r.record('announce', 'Delete failed', 'assertive'); return r.announcements(); })());
  },
});
