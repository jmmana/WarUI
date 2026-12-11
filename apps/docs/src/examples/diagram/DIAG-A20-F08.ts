import { DiagramModelApi } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F08',
  title: 'Remove with cascade',
  description: 'removeNode() cascades to attached links or refuses.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const api = new DiagramModelApi(); api.addNodes([{ id: 'a' }, { id: 'b' }]); api.addLink({ from: 'a', to: 'b' }); return { refused: api.removeNode('a', 'refuse'), removed: api.removeNode('a'), links: api.linksOf('b').length }; })());
  },
});
