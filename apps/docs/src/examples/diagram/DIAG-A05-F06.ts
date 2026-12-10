import { labelRotation } from '@warlockcode/warui-core';
import { addReadout, addTable, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F06',
  title: 'Edge label orientation',
  description: 'Edge labels can stay horizontal, follow the edge angle, or follow it while never rendering upside down (upright).',
  expectedBehavior: 'For each edge angle the table shows the rotation applied; upright flips labels that would read upside down.',
  controls: [{ name: 'orientation', label: 'Orientation', type: 'select', default: 'upright', options: selectOptions(['horizontal', 'along', 'upright']) }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    const o = String(values.orientation) as 'horizontal' | 'along' | 'upright';
    addTable(target, 'Rotation by edge angle', ['Edge angle', 'Label rotation'], [0, 45, 90, 135, 180, -135].map((a) => [a + ' deg', labelRotation(a, o) + ' deg']));
  },
});
