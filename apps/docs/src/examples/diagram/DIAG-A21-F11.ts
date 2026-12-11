import { diagramSimplifyRoute } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F11',
  title: 'Edge simplification',
  description: 'diagramSimplifyRoute() thins routes at low zoom.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify({ points: [1, 0.1].map((z) => diagramSimplifyRoute([{ x: 0, y: 0 }, { x: 50, y: 0.5 }, { x: 100, y: 0 }, { x: 100, y: 100 }], z).length) });
  },
});
