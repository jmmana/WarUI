import { DiagramFakeClock } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F05',
  title: 'Injectable clock',
  description: 'DiagramFakeClock advances time manually.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const c = new DiagramFakeClock(); const log: number[] = []; c.setTimeout(() => log.push(c.now()), 500); c.advance(499); const early = log.length; c.advance(1); return { early, log }; })());
  },
});
