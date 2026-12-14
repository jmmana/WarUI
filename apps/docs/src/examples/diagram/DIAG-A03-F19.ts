import { diagramRerouteOnMove } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A03-F19',
  title: 'Live rerouting with manual-edit preservation',
  description: 'diagramRerouteOnMove() keeps, adjusts or drops manual waypoints when a node moves.',
  expectedBehavior: 'Pick a policy; the readout shows the waypoints kept after the source moves by 30.',
  controls: [{ name: 'policy', label: 'Policy', type: 'select', default: 'near-endpoint', options: ['auto','preserve','near-endpoint'].map((v) => ({ value: v, label: v })) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const r = diagramRerouteOnMove([{ x: 10, y: 10 }, { x: 90, y: 10 }], true, values.policy as 'auto', 'source', { x: 30, y: 0 });
    out.textContent = r.length ? r.map((p) => `${p.x},${p.y}`).join(' > ') : 'waypoints dropped, route recomputed';
  },
});
