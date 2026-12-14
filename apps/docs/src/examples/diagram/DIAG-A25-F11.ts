import { evaluateStyleRules } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F11',
  title: 'Conditional styling rules from data',
  description: 'Declarative rules (field, operator, value) pick style classes for each node from its data.',
  expectedBehavior: 'Raising the threshold removes the hot class from nodes below it; the late class follows the status field.',
  controls: [{ name: 'threshold', label: 'Hot at score >=', type: 'number', default: 5, min: 0, max: 10 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    const data = [{ status: 'late', score: 7 }, { status: 'ok', score: 3 }, { status: 'late', score: 5 }, { status: 'ok', score: 9 }];
    const rules = [
      { field: 'status', op: 'eq' as const, value: 'late', className: 'late' },
      { field: 'score', op: 'gte' as const, value: Number(values.threshold), className: 'hot' },
    ];
    addTable(target, 'Resolved classes', ['Node', 'Data', 'Classes'], data.map((d, i) => ['n' + i, JSON.stringify(d), evaluateStyleRules(rules, d).join(' ') || '-']));
  },
});
