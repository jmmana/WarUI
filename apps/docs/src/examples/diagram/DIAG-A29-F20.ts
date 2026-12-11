import { diagramEnvReport } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F20',
  title: 'Environment report',
  description: 'diagramEnvReport() states engine and missing capabilities.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramEnvReport({ userAgent: 'Mozilla/5.0 Chrome/120', features: { ResizeObserver: true, 'Intl.Segmenter': true, 'CSS.supports': false } }));
  },
});
