import { diagramAnnotationPosition } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F19',
  title: 'Free text annotations',
  description: 'Free annotations are plain records placed at model coordinates, unattached to any element.',
  expectedBehavior: 'Change the position; the free text keeps its model coordinates when the view moves.',
  controls: [{ name: 'x', label: 'Text x', type: 'number', default: 120, min: 0, max: 500 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const a = { id: 't1', kind: 'text' as const, text: 'Legend', x: Number(values.x), y: 20 };
    const p = diagramAnnotationPosition(a, { x: 50, y: 0, zoom: 2 });
    out.textContent = `"${a.text}" at ${p!.x},${p!.y} (free, independent of the viewport)`;
  },
});
