import { diagramAttachmentPoint } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A04-F07',
  title: 'Fixed versus floating attachment',
  description: 'diagramAttachmentPoint() returns the fixed port point or the boundary point facing the other end.',
  expectedBehavior: 'Switching the mode shows where the first edge touches its source node.',
  controls: [{ name: 'mode', label: 'Attachment', type: 'select', default: 'floating', options: selectOptions(['fixed', 'floating']) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    const out = addReadout(target);
    const a = el.model.nodes[0]!, b = el.model.nodes[1]!;
    const port = { id: 'p', x: a.width, y: a.height / 2 };
    const at = diagramAttachmentPoint(a, values.mode === 'fixed' ? 'fixed' : 'floating', { x: b.x + b.width / 2, y: b.y + b.height / 2 }, port);
    out.textContent = `${String(values.mode)} attachment at (${Math.round(at.x)}, ${Math.round(at.y)})`;
  },
});
