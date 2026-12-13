import { diagramShortcutOverlay } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F21',
  title: 'Keyboard and screen-reader docs',
  description: 'diagramShortcutOverlay() lists the shortcuts for the overlay.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramShortcutOverlay([{ key: 'Arrow keys', label: 'Move focus' }, { key: 'Enter', label: 'Edit label' }, { key: 'Delete', label: 'Remove' }]));
  },
});
