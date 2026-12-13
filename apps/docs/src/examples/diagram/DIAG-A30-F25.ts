import { diagramVersionInfo } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F25',
  title: 'Versions',
  description: 'diagramVersionInfo() gives the since badge and availability.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramVersionInfo('1.2.0', '1.10.0'), diagramVersionInfo('2.0.0', '1.9.9')]);
  },
});
