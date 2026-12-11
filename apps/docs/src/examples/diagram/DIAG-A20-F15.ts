import { DiagramEventBus, diagramRunLayout } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F15',
  title: 'Run layout',
  description: 'diagramRunLayout() emits started, progress and completed events.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await (async () => { const bus = new DiagramEventBus<Record<string, unknown>>(); const log: string[] = []; ['layoutStarted', 'layoutProgress', 'layoutCompleted'].forEach((n) => bus.on(n, () => log.push(n))); await diagramRunLayout(bus, 'tree', (p) => { p(0.5); }); return log; })());
    })();
  },
});
