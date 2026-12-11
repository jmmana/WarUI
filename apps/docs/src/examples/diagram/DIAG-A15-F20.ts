import { diagramSvgAccessibility } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F20',
  title: 'Accessible exports',
  description: 'diagramSvgAccessibility() builds title, desc and element labels.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramSvgAccessibility('Order flow', 'Three steps from cart to payment', [{ id: 'n1', label: 'Cart' }]));
  },
});
