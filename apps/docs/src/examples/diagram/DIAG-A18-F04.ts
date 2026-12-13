import { DiagramValidator, diagramRulePredicate } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A18-F04',
  title: 'Custom connection validator',
  description: 'diagramRulePredicate() returns true or a message.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = 'Working...';
    void (async () => {
      out.textContent = JSON.stringify(await new DiagramValidator([diagramRulePredicate('no-bad', (e) => (e.id === 'bad' ? 'This link is not allowed' : true))]).validate({ nodes: [], edges: [{ id: 'bad', from: 'a', to: 'b' }, { id: 'ok', from: 'a', to: 'c' }] }));
    })();
  },
});
