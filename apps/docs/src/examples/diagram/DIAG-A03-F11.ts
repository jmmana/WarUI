import { diagramSnapToPort } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A03-F11',
  title: 'Interactive connector drawing',
  description: 'diagramSnapToPort() snaps a drag position to the nearest valid port within a radius.',
  expectedBehavior: 'Change the snap radius: a drag ending near a port snaps to it, otherwise no target is reported.',
  controls: [{ name: 'radius', label: 'Snap radius', type: 'number', default: 20, min: 0, max: 80 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const ports = el.model.nodes.map((n) => ({ nodeId: n.id, portId: 'in', x: n.x, y: n.y + n.height / 2 }));
    const drop = { x: ports[2]!.x + 12, y: ports[2]!.y + 6 };
    const hit = diagramSnapToPort(ports, drop, Number(values.radius), (p) => p.nodeId !== 'n0');
    out.textContent = hit ? `snapped to ${hit.nodeId}:${hit.portId}` : 'no valid port in range';
  },
});
