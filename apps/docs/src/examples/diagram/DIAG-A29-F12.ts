import { diagramA11yAudit } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F12',
  title: 'Accessibility audit',
  description: 'diagramA11yAudit() reports names, reachability, contrast and duplicates.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramA11yAudit([{ id: 'a', name: 'A', contrast: 3 }, { id: 'a', focusable: true, reachable: false }]));
  },
});
