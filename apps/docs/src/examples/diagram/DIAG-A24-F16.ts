import { diagramLogicalPort } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F16',
  title: 'Logical ports and arrows',
  description: 'diagramLogicalPort() resolves inline sides for ltr and rtl.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['ltr', 'rtl'] as const).map((d) => diagramLogicalPort('inline-start', d)));
  },
});
