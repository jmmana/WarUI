import { diagramLabelBox } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F15',
  title: 'Label background, padding and halo',
  description: 'diagramLabelBox() computes the background rectangle, radius and halo stroke of a label.',
  expectedBehavior: 'Change the padding; the box grows around the same text.',
  controls: [{ name: 'padding', label: 'Padding', type: 'number', default: 6, min: 0, max: 24 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const b = diagramLabelBox({ x: 40, y: 20 }, { width: 60, height: 14 }, { padding: Number(values.padding), radius: 4, borderWidth: 1, halo: 2 });
    out.textContent = `box ${b.rect.x},${b.rect.y} ${b.rect.width}x${b.rect.height}; radius ${b.radius}; halo ${b.haloStrokeWidth}`;
  },
});
