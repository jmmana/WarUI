import { diagramSelectionKey } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F10',
  title: 'Keyboard selection',
  description: 'diagramSelectionKey() toggles, extends, selects all and clears.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramSelectionKey([], 'a', ' ', ['a', 'b']), diagramSelectionKey([], 'a', 'a', ['a', 'b'], false, true), diagramSelectionKey(['a'], 'a', 'Escape', ['a', 'b'])]);
  },
});
