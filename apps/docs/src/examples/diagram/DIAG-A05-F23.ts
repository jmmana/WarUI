import { diagramTextDirection, diagramBreakMode, diagramWritingMode } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A05-F23',
  title: 'Bidirectional and international text',
  description: 'diagramTextDirection() and diagramBreakMode() choose direction and line-breaking for the script.',
  expectedBehavior: 'Type text in another script; the direction and break mode update.',
  controls: [{ name: 'text', label: 'Label', type: 'text', default: 'שלום world' }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    const t = String(values.text);
    out.textContent = `direction ${diagramTextDirection(t)}; break by ${diagramBreakMode(t)}; vertical mode ${diagramWritingMode(t, true)}`;
  },
});
