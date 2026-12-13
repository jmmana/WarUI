import { DiagramDrill } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F10',
  title: 'Drill-down',
  description: 'DiagramDrill tracks the nested path.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const d = new DiagramDrill(); d.into('proc', 'Process'); d.into('sub', 'Review'); return d.path; })());
  },
});
