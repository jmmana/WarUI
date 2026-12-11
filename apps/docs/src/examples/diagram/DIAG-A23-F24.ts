import { DiagramTypeAhead } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F24',
  title: 'Type-ahead',
  description: 'DiagramTypeAhead jumps to the next label starting with the typed text.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const t = new DiagramTypeAhead(); const l = [{ id: 'a', text: 'Alpha' }, { id: 'b', text: 'Beta' }, { id: 'bb', text: 'Bravo' }]; return [t.press('b', l), t.press('r', l, 'b')]; })());
  },
});
