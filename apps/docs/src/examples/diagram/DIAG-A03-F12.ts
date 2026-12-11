import { diagramReconnect } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A03-F12',
  title: 'Reconnecting edge endpoints',
  description: 'diagramReconnect() retargets one end of a connector to another node.',
  expectedBehavior: 'Press the button to move the target of the first edge to the chosen node.',
  controls: [{ name: 'to', label: 'New target', type: 'select', default: 'n3', options: ['n2','n3','n4'].map((v) => ({ value: v, label: v })) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    out.textContent = 'first edge: n0 -> n1';
    addButton(target, 'Reconnect', () => {
      const first = el.model.connectors[0]!;
      const next = diagramReconnect(first, 'target', { nodeId: String(values.to) });
      el.model.removeConnector(first.id);
      el.model.addConnector(next);
      out.textContent = `first edge: ${next.source.nodeId} -> ${next.target.nodeId}`;
    });
  },
});
