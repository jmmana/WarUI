import { diagramNetworkGuard } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F26',
  title: 'No network by default',
  description: 'diagramNetworkGuard() records any attempted request.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const g = diagramNetworkGuard(); const clean = g.clean; try { g.fetch('https://telemetry.test/x'); } catch { /* blocked */ } return { clean, attempts: g.attempts }; })());
  },
});
