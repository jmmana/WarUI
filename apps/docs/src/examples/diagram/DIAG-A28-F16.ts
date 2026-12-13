import { diagramBudgetedRun } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A28-F16',
  title: 'Layout time budget',
  description: 'diagramBudgetedRun() stops when the budget is spent.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { let t = 0; return diagramBudgetedRun([() => { t += 10; return 1; }, () => 2, () => 3], 5, () => t); })());
  },
});
