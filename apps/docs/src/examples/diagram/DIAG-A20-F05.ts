import { DiagramEventBus, diagramBefore } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F05',
  title: 'Cancelable before events',
  description: 'diagramBefore() lets a listener cancel with a reason.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const bus = new DiagramEventBus<Record<string, unknown>>(); bus.on('beforeDelete', (a) => { (a as { cancel(): void }).cancel(); }); return diagramBefore(bus, 'beforeDelete', { id: 'n1' }); })());
    })();
  },
});
