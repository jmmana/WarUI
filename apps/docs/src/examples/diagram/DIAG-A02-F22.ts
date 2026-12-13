import { diagramHitTestNode, diagramLabelRotation } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A02-F22',
  title: 'Rotation and flip',
  description: 'Rotation and flip transform anchors and hit testing; upright labels cancel the rotation.',
  expectedBehavior: 'Rotate n0; the point test shows whether a model point still hits the rotated node.',
  controls: [{ name: 'rotation', label: 'Rotation', type: 'number', default: 90, min: 0, max: 360 }, { name: 'upright', label: 'Upright label', type: 'checkbox', default: true }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const rotation = Number(values.rotation);
    el.model.updateNode('n0', { rotation });
    const n = el.model.nodes[0]!;
    const hit = diagramHitTestNode(n, { x: n.x + n.width / 2, y: n.y + n.height / 2 + 40 }, { rotation });
    out.textContent = `rotation ${rotation}; label ${diagramLabelRotation(rotation, Boolean(values.upright))}; point below centre hits: ${hit}`;
  },
});
