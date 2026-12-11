import { DIAGRAM_KEY_COMMANDS, diagramRunKeyCommands } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F13',
  title: 'Keyboard command map',
  description: 'diagramRunKeyCommands() runs each command and checks the result.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramRunKeyCommands((k) => DIAGRAM_KEY_COMMANDS[k] ?? null));
  },
});
