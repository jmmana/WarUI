import { DiagramPerfStats } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F20',
  title: 'Performance overlay',
  description: 'DiagramPerfStats.sample() gives fps, frame time and memory estimate.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const s = new DiagramPerfStats(); [14, 16, 18].forEach((ms) => s.frame(ms)); return s.sample({ drawCalls: 42, rendered: 300, total: 5000, tier: 'box' }); })());
  },
});
