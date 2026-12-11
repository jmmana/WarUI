import { diagramLineJumps } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A03-F20',
  title: 'Line jumps and bridging at crossings',
  description: 'diagramLineJumps() draws an arc, square or gap where one route crosses another.',
  expectedBehavior: 'Change the style: the path of the horizontal line changes at the crossing.',
  controls: [{ name: 'style', label: 'Jump style', type: 'select', default: 'arc', options: ['arc','square','gap'].map((v) => ({ value: v, label: v })) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const r = diagramLineJumps([{ x: 0, y: 10 }, { x: 100, y: 10 }], [{ x: 50, y: 0 }, { x: 50, y: 20 }], values.style as 'arc');
    out.textContent = `${r.crossings.length} crossing; ${r.path}`;
  },
});
