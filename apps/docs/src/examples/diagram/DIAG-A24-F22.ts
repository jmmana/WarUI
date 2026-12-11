import { diagramEditorDirection, diagramHomeEndTarget } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A24-F22',
  title: 'Editor direction',
  description: 'diagramEditorDirection() detects direction as the user types.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify({ typed: ['hello', 'مرحبا', '12 مرحبا'].map((t) => diagramEditorDirection(t)), home: diagramHomeEndTarget('Home', 'rtl') });
  },
});
