import { diagramFlowDashOffset } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A03-F23',
  title: 'Animated flow connectors',
  description: 'diagramFlowDashOffset() moves the dash pattern with time and stays still for reduced motion.',
  expectedBehavior: 'Change the speed; with reduced motion on the offset stays 0.',
  controls: [{ name: 'speed', label: 'Speed', type: 'number', default: 40, min: 0, max: 200 }, { name: 'reduced', label: 'Reduced motion', type: 'checkbox', default: false }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const offsets = [0, 500, 1000].map((t) => diagramFlowDashOffset(t, Number(values.speed), Boolean(values.reduced)));
    out.textContent = `offsets at 0, 0.5 and 1 s: ${offsets.join(', ')}`;
  },
});
