import { DiagramEventBus } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F20',
  title: 'Listener priority',
  description: 'Higher priority runs first; stopImmediatePropagation ends the chain.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const bus = new DiagramEventBus<Record<string, { stopImmediatePropagation?: () => void }>>(); const log: string[] = []; bus.on('e', () => log.push('low')); bus.on('e', (a) => { log.push('high'); a.stopImmediatePropagation?.(); }, { priority: 10 }); bus.emit('e', {}); return log; })());
  },
});
