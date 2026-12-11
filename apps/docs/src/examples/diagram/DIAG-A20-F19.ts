import { DiagramEventBus } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F19',
  title: 'Subscriptions',
  description: 'on, off, once, wildcard and namespaced names.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const bus = new DiagramEventBus<Record<string, unknown>>(); const log: string[] = []; bus.once('ping', () => log.push('once')); bus.on('ping.panel', () => log.push('panel')); bus.on('*', () => log.push('any')); bus.emit('ping', {}); bus.off('ping.panel'); bus.emit('ping', {}); return log; })());
  },
});
