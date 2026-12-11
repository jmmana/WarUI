import { DiagramTooltipController } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F02',
  title: 'Tooltip triggers and delays',
  description: 'DiagramTooltipController opens on hover, focus or click after a delay.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const c = new DiagramTooltipController({ showDelay: 300, set: (f) => { f(); return 1; }, clear: () => {} }); c.event('enter'); const afterEnter = c.state; return { afterEnter }; })());
  },
});
