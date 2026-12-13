import { diagramHybridPlan } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F04',
  title: 'Hybrid rendering',
  description: 'diagramHybridPlan() puts cheap primitives on canvas and interactive ones in the DOM.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramHybridPlan([{ id: 'edge1', kind: 'edge' }, { id: 'edge2', kind: 'edge', selected: true }, { id: 'small', kind: 'node', width: 40 }, { id: 'big', kind: 'node', width: 200 }, { id: 'grid', kind: 'grid' }]));
  },
});
