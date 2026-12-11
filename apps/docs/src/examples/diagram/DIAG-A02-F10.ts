import { diagramContentRegion } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A02-F10',
  title: 'Shape text region and content padding',
  description: 'diagramContentRegion() returns the inner area where a shape places its label, minus padding.',
  expectedBehavior: 'Raise the padding and the reported content region shrinks; a diamond reports a smaller region than a rectangle of the same size.',
  controls: [{ name: 'padding', label: 'Padding', type: 'number', default: 8, min: 0, max: 40 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const pad = Number(values.padding);
    const r = diagramContentRegion({ width: 130, height: 56, shape: 'rectangle' }, pad);
    const d = diagramContentRegion({ width: 130, height: 56, shape: 'diamond' }, pad);
    out.textContent = `rectangle ${r.width}x${r.height}; diamond ${Math.round(d.width)}x${Math.round(d.height)}`;
    el.model.updateNode('n0', { shape: 'diamond' });
  },
});
