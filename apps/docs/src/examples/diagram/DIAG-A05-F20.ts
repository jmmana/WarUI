import { diagramAnnotationPosition } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F20',
  title: 'Annotation attachment modes',
  description: 'diagramAnnotationPosition() resolves free, viewport-pinned and element-attached annotations.',
  expectedBehavior: 'Pick the mode; the model position follows the viewport or the element.',
  controls: [{ name: 'mode', label: 'Mode', type: 'select', default: 'element', options: ['free','viewport','element'].map((v) => ({ value: v, label: v })) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const a = { id: 'a', kind: 'note' as const, text: 'Check', x: 10, y: 10, attach: { mode: values.mode as 'free', elementId: 'n1', hideWithElement: true } };
    const n = el.model.nodes[1]!;
    const p = diagramAnnotationPosition(a, { x: 100, y: 0, zoom: 2 }, n);
    out.textContent = `${values.mode}: ${p ? `${p.x},${p.y}` : 'hidden'}`;
  },
});
