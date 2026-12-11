import { diagramCheckBudgets } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F19',
  title: 'Benchmark budgets',
  description: 'diagramCheckBudgets() fails when a metric exceeds its budget.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramCheckBudgets({ render: 90, layout: 300 }, { render: 100, layout: 200, pan: 16 }));
  },
});
