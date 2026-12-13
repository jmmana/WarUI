import { diagramEmphasis } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F08',
  title: 'Neighbourhood highlight',
  description: 'diagramEmphasis() highlights N hops or a path.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const edges = [{ from: 'a', to: 'b' }, { from: 'b', to: 'c' }, { from: 'c', to: 'd' }]; return { twoHops: diagramEmphasis(edges, 'a', { hops: 2 }), path: diagramEmphasis(edges, 'a', { to: 'd' }) }; })());
  },
});
