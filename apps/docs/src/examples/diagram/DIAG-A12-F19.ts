import { DiagramKeymap, diagramKeyString } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A12-F19',
  title: 'Keymap registry',
  description: 'DIAGRAM_DEFAULT_KEYMAP maps keys to command ids.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify({ undo: new DiagramKeymap().resolve(diagramKeyString({ key: 'z', ctrlKey: true })).command, bindings: new DiagramKeymap().all.length });
  },
});
