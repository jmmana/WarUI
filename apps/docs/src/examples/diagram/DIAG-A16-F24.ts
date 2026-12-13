import { diagramTypeAnnounce, diagramTypeNavigate } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A16-F24',
  title: 'Type-aware navigation',
  description: 'diagramTypeNavigate() and diagramTypeAnnounce() use the type\'s own concepts.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const m = { type: 'orgchart', nodes: [{ id: 'a', shape: 'person', text: 'Ada' }, { id: 'b', shape: 'person', text: 'Bo' }], edges: [{ id: 'e', from: 'a', to: 'b' }] }; return { next: diagramTypeNavigate(m, 'a', 'next'), announce: diagramTypeAnnounce(m, 'a') }; })());
  },
});
