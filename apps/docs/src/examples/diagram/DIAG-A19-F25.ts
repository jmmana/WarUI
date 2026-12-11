import { DiagramOverlayManager } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F25',
  title: 'Overlay coordination',
  description: 'DiagramOverlayManager stacks overlays and limits concurrency.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const m = new DiagramOverlayManager(); m.show('tooltip', 't1'); m.show('menu', 'm1'); const tip = m.show('tooltip', 't2'); m.show('toolbar', 'tb'); return { stack: m.stack, tooltipWhileMenu: tip, escaped: m.escape() }; })());
  },
});
