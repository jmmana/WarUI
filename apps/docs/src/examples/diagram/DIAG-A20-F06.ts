import { DiagramEventBus, diagramBefore } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F06',
  title: 'Async decisions',
  description: 'waitUntil() defers the decision to a promise.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const bus = new DiagramEventBus<Record<string, unknown>>(); bus.on('beforeMove', (a) => (a as { waitUntil(p: Promise<boolean>): void }).waitUntil(Promise.resolve(false))); return diagramBefore(bus, 'beforeMove'); })());
    })();
  },
});
