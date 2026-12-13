import { diagramLabelDragOffset } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F22',
  title: 'Draggable labels with persisted offsets',
  description: 'diagramLabelDragOffset() turns a drop point into a position along the edge and a perpendicular offset.',
  expectedBehavior: 'Change the drop height; the offset sign tells the side of the edge.',
  controls: [{ name: 'dropY', label: 'Drop y', type: 'number', default: -20, min: -60, max: 60 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const r = diagramLabelDragOffset([{ x: 0, y: 0 }, { x: 200, y: 0 }], { x: 50, y: Number(values.dropY) });
    out.textContent = `t ${r.t.toFixed(2)}, offset ${r.offset}`;
  },
});
