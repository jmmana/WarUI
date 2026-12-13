import { DiagramModelApi } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F10',
  title: 'Queries',
  description: 'Queries return snapshots by id, predicate, connection or region.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const api = new DiagramModelApi(); api.addNodes([{ id: 'a' }, { id: 'b', x: 500 }]); api.addLink({ from: 'a', to: 'b' }); return { byRegion: api.nodesIn({ x: 400, y: 0, width: 300, height: 100 }).map((n) => n.id), links: api.linksOf('a').length, byPredicate: api.findNodes((n) => n.x === 0).length }; })());
  },
});
