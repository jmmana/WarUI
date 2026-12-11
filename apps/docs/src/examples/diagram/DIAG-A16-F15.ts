import { DiagramTypeRegistry, diagramTypeDefaultLayout } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A16-F15',
  title: 'Kanban board',
  description: 'Stage columns and cards in a column layout.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([new DiagramTypeRegistry().palette('kanban'), diagramTypeDefaultLayout(new DiagramTypeRegistry(), 'kanban')]);
  },
});
