import { diagramSourceTabs } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F03',
  title: 'Source tabs',
  description: 'diagramSourceTabs() highlights the lines the active controls touch.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramSourceTabs('const diagram = create(el, { zoom: 2, snap: true });'.replace(';', ';\n') + 'const snap = true;', { zoom: 2, snap: true }));
  },
});
