import { diagramChangeShape } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A02-F24',
  title: 'Runtime shape change',
  description: 'diagramChangeShape() swaps the shape and keeps size, data and user style.',
  expectedBehavior: 'Press the button to convert n0 to a decision; its size and label stay.',
  controls: [{ name: 'shape', label: 'New shape', type: 'select', default: 'diamond', options: ['diamond', 'ellipse', 'rectangle'].map((v) => ({ value: v, label: v })) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    out.textContent = `n0 is ${el.model.nodes[0]!.shape ?? 'rectangle'}`;
    addButton(target, 'Convert n0', () => {
      const n = el.model.nodes[0]!;
      const next = diagramChangeShape(n, String(values.shape));
      el.model.updateNode(n.id, { shape: next.shape, shapeParams: next.shapeParams, style: next.style });
      out.textContent = `n0 is now ${next.shape}, ${n.width}x${n.height}`;
    });
  },
});
