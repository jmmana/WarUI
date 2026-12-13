import { diagramScaleReport } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F24',
  title: 'Performance overlay',
  description: 'diagramScaleReport() shows metrics and the options to try.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([100, 1000, 5000, 20000].map((n) => diagramScaleReport(n, { renderMs: n / 100, layoutMs: n / 50, visible: Math.min(n, 400), fps: n > 5000 ? 30 : 60 })));
  },
});
