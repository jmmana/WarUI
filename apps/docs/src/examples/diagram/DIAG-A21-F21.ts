import { DiagramPerfStats } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F21',
  title: 'Performance stats API',
  description: 'getPerfStats-style samples for monitoring and tests.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const s = new DiagramPerfStats(); s.frame(8); return s.sample({ total: 100, rendered: 100 }); })());
  },
});
