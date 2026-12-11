import { diagramA11yChecklist } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F26',
  title: 'Accessibility checklist',
  description: 'diagramA11yChecklist() maps automated results to WCAG criteria.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramA11yChecklist([{ rule: 'color-contrast', passed: true }, { rule: 'keyboard', passed: false }, { rule: 'target-size', passed: true }]));
  },
});
