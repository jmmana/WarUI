import { diagramNeighbor } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F23',
  title: 'Neighbour navigation',
  description: 'diagramNeighbor() moves downstream or upstream.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const e = [{ from: 'a', to: 'b' }, { from: 'a', to: 'c' }]; return [diagramNeighbor(e, 'a', 'downstream'), diagramNeighbor(e, 'a', 'downstream', 1), diagramNeighbor(e, 'b', 'upstream')]; })());
  },
});
