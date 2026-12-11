import { diagramTypeSummary } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A16-F25',
  title: 'Text summary',
  description: 'diagramTypeSummary() writes a numbered process or an outline.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramTypeSummary({ type: 'flowchart', nodes: [{ id: 's', shape: 'terminator', text: 'Start' }, { id: 'p', shape: 'process', text: 'Review' }], edges: [{ id: '1', from: 's', to: 'p' }] }, 'markdown'));
  },
});
